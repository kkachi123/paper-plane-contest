import { clamp } from '../math.js';
import type { IStorage } from '../storage/IStorage.js';

/** 환경설정 항목 하나. 고른 칸의 배율을 target[key]의 원래 값에 곱한다. */
export interface SettingDef {
  id: string;
  /** 이름은 언어를 바꾸면 달라지므로 쓸 때마다 묻는다 */
  label: () => string;
  /** 칸마다 원래 값에 곱하는 배율. 첫 칸이 0이면 '끔', 두 칸뿐이면 켜고 끄는 항목이다 */
  steps: readonly number[];
  /** 처음 고른 칸 */
  initial: number;
  target: Record<string, unknown>;
  key: string;
}

const KEY = 'settings';

/** 플레이어가 고른 환경설정을 저장하고, 값을 쓰는 곳에 바로 반영한다. */
export class SettingsStore {
  private readonly base = new Map<string, number>();
  private readonly chosen = new Map<string, number>();
  private readonly listeners: (() => void)[] = [];

  constructor(
    readonly defs: readonly SettingDef[],
    private readonly storage: IStorage,
  ) {
    const saved = storage.get<Record<string, unknown>>(KEY, {});
    for (const d of defs) {
      this.base.set(d.id, Number(d.target[d.key]));
      const v = saved[d.id];
      this.apply(d, typeof v === 'number' && Number.isInteger(v) ? v : d.initial);
    }
  }

  /** 지금 고른 칸(0부터). */
  step(def: SettingDef): number {
    return this.chosen.get(def.id) ?? def.initial;
  }

  /** 한 칸 옮긴다. 끝이면 그대로 둔다. */
  shift(def: SettingDef, by: number): void {
    this.apply(def, this.step(def) + by);
    this.storage.set(KEY, Object.fromEntries(this.chosen));
    for (const fn of this.listeners) fn();
  }

  /** 값이 바뀔 때마다 부른다. 매 프레임 값을 읽지 않는 쪽에서 쓴다. */
  onChange(fn: () => void): void {
    this.listeners.push(fn);
  }

  private apply(def: SettingDef, step: number): void {
    const at = clamp(step, 0, def.steps.length - 1);
    this.chosen.set(def.id, at);
    def.target[def.key] = (this.base.get(def.id) ?? 0) * def.steps[at];
  }
}
