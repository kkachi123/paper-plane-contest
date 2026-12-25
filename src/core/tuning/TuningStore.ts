import type { IStorage } from '../storage/IStorage.js';
import type { TuningParam } from './TuningParam.js';

const STORAGE_KEY = 'tuning';

/** 조절 가능한 수치의 현재 값, 기본값, 저장을 관리한다. */
export class TuningStore {
  private readonly defaults = new Map<string, number>();

  constructor(
    readonly params: readonly TuningParam[],
    private readonly storage: IStorage,
  ) {
    for (const p of params) this.defaults.set(p.id, this.read(p));
    const saved = storage.get<Record<string, number>>(STORAGE_KEY, {});
    for (const p of params) {
      const v = saved[p.id];
      if (typeof v === 'number' && Number.isFinite(v)) this.write(p, v);
    }
  }

  value(p: TuningParam): number {
    return this.read(p);
  }

  isDefault(p: TuningParam): boolean {
    return this.read(p) === this.defaults.get(p.id);
  }

  /** 게임 규칙에 영향을 주는 수치 중 하나라도 바뀌었는지. */
  get rulesChanged(): boolean {
    return this.params.some((p) => !p.neutral && !this.isDefault(p));
  }

  /** 0이면 기본값으로, 아니면 0으로. 소리 켜고 끄기에 쓴다. */
  toggle(p: TuningParam): void {
    const on = this.read(p) > 0;
    this.set(p, on ? 0 : (this.defaults.get(p.id) ?? p.max));
  }

  find(id: string): TuningParam {
    const p = this.params.find((q) => q.id === id);
    if (!p) throw new Error(`Unknown tuning param: '${id}'`);
    return p;
  }

  set(p: TuningParam, v: number): void {
    this.write(p, Math.min(p.max, Math.max(p.min, v)));
    this.save();
  }

  resetAll(): void {
    for (const p of this.params) this.write(p, this.defaults.get(p.id) ?? this.read(p));
    this.storage.remove(STORAGE_KEY);
  }

  private read(p: TuningParam): number {
    return Number(p.target[p.key]);
  }

  private write(p: TuningParam, v: number): void {
    p.target[p.key] = v;
  }

  private save(): void {
    const out: Record<string, number> = {};
    for (const p of this.params) if (!this.isDefault(p)) out[p.id] = this.read(p);
    this.storage.set(STORAGE_KEY, out);
  }
}
