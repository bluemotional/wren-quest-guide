// Runs in a private server-owned Chromium context, never in the player's page.
import AgoraRTC from 'agora-rtc-sdk-ng';
import AgoraRTM from 'agora-rtm';
import { AgoraVoiceAI, AgoraVoiceAIEvents, ChatMessagePriority, ChatMessageType, TranscriptHelperMode } from 'agora-agent-client-toolkit';
import { DEFAULT_AGENT_UID } from '../lib/agora';

export type WorkerConfig = { appId: string; token: string; uid: number; channel: string; voice: boolean; rate: number };
export type GuideTurn = { uid: number; turn_id: number; text: string; createdAt: number };
type GuideEvent = { type: 'turns'; turns: GuideTurn[] } | { type: 'state'; state: string } | { type: 'ready' | 'error' | 'interrupted' };

declare global {
  interface Window {
    guideEvent: (event: GuideEvent) => Promise<void>;
    guideAudio: (base64: string, rate: number) => Promise<void>;
    guideJoin: typeof join;
    guideInput: (base64: string) => void;
    guideAsk: (text: string) => Promise<void>;
  }
}

async function join({ appId, token, uid, channel, voice, rate }: WorkerConfig) {
  AgoraRTC.setLogLevel(4);
  AgoraRTC.disableLogUpload();
  const rtc = AgoraRTC.createClient({ mode: 'rtc', codec: 'vp8' });
  const rtm = new AgoraRTM.RTM(appId, String(uid));
  await rtm.login({ token });
  await rtm.subscribe(channel);
  rtc.on('user-published', async (user, kind) => {
    if (kind !== 'audio' || Number(user.uid) !== DEFAULT_AGENT_UID) return;
    await rtc.subscribe(user, 'audio');
    user.audioTrack?.setAudioFrameCallback((frame) => {
      const samples = frame.getChannelData(0);
      const pcm = new Int16Array(samples.length);
      for (let i = 0; i < samples.length; i++) pcm[i] = Math.max(-1, Math.min(1, samples[i])) * 32767;
      void window.guideAudio(btoa(String.fromCharCode(...new Uint8Array(pcm.buffer))), frame.sampleRate);
    }, 2048);
    user.audioTrack?.play();
  });
  await rtc.join(appId, channel, token, uid);
  const ai = await AgoraVoiceAI.init({ rtcEngine: rtc, rtmEngine: rtm, renderMode: TranscriptHelperMode.TEXT, enableLog: false });
  let ready = false;
  ai.on(AgoraVoiceAIEvents.TRANSCRIPT_UPDATED, (items) => {
    const turns = items.slice(-100).map((item) => ({
      uid: String(item.uid) === String(DEFAULT_AGENT_UID) ? 1 : 0,
      turn_id: Number(item.turn_id),
      text: String(item.text || '').replace(/([.!?])([A-Za-z])/g, '$1 $2'),
      createdAt: Number(item._time),
    }));
    void window.guideEvent({ type: 'turns', turns });
    if (!ready && turns.some((turn) => turn.uid === 1 && turn.text)) {
      ready = true;
      void window.guideEvent({ type: 'ready' });
    }
  });
  ai.on(AgoraVoiceAIEvents.AGENT_STATE_CHANGED, (_, event) => {
    void window.guideEvent({ type: 'state', state: event.state });
  });
  ai.on(AgoraVoiceAIEvents.AGENT_ERROR, () => { void window.guideEvent({ type: 'error' }); });
  ai.on(AgoraVoiceAIEvents.AGENT_INTERRUPTED, () => { void window.guideEvent({ type: 'interrupted' }); });
  ai.subscribeMessage(channel);
  window.guideAsk = (text) => ai.sendText(String(DEFAULT_AGENT_UID), {
    messageType: ChatMessageType.TEXT, text, priority: ChatMessagePriority.INTERRUPTED, responseInterruptable: true,
  });
  if (voice) {
    const context = new AudioContext();
    await context.resume();
    const destination = context.createMediaStreamDestination();
    const track = AgoraRTC.createCustomAudioTrack({ mediaStreamTrack: destination.stream.getAudioTracks()[0] });
    let next = 0;
    window.guideInput = (base64) => {
      const bytes = Uint8Array.from(atob(base64), c => c.charCodeAt(0));
      const pcm = new Int16Array(bytes.buffer);
      const buffer = context.createBuffer(1, pcm.length, rate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < pcm.length; i++) data[i] = pcm[i] / 32768;
      const source = context.createBufferSource();
      source.buffer = buffer;
      source.connect(destination);
      next = Math.max(context.currentTime + 0.01, next);
      if (next > context.currentTime + 0.4) return;
      source.start(next);
      next += buffer.duration;
    };
    await rtc.publish(track);
  }
}
window.guideJoin = join;
