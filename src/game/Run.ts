import { cheer as cheerDef } from '../config/cheer.js';
import { flight as flightCfg } from '../config/flight.js';
import { feedback as feedbackCues } from '../config/feedback.js';
import { EventBus } from '../core/EventBus.js';
import type { Vec2 } from '../core/math.js';
import type { IAbility } from './abilities/IAbility.js';
import { EntityFactory } from './entities/EntityFactory.js';
import { FlairSystem } from './fx/FlairSystem.js';
import { FxDirector } from './fx/FxDirector.js';
import { FxSystem } from './fx/FxSystem.js';
import type { GameContext } from './GameContext.js';
import { PlayerStats } from './PlayerStats.js';
import type { RunEvents } from './RunEvents.js';
import { Scenery } from './scenery/Scenery.js';
import { SkillDraft } from './skills/SkillDraft.js';
import { SkillInventory } from './skills/SkillInventory.js';
import { BossSystem } from './systems/BossSystem.js';
import { CheerSystem } from './systems/CheerSystem.js';
import { CollisionSystem } from './systems/CollisionSystem.js';
import { CombatService } from './systems/CombatService.js';
import { CruiseSystem } from './systems/CruiseSystem.js';
import { EnemyGunSystem } from './systems/EnemyGunSystem.js';
import { EvolutionSystem } from './systems/EvolutionSystem.js';
import { FeedbackSystem } from './systems/FeedbackSystem.js';
import { FlightLog } from './systems/FlightLog.js';
import { GoldSystem } from './systems/GoldSystem.js';
import { ItemSystem } from './systems/ItemSystem.js';
import { JourneySystem } from './systems/JourneySystem.js';
import { HeatRules } from './systems/HeatRules.js';
import { LevelSystem } from './systems/LevelSystem.js';
import { MomentumSystem } from './systems/MomentumSystem.js';
import { MusicSystem } from './systems/MusicSystem.js';
import { RunRecorder } from './systems/RunRecorder.js';
import { SpawnSystem } from './systems/SpawnSystem.js';
import { SquadSystem } from './systems/SquadSystem.js';
import { World } from './World.js';

/** 비행 한 번. 판마다 새로 만들고, 시스템을 정해진 순서로 실행만 한다(규칙은 각 시스템과 스킬이 가진다). */
export class Run {
  readonly events = new EventBus<RunEvents>();
  readonly scenery = new Scenery();
  readonly world: World;
  readonly log: FlightLog;
  readonly recorder: RunRecorder;
  readonly level: LevelSystem;
  readonly evolution: EvolutionSystem;
  readonly skills: SkillInventory;
  readonly draft: SkillDraft;
  readonly cheer: CheerSystem;
  readonly fx: FxSystem;
  readonly boss: BossSystem;
  readonly gold: GoldSystem;
  readonly cruise: CruiseSystem;
  readonly momentum: MomentumSystem;
  readonly squads: SquadSystem;
  readonly feedback: FeedbackSystem;
  readonly items: ItemSystem;
  private readonly abilities: IAbility[];
  private readonly flair: FlairSystem;
  private readonly effects: FxDirector;
  private readonly spawner: SpawnSystem;
  private readonly guns: EnemyGunSystem;
  private readonly collision: CollisionSystem;
  private readonly journey: JourneySystem;
  private smokeTimer = 0;

  constructor(ctx: GameContext, height: number) {
    const { config } = ctx;
    const { events } = this;
    const stats = new PlayerStats();
    ctx.upgrades.applyTo(stats);
    const factory = new EntityFactory(config, ctx.moves, ctx.shotPatterns, ctx.shotFlights);
    const world = (this.world = new World(factory.createPlayer(stats, height), { width: config.world.width, height }));
    const combat = new CombatService(events, stats);
    this.journey = new JourneySystem(events, this.scenery, config.encounters);
    const heat = new HeatRules(config.heat);
    this.boss = new BossSystem(events, world, factory, this.journey, heat, config.boss);
    this.spawner = new SpawnSystem(config.spawn, factory, world, config.elites, () => this.journey.encounter().roles, () => heat.at(this.journey.passed, this.journey.encounter().again), () => this.journey.passed);
    this.guns = new EnemyGunSystem(world);
    this.collision = new CollisionSystem(world, combat, events);
    this.log = new FlightLog(events, config.world);
    this.recorder = new RunRecorder(events, this.log);
    this.level = new LevelSystem(events, config.level, stats, () => this.momentum.xpMul);
    this.evolution = new EvolutionSystem(events, config.evolution, stats);
    this.skills = new SkillInventory(config.skills, config.groups, config.skillRule, ctx.skills, { world, stats, events, combat });
    this.draft = new SkillDraft(this.skills, config.skillRule, stats, config.level.offerCount);
    this.cheer = new CheerSystem(events, cheerDef);
    this.gold = new GoldSystem(events, stats, config.gold);
    this.cruise = new CruiseSystem(events, config.cruise, stats);
    this.momentum = new MomentumSystem(events, config.momentum, config.momentum.topSpeed / this.log.speed(1));
    this.cruise.add(this.momentum);
    this.squads = new SquadSystem(events, config.squads, this.spawner, config.world.width);
    const { plane, lookPlane } = ctx.closet;
    const reach = { world, stats, events, combat, level: this.level, cruise: this.cruise, skills: this.skills, draft: this.draft };
    this.abilities = ctx.hangar.abilities(plane).map((def) => ctx.abilities.get(def.kind)(def, reach));
    const itemReach = { ...reach, spawner: this.spawner };
    const effects = new Map(config.items.map((def) => [def, ctx.items.get(def.kind)(def, itemReach)]));
    this.items = new ItemSystem(events, world, config.itemRule, effects, { passed: () => this.journey.passed, room: () => this.boss.room(this.log.distance), pace: () => this.cruise.pace });
    this.fx = new FxSystem(config.fx, ctx.layout().hud.coinTo);
    this.effects = new FxDirector(events, this.fx, config.fx, config.shots, world.player, world.bounds, () => this.cruise.isSurging);
    // 겉모습은 고른 외형을 따르고, 폭발탄에 덧붙는 불꽃은 폭발탄을 쏘는 능력을 따른다
    const flair = { ...ctx.hangar.flair(lookPlane), embers: ctx.hangar.flair(plane).embers };
    this.flair = new FlairSystem(events, this.fx, flair, world.player, config.fx, config.world.width);
    this.feedback = new FeedbackSystem(events, feedbackCues, ctx.audio, ctx.haptics);
    new MusicSystem(events, this.journey, ctx.music, config.music);
  }

  get isOver(): boolean {
    return !this.world.player.alive;
  }

  /** 스치는 바람. 거리가 멈춘 보스전에서도 날고 있어 보이게 한다. */
  get wind(): number {
    return Math.max(1 - this.boss.pace, this.cruise.wind);
  }

  /** 최고 속도에 견준 지금 빠르기(0~1). 멈춰 선 보스 앞에서는 0 */
  get rush(): number {
    return this.momentum.fill * this.boss.pace;
  }

  /** 지금 초속(m). 보스 앞에서 멈추면 null */
  get speed(): number | null {
    return this.boss.active ? null : this.log.speed(this.cruise.power);
  }

  /** 화면 비율이 바뀌면 판의 높이도 맞춘다. */
  resize(height: number): void {
    this.world.bounds.height = height;
  }

  /** 비행 중 한 프레임. realDt는 실제로 흐른 시간이며, 큰 타격 뒤에는 게임만 잠깐 느려진다. 비행기가 실제로 움직인 양을 돌려준다. */
  update(realDt: number, drag: Vec2): Vec2 {
    const dt = this.feedback.stretch(realDt);
    const { world } = this;
    const p = world.player;
    const before = { x: p.x, y: p.y };
    this.evolution.update();
    this.cruise.update(dt);
    this.momentum.update(dt, this.boss.active);
    p.moveBy(drag, world.bounds);
    const moved = { x: p.x - before.x, y: p.y - before.y };
    p.weapon.update(dt, p, (volley) => {
      for (const spec of volley) world.fire(spec);
      this.events.emit('shotFired', { from: p, shape: volley[0].shape, volley });
    });
    this.skills.update(dt);
    for (const a of this.abilities) a.update?.(dt);
    this.items.update(dt);
    this.boss.update(dt, this.log.distance);
    if (!this.boss.active) {
      this.spawner.update(dt, this.log.time);
      this.squads.update(dt, this.momentum.value);
    }
    this.guns.update(dt);
    world.update(dt);
    this.collision.update();
    world.cleanup();
    this.log.tick(dt);
    this.log.advance(dt, this.boss.pace * this.cruise.power);
    this.journey.update(this.log.distance + world.bounds.height * 0.4);
    this.cheer.update(dt);
    this.flair.update(dt);
    this.fx.update(dt);
    return moved;
  }

  /** 추락 중 한 프레임. 적과 탄은 멈추고 연기만 난다. power는 남은 속도 비율. */
  crash(dt: number, power: number): void {
    const p = this.world.player;
    this.smokeTimer += dt;
    while (this.smokeTimer > flightCfg.crash.smokeEverySec) {
      this.smokeTimer -= flightCfg.crash.smokeEverySec;
      this.effects.smoke(p.x, p.y);
    }
    this.log.advance(dt, power);
    this.cheer.update(dt);
    this.fx.update(dt);
  }

  dispose(): void {
    this.skills.dispose();
    this.events.clear();
  }
}
