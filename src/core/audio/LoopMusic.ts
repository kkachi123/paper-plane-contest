import type { AudioDevice } from './AudioDevice.js';
import type { IMusic, MusicConfig } from './IMusic.js';
import type { TrackRenderer } from './TrackRenderer.js';

interface Playing {
  source: AudioBufferSourceNode;
  gain: GainNode;
}

/** 미리 만든 곡을 되풀이해 튼다. 곡을 바꾸면 앞 곡은 잦아들고 새 곡이 이어진다. */
export class LoopMusic implements IMusic {
  private readonly waves = new Map<string, Promise<Float32Array<ArrayBuffer>>>();
  private readonly buffers = new Map<string, AudioBuffer>();
  private wanted: string | null = null;
  /** 곡을 바꿀 때마다 올라간다. 만드는 사이에 바뀐 옛 요청을 버리는 데 쓴다 */
  private turn = 0;
  private playing: Playing | null = null;
  private master: GainNode | null = null;
  private ducked = false;

  constructor(
    private readonly def: MusicConfig,
    private readonly renderer: TrackRenderer,
    private readonly device: AudioDevice,
  ) {}

  play(id: string | null, delaySec = 0): void {
    if (id === this.wanted) return;
    this.wanted = id;
    const turn = ++this.turn;
    this.fadeOut();
    if (id === null) return;
    this.prepare(id);
    this.device.whenReady((ctx) => {
      const startAt = ctx.currentTime + delaySec;
      void this.load(ctx, id).then((buffer) => {
        if (turn === this.turn) this.start(ctx, buffer, startAt);
      });
    });
  }

  prepare(id: string): void {
    if (!this.buffers.has(id)) void this.wave(id);
  }

  duck(on: boolean): void {
    this.ducked = on;
    this.refreshVolume();
  }

  /** 환경설정으로 크기가 바뀌면 흐르는 곡에도 바로 반영한다. */
  refreshVolume(): void {
    if (this.master) this.master.gain.value = this.def.volume * (this.ducked ? this.def.duckRatio : 1);
  }

  private wave(id: string): Promise<Float32Array<ArrayBuffer>> {
    let wave = this.waves.get(id);
    if (!wave) this.waves.set(id, (wave = this.renderer.render(id)));
    return wave;
  }

  /** 틀 수 있게 옮긴 곡. 옮기고 나면 만들 때 쓴 원본은 버려, 같은 곡이 메모리를 두 번 차지하지 않게 한다. */
  private async load(ctx: AudioContext, id: string): Promise<AudioBuffer> {
    const samples = this.buffers.has(id) ? null : await this.wave(id);
    let buffer = this.buffers.get(id);
    if (!buffer && samples) {
      buffer = ctx.createBuffer(1, samples.length, this.def.sampleRate);
      buffer.copyToChannel(samples, 0);
      this.buffers.set(id, buffer);
      this.waves.delete(id);
    }
    if (!buffer) throw new Error(`Music is missing: '${id}'`);
    return buffer;
  }

  private start(ctx: AudioContext, buffer: AudioBuffer, startAt: number): void {
    const at = Math.max(ctx.currentTime, startAt);
    const source = ctx.createBufferSource();
    source.buffer = buffer;
    source.loop = true;
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0, at);
    gain.gain.linearRampToValueAtTime(1, at + this.def.fadeInSec);
    source.connect(gain).connect(this.output(ctx));
    source.start(at);
    this.playing = { source, gain };
  }

  private fadeOut(): void {
    const { playing } = this;
    if (!playing) return;
    this.playing = null;
    const { source, gain } = playing;
    const now = gain.context.currentTime;
    gain.gain.cancelScheduledValues(now);
    gain.gain.setTargetAtTime(0, now, this.def.fadeOutSec / 4);
    source.stop(now + this.def.fadeOutSec);
    source.onended = () => gain.disconnect();
  }

  private output(ctx: AudioContext): GainNode {
    if (!this.master) {
      this.master = ctx.createGain();
      this.master.connect(ctx.destination);
      this.refreshVolume();
    }
    return this.master;
  }
}
