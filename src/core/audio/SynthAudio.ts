import type { AudioDevice } from './AudioDevice.js';
import type { IAudio, SoundConfig, SoundLayer } from './IAudio.js';

/** 음원 파일 없이 Web Audio로 효과음을 그 자리에서 만들어 낸다. */
export class SynthAudio implements IAudio {
  private noise: AudioBuffer | null = null;
  private readonly lastAt = new Map<string, number>();

  constructor(
    private readonly def: SoundConfig,
    private readonly device: AudioDevice,
  ) {}

  play(id: string): void {
    const sound = this.def.sounds[id];
    if (!sound) throw new Error(`Unknown sound: '${id}'`);
    const ctx = this.device.running;
    if (!ctx || this.def.volume <= 0) return;
    const now = ctx.currentTime;
    if (now - (this.lastAt.get(id) ?? -Infinity) < (sound.minGapSec ?? 0)) return;
    this.lastAt.set(id, now);
    for (const layer of sound.layers) this.layer(ctx, layer, now + (layer.at ?? 0));
  }

  private layer(ctx: AudioContext, l: SoundLayer, at: number): void {
    const end = at + l.sec;
    const amp = ctx.createGain();
    amp.gain.setValueAtTime(l.gain * this.def.volume, at);
    amp.gain.exponentialRampToValueAtTime(0.0001, end);
    amp.connect(ctx.destination);
    const source = l.wave === 'noise' ? this.noiseSource(ctx, l, at, end, amp) : this.tone(ctx, l, l.wave, at, end, amp);
    source.start(at);
    source.stop(end);
    source.onended = () => amp.disconnect();
  }

  private tone(ctx: AudioContext, l: SoundLayer, wave: OscillatorType, at: number, end: number, out: AudioNode): AudioScheduledSourceNode {
    const osc = ctx.createOscillator();
    osc.type = wave;
    this.slide(osc.frequency, l, at, end);
    osc.connect(out);
    return osc;
  }

  private noiseSource(ctx: AudioContext, l: SoundLayer, at: number, end: number, out: AudioNode): AudioScheduledSourceNode {
    const src = ctx.createBufferSource();
    src.buffer = this.noise ??= this.makeNoise(ctx);
    src.loop = true;
    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    this.slide(filter.frequency, l, at, end);
    src.connect(filter).connect(out);
    return src;
  }

  private slide(param: AudioParam, l: SoundLayer, at: number, end: number): void {
    param.setValueAtTime(l.from, at);
    if (l.to !== undefined) param.exponentialRampToValueAtTime(l.to, end);
  }

  private makeNoise(ctx: AudioContext): AudioBuffer {
    const buffer = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
    return buffer;
  }
}
