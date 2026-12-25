import type { IAudio, SoundConfig, SoundLayer } from './IAudio.js';

/** 음원 파일 없이 Web Audio로 효과음을 그 자리에서 만들어 낸다. */
export class SynthAudio implements IAudio {
  private ctx: AudioContext | null = null;
  private noise: AudioBuffer | null = null;
  private readonly lastAt = new Map<string, number>();

  /** 브라우저는 손가락이 닿은 뒤에만 소리를 허락하므로, 첫 터치에서 켠다. */
  constructor(
    private readonly def: SoundConfig,
    unlockOn: EventTarget,
  ) {
    for (const type of ['pointerdown', 'pointerup']) unlockOn.addEventListener(type, () => this.unlock());
  }

  play(id: string): void {
    const sound = this.def.sounds[id];
    if (!sound) throw new Error(`Unknown sound: '${id}'`);
    const { ctx } = this;
    if (!ctx || ctx.state !== 'running' || this.def.volume <= 0) return;
    const now = ctx.currentTime;
    if (now - (this.lastAt.get(id) ?? -Infinity) < (sound.minGapSec ?? 0)) return;
    this.lastAt.set(id, now);
    for (const layer of sound.layers) this.layer(ctx, layer, now + (layer.at ?? 0));
  }

  private unlock(): void {
    try {
      this.ctx ??= new AudioContext();
      if (this.ctx.state !== 'running') void this.ctx.resume();
    } catch {
      /* 소리를 낼 수 없는 환경이면 조용히 진행 */
    }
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
