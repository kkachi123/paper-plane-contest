import { pokeStreak, reactions, type ReactionDef, type ReactionSet } from '../../config/reactions.js';
import { poses, type Pose } from '../character/poses.js';

export interface Reaction {
  def: ReactionDef;
  /** 말없이 몸으로만 반응하면 비어 있다 */
  line: string;
  /** 누른 뒤 지난 시간 */
  time: number;
}

/** 누른 캐릭터가 저마다 무엇을 하고 있는지 기억한다. 누구를 눌렀는지와 어떻게 그릴지는 부르는 쪽이 정한다. */
export class Reactions {
  private readonly active = new Map<number, Reaction>();
  private readonly last = new Map<ReactionSet, ReactionDef>();
  private pokes: number[] = [];
  private clock = 0;

  constructor(private readonly random: () => number = Math.random) {}

  /** 누른 캐릭터의 반응을 시작하고 돌려준다. 같은 반응은 연달아 나오지 않는다. everyone은 연타했을 때 함께 반응할 캐릭터들. */
  poke(id: number, set: ReactionSet, everyone: readonly number[] = [id]): ReactionDef {
    this.pokes = [...this.pokes.filter((t) => this.clock - t < pokeStreak.withinSec), this.clock];
    if (this.pokes.length >= pokeStreak.count) {
      this.pokes = [];
      everyone.forEach((each, i) => this.start(each, pokeStreak.reaction, each === id || i % pokeStreak.speakEvery === 0));
      return pokeStreak.reaction;
    }
    const def = this.pick(reactions[set].filter((d) => d !== this.last.get(set)));
    this.last.set(set, def);
    this.start(id, def);
    return def;
  }

  update(dt: number): void {
    this.clock += dt;
    for (const [id, r] of this.active) {
      r.time += dt;
      if (r.time >= r.def.sec) this.active.delete(id);
    }
  }

  of(id: number): Reaction | undefined {
    return this.active.get(id);
  }

  /** 반응 중이면 그 자세, 아니면 평소 자세. */
  pose(id: number, usual: Pose): Pose {
    const r = this.active.get(id);
    return r ? poses[r.def.pose](r.time) : usual;
  }

  clear(): void {
    this.active.clear();
    this.pokes = [];
  }

  private start(id: number, def: ReactionDef, speaks = true): void {
    this.active.set(id, { def, line: speaks ? this.pick(def.lines) : '', time: 0 });
  }

  private pick<T>(list: readonly T[]): T {
    return list[Math.floor(this.random() * list.length)];
  }
}
