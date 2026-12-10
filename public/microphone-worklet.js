class WrenMicrophone extends AudioWorkletProcessor {
  constructor() {
    super();
    this.frame = new Int16Array(Math.round(sampleRate * 0.04));
    this.offset = 0;
  }
  process(inputs) {
    const samples = inputs[0]?.[0];
    if (samples) for (const sample of samples) {
      this.frame[this.offset++] = Math.max(-1, Math.min(1, sample)) * 32767;
      if (this.offset === this.frame.length) {
        this.port.postMessage(this.frame.buffer, [this.frame.buffer]);
        this.frame = new Int16Array(this.offset);
        this.offset = 0;
      }
    }
    return true;
  }
}
registerProcessor('wren-microphone', WrenMicrophone);
