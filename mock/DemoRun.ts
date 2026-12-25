import { createConfig } from '../src/config/index.js';
import type { GameConfig } from '../src/config/types.js';
import { EventBus } from '../src/core/EventBus.js';
import type { Vec2 } from '../src/core/math.js';
import { EntityFactory } from '../src/game/entities/EntityFactory.js';
import { registerMovePatterns } from '../src/game/movement/MovePatternRegistry.js';
import { PlayerStats } from '../src/game/PlayerStats.js';
import type { RunEvents } from '../src/game/RunEvents.js';
import type { ISkill } from '../src/game/skills/ISkill.js';
import { OrbitSkill } from '../src/game/skills/OrbitSkill.js';
import { registerSkills, SkillRegistry } from '../src/game/skills/SkillRegistry.js';
import { CollisionSystem } from '../src/game/systems/CollisionSystem.js';
import { CombatService } from '../src/game/systems/CombatService.js';
import { EnemyGunSystem } from '../src/game/systems/EnemyGunSystem.js';
import { SpawnSystem } from '../src/game/systems/SpawnSystem.js';
import { World } from '../src/game/World.js';
import { ApproachRegistry } from './Approach.js';
import { demoSkills, demoSpawn, look } from './config.js';
import { FxSystem } from './FxSystem.js';
import { planes, type PlaneDef } from './planes.js';
import { Scenery } from './Scenery.js';

/** 시안용 한 판. 규칙은 v0.2 코드를 그대로 쓰고, 죽지 않게만 바꿨다. */
export class DemoRun {
  readonly scenery = new Scenery();
  readonly world: World;
  readonly fx: FxSystem;
  time = 0;
  /** 날아온 거리(px) */
  distance = 0;
  /** 좌우로 기운 정도 -1~1 */
  bank = 0;
  /** 위아래로 숙인 정도 -1~1(앞으로 나가면 양수) */
  climb = 0;
  plane: PlaneDef = planes[0];
  private readonly skills: ISkill[];
  private readonly spawner: SpawnSystem;
  private readonly guns: EnemyGunSystem;
  private readonly collision: CollisionSystem;
  private readonly factory: EntityFactory;

  constructor(readonly height: number) {
    const base = createConfig();
    const config: GameConfig = { ...base, world: { ...base.world, height }, spawn: demoSpawn };
    const events = new EventBus<RunEvents>();
    const stats = new PlayerStats();
    const moves = new ApproachRegistry();
    registerMovePatterns(moves);
    const kinds = new SkillRegistry();
    registerSkills(kinds);
    this.factory = new EntityFactory(config, moves);
    this.world = new World(this.factory.createPlayer(stats), { width: config.world.width, height, margin: look.shotMargin });
    const combat = new CombatService(events);
    this.collision = new CollisionSystem(this.world, combat, events);
    this.spawner = new SpawnSystem(config.spawn, this.factory, this.world);
    this.guns = new EnemyGunSystem(this.world, this.factory);
    this.fx = new FxSystem(events);
    const ctx = { world: this.world, stats, events, factory: this.factory, combat };
    this.skills = config.skills
      .filter((d) => demoSkills[d.id])
      .map((d) => {
        const s = kinds.get(d.kind)(d, ctx);
        s.onLevel(demoSkills[d.id]);
        return s;
      });
    // 시안에서는 맞아도 체력을 다시 채운다
    events.on('playerHit', () => this.world.player.health.heal(config.player.maxHp, config.player.maxHp));
  }

  get meters(): number {
    return Math.floor(this.distance / look.pxPerMeter);
  }

  get orbs(): Vec2[] {
    return this.skills.flatMap((s) => (s instanceof OrbitSkill ? s.orbs() : []));
  }

  update(dt: number, drag: Vec2): void {
    const p = this.world.player;
    this.time += dt;
    this.distance += look.flySpeed * dt;
    if (this.time < look.launchSec) {
      // 손에서 던져진 듯 아래에서 솟아오른다
      const t = this.time / look.launchSec;
      p.y = this.height + 50 - (1 - (1 - t) ** 3) * (this.height * (1 - look.playerRestRatio) + 50);
      this.fx.update(dt);
      return;
    }
    const before = { x: p.x, y: p.y };
    p.moveBy(drag, this.world.bounds);
    const lean = (moved: number): number => (dt > 0 ? Math.max(-1, Math.min(1, moved / dt / 380)) : 0);
    const ease = Math.min(1, dt * 9);
    this.bank += (lean(p.x - before.x) - this.bank) * ease;
    this.climb += (lean(before.y - p.y) - this.climb) * ease;
    p.weapon.update(dt, p, (spec) => this.world.addProjectile(this.factory.createProjectile(spec)));
    for (const s of this.skills) s.update?.(dt);
    this.spawner.update(dt, this.time);
    for (const e of this.world.enemies) if (e.age === 0) e.y = -look.approach.depth;
    this.guns.update(dt);
    this.world.update(dt);
    this.collision.update();
    this.world.cleanup();
    this.fx.update(dt);
  }
}
