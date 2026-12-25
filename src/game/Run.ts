import { cheer as cheerDef } from '../config/cheer.js';
import { flight as flightCfg } from '../config/flight.js';
import { EventBus } from '../core/EventBus.js';
import type { Vec2 } from '../core/math.js';
import { EntityFactory } from './entities/EntityFactory.js';
import { FxSystem } from './fx/FxSystem.js';
import type { GameContext } from './GameContext.js';
import { PlayerStats } from './PlayerStats.js';
import type { RunEvents } from './RunEvents.js';
import { Scenery } from './scenery/Scenery.js';
import { SkillInventory } from './skills/SkillInventory.js';
import { BossSystem } from './systems/BossSystem.js';
import { CheerSystem } from './systems/CheerSystem.js';
import { CollisionSystem } from './systems/CollisionSystem.js';
import { CombatService } from './systems/CombatService.js';
import { EnemyGunSystem } from './systems/EnemyGunSystem.js';
import { EvolutionSystem } from './systems/EvolutionSystem.js';
import { FlightLog } from './systems/FlightLog.js';
import { JourneySystem } from './systems/JourneySystem.js';
import { LevelSystem } from './systems/LevelSystem.js';
import { SpawnSystem } from './systems/SpawnSystem.js';
import { World } from './World.js';

/** 비행 한 번. 판마다 새로 만들고, 시스템을 정해진 순서로 실행만 한다(규칙은 각 시스템과 스킬이 가진다). */
export class Run {
  readonly events = new EventBus<RunEvents>();
  readonly scenery = new Scenery();
  readonly world: World;
  readonly log: FlightLog;
  readonly level: LevelSystem;
  readonly evolution: EvolutionSystem;
  readonly skills: SkillInventory;
  readonly cheer: CheerSystem;
  readonly fx: FxSystem;
  readonly boss: BossSystem;
  private readonly factory: EntityFactory;
  private readonly spawner: SpawnSystem;
  private readonly guns: EnemyGunSystem;
  private readonly collision: CollisionSystem;
  private readonly journey: JourneySystem;
  private smokeTimer = 0;

  constructor(ctx: GameContext, height: number) {
    const { config } = ctx;
    const { events } = this;
    const stats = new PlayerStats();
    const factory = (this.factory = new EntityFactory(config, ctx.moves, ctx.shotPatterns));
    const world = (this.world = new World(factory.createPlayer(stats, height), { width: config.world.width, height }));
    const combat = new CombatService(events);
    this.journey = new JourneySystem(events, this.scenery, config.encounters);
    this.boss = new BossSystem(events, world, factory, this.journey, config.boss);
    this.spawner = new SpawnSystem(config.spawn, factory, world, config.elites, () => this.journey.encounter().roles);
    this.guns = new EnemyGunSystem(world, factory);
    this.collision = new CollisionSystem(world, combat, events);
    this.log = new FlightLog(events, config.world);
    this.level = new LevelSystem(events, config.level);
    this.evolution = new EvolutionSystem(events, config.evolution, stats);
    this.skills = new SkillInventory(config.skills, ctx.skills, { world, stats, events, factory, combat });
    this.cheer = new CheerSystem(events, cheerDef);
    this.fx = new FxSystem(events, config.fx);
  }

  get isOver(): boolean {
    return !this.world.player.alive;
  }

  /** 화면 비율이 바뀌면 판의 높이도 맞춘다. */
  resize(height: number): void {
    this.world.bounds.height = height;
  }

  /** 비행 중 한 프레임. 비행기가 실제로 움직인 양을 돌려준다. */
  update(dt: number, drag: Vec2, corner: Vec2): Vec2 {
    const { world } = this;
    const p = world.player;
    const before = { x: p.x, y: p.y };
    p.moveBy(drag, world.bounds);
    const moved = { x: p.x - before.x, y: p.y - before.y };
    p.weapon.update(dt, p, (spec) => world.addProjectile(this.factory.createProjectile(spec)));
    this.skills.update(dt);
    this.boss.update(dt, this.log.distance);
    if (!this.boss.active) this.spawner.update(dt, this.log.time);
    this.guns.update(dt);
    world.update(dt);
    this.collision.update();
    world.cleanup();
    this.log.tick(dt);
    this.log.advance(dt, this.boss.pace);
    this.journey.update(this.log.distance + world.bounds.height * 0.4);
    this.cheer.update(dt, p, corner);
    this.fx.update(dt);
    return moved;
  }

  /** 추락 중 한 프레임. 적과 탄은 멈추고 연기만 난다. power는 남은 속도 비율. */
  crash(dt: number, power: number, corner: Vec2): void {
    const p = this.world.player;
    this.smokeTimer += dt;
    while (this.smokeTimer > flightCfg.crash.smokeEverySec) {
      this.smokeTimer -= flightCfg.crash.smokeEverySec;
      this.fx.smoke(p.x, p.y);
    }
    this.log.advance(dt, power);
    this.cheer.update(dt, p, corner);
    this.fx.update(dt);
  }

  dispose(): void {
    this.skills.dispose();
    this.events.clear();
  }
}
