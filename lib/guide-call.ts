import type { InputMode } from '@/types/conversation';

export type GuideTurn = { uid: number; turn_id: number; text: string; createdAt: number };
type Events = {
  ready: () => void;
  turns: (turns: GuideTurn[]) => void;
  state: (state: string) => void;
  ended: (message: string) => void;
};

export class GuideCall {
  private audio = new AudioContext();
  private stream?: MediaStream;
  private input?: MediaStreamAudioSourceNode;
  private worklet?: AudioWorkletNode;
  private socket?: WebSocket;
  private nextPlayback = 0;
  private readonly scheduled = new Set<AudioBufferSourceNode>();
  private opening = true;
  private closed = false;
  private ready = false;
  private ack?: { resolve: () => void; reject: () => void };
  private ackTimeout?: ReturnType<typeof setTimeout>;
  constructor(private events: Events) {}

  async start(mode: InputMode) {
    await this.audio.resume();
    if (mode === 'voice') {
      await this.audio.audioWorklet.addModule('/microphone-worklet.js');
      this.worklet = new AudioWorkletNode(this.audio, 'wren-microphone');
      this.worklet.connect(this.audio.destination);
      this.worklet.port.onmessage = (event) => {
        if (this.ready && this.socket?.readyState === WebSocket.OPEN && this.socket.bufferedAmount < 32000)
          this.socket.send(event.data);
      };
      await this.selectMic();
    }
    if (this.closed) return;
    const url = new URL('/api/guide-call', location.href);
    url.protocol = location.protocol === 'https:' ? 'wss:' : 'ws:';
    const socket = new WebSocket(url);
    this.socket = socket;
    socket.binaryType = 'arraybuffer';
    socket.onopen = () => socket.send(JSON.stringify({ type: 'start', mode, rate: this.audio.sampleRate }));
    socket.onmessage = ({ data }) => {
      if (this.closed) return;
      if (data instanceof ArrayBuffer) { this.play(data); return; }
      const event = JSON.parse(data);
      switch (event.type) {
        case 'ready': this.ready = true; this.events.ready(); break;
        case 'turns':
          if (this.opening && event.turns.some((turn: GuideTurn) => turn.uid === 0 && turn.text)) this.opening = false;
          this.events.turns(event.turns);
          break;
        case 'interrupted': this.clearPlayback(); break;
        case 'state': this.events.state(event.state); break;
        case 'sent': this.settle(true); break;
        case 'send-failed': this.settle(false); break;
        case 'error': this.events.state('Guide connection interrupted'); break;
      }
    };
    socket.onclose = () => {
      if (!this.closed) {
        this.close();
        this.events.ended('The guide disconnected. Start a new session to reconnect.');
      }
    };
  }

  private play(frame: ArrayBuffer) {
    if (frame.byteLength < 6) return;
    const rate = new DataView(frame).getUint32(0, true);
    const samples = new Int16Array(frame, 4);
    const now = this.audio.currentTime;
    // Leave enough headroom for the first burst of audio on a new connection.
    // Refill only on underrun so frames already queued always play contiguously.
    const reserve = this.opening ? 0.30 : 0.12;
    if (this.nextPlayback < now + 0.004) this.nextPlayback = now + reserve;
    // Recover conversational latency during silence without dropping spoken syllables.
    if (this.nextPlayback - now > reserve + 0.08 && samples.every(sample => Math.abs(sample) <= 2)) return;
    const buffer = this.audio.createBuffer(1, samples.length, rate);
    const channel = buffer.getChannelData(0);
    for (let i = 0; i < samples.length; i++) channel[i] = samples[i] / 32768;
    const source = this.audio.createBufferSource();
    source.buffer = buffer;
    source.connect(this.audio.destination);
    this.scheduled.add(source);
    source.onended = () => {
      source.disconnect();
      this.scheduled.delete(source);
    };
    source.start(this.nextPlayback);
    this.nextPlayback += buffer.duration;
  }

  private clearPlayback() {
    for (const source of this.scheduled) source.stop();
    this.scheduled.clear();
    this.nextPlayback = 0;
  }

  async selectMic(deviceId?: string) {
    const stream = await navigator.mediaDevices.getUserMedia({
      audio: { deviceId: deviceId ? { exact: deviceId } : undefined, echoCancellation: true, noiseSuppression: true },
    });
    if (this.closed) { stream.getTracks().forEach(track => track.stop()); return; }
    const enabled = this.stream?.getAudioTracks()[0]?.enabled ?? true;
    this.input?.disconnect();
    this.stream?.getTracks().forEach(track => track.stop());
    this.stream = stream;
    this.mute(!enabled);
    this.input = this.audio.createMediaStreamSource(stream);
    this.input.connect(this.worklet!);
  }

  mute(muted: boolean) {
    this.stream?.getAudioTracks().forEach(track => { track.enabled = !muted; });
  }
  private settle(ok: boolean) {
    clearTimeout(this.ackTimeout);
    const pending = this.ack;
    this.ack = undefined;
    if (ok) pending?.resolve(); else pending?.reject();
  }
  ask(text: string) {
    return new Promise<void>((resolve, reject) => {
      if (!this.ready || this.socket?.readyState !== WebSocket.OPEN || this.ack) { reject(); return; }
      this.opening = false;
      this.ack = { resolve, reject };
      this.ackTimeout = setTimeout(() => this.settle(false), 8000);
      this.socket.send(JSON.stringify({ type: 'ask', text }));
    });
  }
  close() {
    this.closed = true;
    this.clearPlayback();
    this.settle(false);
    this.socket?.close();
    this.worklet?.disconnect();
    this.worklet?.port.close();
    this.input?.disconnect();
    this.stream?.getTracks().forEach(track => track.stop());
    if (this.audio.state !== 'closed') void this.audio.close();
  }
}
