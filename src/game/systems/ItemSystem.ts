import type { ItemDef, ItemRuleDef } from '../../config/items.js';
import type { EventBus } from '../../core/EventBus.js';
import { circlesOverlap, lerp, type Vec2 } from '../../core/math.js';
import type { IItemEffect } from '../items/IItemEffect.js';
import type { RunEvents } from '../RunEvents.js';
import type { World } from '../World.js';

/** 풍선에 매달려 내려오는 아이템. */
export interface Balloon extends Vec2 {
  def: ItemDef;
}

/** 지금 이어지고 있는 효과와 남은 비율(1→0). */
export interface ActiveItem {
  def: ItemDef;
  left: number;
}

/** 아이템 풍선을 띄우고, 비행기에 닿으면 효과를 켜고 시간이 다 되면 끈다. 무슨 효과인지는 모른다. */
export class ItemSystem {
  private wait: number;
  /** 화면에는 한 번에 하나만 띄운다 */
  private floating: (Balloon & { base: number; age: number }) | null = null;
  private last: ItemDef | null = null;
  private readonly running = new Map<ItemDef, number>();

  constructor(
    private readonly events: EventBus<RunEvents>,
    private readonly world: World,
    private readonly rule: ItemRuleDef,
    private readonly effects: ReadonlyMap<ItemDef, IItemEffect>,
    /** 지나온 맵의 수와, 보스 앞까지 남은 거리(px). 보스가 막아섰으면 0. 레벨로 빨라진 비행 속도의 배율 */
    private readonly where: { passed(): number; room(): number; pace(): number },
    private readonly random: () => number = Math.random,
  ) {
    this.wait = rule.first.sec;
    events.on('bossWarned', () => this.meetBoss());
  }

  get balloon(): Balloon | null {
    return this.floating;
  }

  get active(): ActiveItem[] {
    return [...this.running].map(([def, left]) => ({ def, left: left / def.sec }));
  }

  /** 옆에서 같이 나는 비행기들. */
  get wingmen(): Vec2[] {
    return [...this.running.keys()].flatMap((d) => [...(this.effect(d).wingmen ?? [])]);
  }

  update(dt: number): void {
    for (const [def, left] of this.running) {
      const effect = this.effect(def);
      effect.update?.(dt);
      this.running.set(def, left - dt);
      if (left - dt <= 0 || effect.spent) this.stop(def);
    }
    this.wait -= dt;
    if (this.wait <= 0 && !this.floating) this.launch();
    this.float(dt);
  }

  private launch(): void {
    const { first, everySec, jitterSec, balloon: b } = this.rule;
    this.wait = everySec + (this.random() * 2 - 1) * jitterSec;
    const def = this.pick(this.last ? null : first.id);
    if (!def) return;
    this.last = def;
    const base = lerp(b.edge, this.world.bounds.width - b.edge, this.random());
    this.floating = { def, x: base, y: -b.radius * 2, base, age: this.random() * 6 };
    this.events.emit('itemAppeared', {});
  }

  private float(dt: number): void {
    const f = this.floating;
    if (!f) return;
    const { radius, fall, sway, swaySpeed } = this.rule.balloon;
    f.age += dt;
    f.y += fall * this.where.pace() * dt;
    f.x = f.base + Math.sin(f.age * swaySpeed) * sway;
    const p = this.world.player;
    if (circlesOverlap(f.x, f.y, radius, p.x, p.y, p.radius)) {
      this.floating = null;
      this.take(f.def, f);
    } else if (f.y > this.world.bounds.height + radius * 3) this.floating = null;
  }

  /** 잡은 아이템의 효과를 시작한다. */
  take(def: ItemDef, { x, y }: Vec2): void {
    this.events.emit('itemTaken', { def, x, y });
    // 이미 이어지는 효과를 다시 잡으면 처음부터 다시 센다
    if (this.running.has(def)) this.stop(def);
    this.effect(def).start();
    if (def.sec > 0) this.running.set(def, def.sec);
  }

  private stop(def: ItemDef): void {
    this.running.delete(def);
    this.effect(def).end?.();
  }

  /** 앞으로 나아갈 수 없게 되면 달리는 효과를 멈추고, 떠 있던 것은 보스전에 쓸 수 있는 것으로 바꾼다. */
  private meetBoss(): void {
    for (const def of this.running.keys()) if (def.room) this.stop(def);
    const f = this.floating;
    if (f?.def.room) f.def = this.pick(null) ?? f.def;
  }

  /** wanted가 지금 쓸모 있으면 그것을, 아니면 비중대로 하나를 고른다. 방금 나온 것은 잇달아 나오지 않는다. */
  private pick(wanted: string | null): ItemDef | null {
    const room = this.where.room();
    const usable = [...this.effects].filter(([d, e]) => (d.room ?? 0) <= room && e.useful !== false).map(([d]) => d);
    const named = usable.find((d) => d.id === wanted);
    if (named) return named;
    const early = this.where.passed() < this.rule.earlyMaps;
    const list = usable.filter((d) => d !== this.last);
    const weight = (d: ItemDef): number => (early ? d.early : undefined) ?? d.weight;
    let roll = this.random() * list.reduce((s, d) => s + weight(d), 0);
    return list.find((d) => (roll -= weight(d)) <= 0) ?? list[0] ?? null;
  }

  private effect(def: ItemDef): IItemEffect {
    const e = this.effects.get(def);
    if (!e) throw new Error(`Missing item effect: '${def.id}'`);
    return e;
  }
}
