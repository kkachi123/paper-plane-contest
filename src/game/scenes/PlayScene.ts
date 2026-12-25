import { EventBus } from '../../core/EventBus.js';
import type { IScene } from '../../core/IScene.js';
import type { Renderer } from '../../core/Renderer.js';
import { CanvasButton } from '../../core/ui/CanvasButton.js';
import type { GameContext } from '../GameContext.js';
import type { RenderKit } from '../entities/Entity.js';
import { EntityFactory } from '../entities/EntityFactory.js';
import { PlayerStats } from '../PlayerStats.js';
import type { RunEvents } from '../RunEvents.js';
import { SkillInventory } from '../skills/SkillInventory.js';
import { CollisionSystem } from '../systems/CollisionSystem.js';
import { CombatService } from '../systems/CombatService.js';
import { EnemyGunSystem } from '../systems/EnemyGunSystem.js';
import { LevelSystem } from '../systems/LevelSystem.js';
import { ScoreSystem } from '../systems/ScoreSystem.js';
import { SpawnSystem } from '../systems/SpawnSystem.js';
import { Hud } from '../view/Hud.js';
import { LevelUpOverlay } from '../view/LevelUpOverlay.js';
import { NotebookBackground } from '../view/NotebookBackground.js';
import { World } from '../World.js';
import { SceneKeys, type RunResult } from './SceneKeys.js';

/** 한 판에서 새로 만드는 것들. 판마다 통째로 갈아 끼운다. */
interface Run {
  events: EventBus<RunEvents>;
  world: World;
  spawner: SpawnSystem;
  guns: EnemyGunSystem;
  collision: CollisionSystem;
  score: ScoreSystem;
  level: LevelSystem;
  skills: SkillInventory;
  over: boolean;
}

/** 한 판. 시스템을 조립해 정해진 순서로 실행만 한다(규칙은 각 시스템과 스킬이 가진다). */
export class PlayScene implements IScene {
  private readonly factory: EntityFactory;
  private readonly bg: NotebookBackground;
  private readonly hud: Hud;
  private readonly overlay: LevelUpOverlay;
  private readonly pause: CanvasButton;
  private readonly kit: RenderKit;
  private run!: Run;

  constructor(private readonly ctx: GameContext) {
    const { config, layout, text } = ctx;
    this.factory = new EntityFactory(config, ctx.moves);
    this.bg = new NotebookBackground(config.world, config.theme);
    this.pause = new CanvasButton(layout.hud.pause, text.pauseButton, layout.smallButton);
    this.hud = new Hud(config.theme, text, layout, this.pause);
    this.overlay = new LevelUpOverlay(config.theme, text, layout, () => config.level.pickDelaySec);
    this.kit = { r: ctx.renderer, shapes: ctx.shapes, theme: config.theme };
  }

  enter(): void {
    const { config } = this.ctx;
    const events = new EventBus<RunEvents>();
    const stats = new PlayerStats();
    const world = new World(this.factory.createPlayer(stats), { width: config.world.width, height: config.world.height });
    const combat = new CombatService(events);
    this.run = {
      events,
      world,
      spawner: new SpawnSystem(config.spawn, this.factory, world),
      guns: new EnemyGunSystem(world, this.factory),
      collision: new CollisionSystem(world, combat, events),
      score: new ScoreSystem(events, config.score),
      level: new LevelSystem(events, config.level),
      skills: new SkillInventory(config.skills, this.ctx.skills, { world, stats, events, factory: this.factory, combat }),
      over: false,
    };
    events.on('playerDied', () => {
      this.run.over = true;
    });
    this.overlay.open([]);
    this.ctx.input.consumeTap();
    this.ctx.input.consumeDragDelta();
  }

  exit(): void {
    this.run.skills.dispose();
    this.run.score.dispose();
    this.run.level.dispose();
    this.run.events.clear();
  }

  update(dt: number): void {
    const { input } = this.ctx;
    const run = this.run;
    const tap = input.consumeTap();

    if (this.overlay.isOpen) {
      input.consumeDragDelta();
      const chosen = this.overlay.update(dt, tap);
      if (chosen) {
        run.skills.learn(chosen.def);
        this.openLevelUpIfPending();
      }
      return;
    }
    if (this.pause.hit(tap)) {
      this.ctx.ui.openTuning();
      return;
    }

    const player = run.world.player;
    player.moveBy(input.consumeDragDelta(), run.world.bounds);
    player.weapon.update(dt, player, (spec) => run.world.addProjectile(this.factory.createProjectile(spec)));
    run.skills.update(dt);
    run.spawner.update(dt, run.score.time);
    run.guns.update(dt);
    this.bg.update(dt);
    run.world.update(dt);
    run.collision.update();
    run.world.cleanup();
    run.score.update(dt);

    if (run.over) {
      const result: RunResult = {
        score: run.score.score,
        time: run.score.time,
        kills: run.score.kills,
        level: run.level.level,
        skills: run.skills.summary(),
      };
      this.ctx.scenes.change(SceneKeys.result, result);
      return;
    }
    this.openLevelUpIfPending();
  }

  /** 고를 레벨업이 남았으면 카드를 띄운다. 더 배울 스킬이 없으면 그냥 넘긴다. */
  private openLevelUpIfPending(): void {
    while (this.run.level.takePending()) {
      const offers = this.run.skills.offers(this.ctx.config.level.offerCount);
      if (offers.length > 0) {
        this.overlay.open(offers);
        return;
      }
    }
  }

  render(r: Renderer): void {
    const run = this.run;
    const p = run.world.player;
    this.bg.render(r);
    run.world.render(this.kit);
    run.skills.render(this.kit);
    this.hud.render(r, {
      hp: Math.max(0, p.hp),
      maxHp: p.maxHp,
      time: run.score.time,
      score: run.score.score,
      level: run.level.level,
      xpProgress: run.level.progress,
    });
    this.overlay.render(r);
  }
}
