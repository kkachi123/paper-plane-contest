import { EventBus } from '../../core/EventBus.js';
import type { IScene } from '../../core/IScene.js';
import type { Renderer } from '../../core/Renderer.js';
import { CanvasButton } from '../../core/ui/CanvasButton.js';
import type { GameContext } from '../GameContext.js';
import type { RenderKit } from '../entities/Entity.js';
import { EntityFactory } from '../entities/EntityFactory.js';
import type { RunEvents } from '../RunEvents.js';
import { CollisionSystem } from '../systems/CollisionSystem.js';
import { ScoreSystem } from '../systems/ScoreSystem.js';
import { SpawnSystem } from '../systems/SpawnSystem.js';
import { Hud } from '../view/Hud.js';
import { NotebookBackground } from '../view/NotebookBackground.js';
import { World } from '../World.js';
import { SceneKeys, type RunResult } from './SceneKeys.js';

/** 한 판. 시스템을 조립해 정해진 순서로 실행만 한다(규칙은 각 시스템이 가진다). */
export class PlayScene implements IScene {
  private readonly factory: EntityFactory;
  private readonly bg: NotebookBackground;
  private readonly hud: Hud;
  private readonly pause: CanvasButton;
  private readonly kit: RenderKit;
  private events = new EventBus<RunEvents>();
  private world!: World;
  private spawner!: SpawnSystem;
  private collision!: CollisionSystem;
  private score!: ScoreSystem;
  private over = false;

  constructor(private readonly ctx: GameContext) {
    const { config, layout, text } = ctx;
    this.factory = new EntityFactory(config, ctx.moves);
    this.bg = new NotebookBackground(config.world, config.theme);
    this.pause = new CanvasButton(layout.hud.pause, text.pauseButton, layout.smallButton);
    this.hud = new Hud(config.theme, text, layout, this.pause);
    this.kit = { r: ctx.renderer, shapes: ctx.shapes, theme: config.theme };
  }

  enter(): void {
    const { config } = this.ctx;
    this.events = new EventBus<RunEvents>();
    this.world = new World(this.factory.createPlayer(), { width: config.world.width, height: config.world.height });
    this.spawner = new SpawnSystem(config.spawn, this.factory, this.world);
    this.collision = new CollisionSystem(this.world, this.events);
    this.score = new ScoreSystem(this.events, config.score);
    this.over = false;
    this.events.on('playerDied', () => {
      this.over = true;
    });
    this.ctx.input.consumeTap();
    this.ctx.input.consumeDragDelta();
  }

  exit(): void {
    this.score.dispose();
    this.events.clear();
  }

  update(dt: number): void {
    const { input } = this.ctx;
    if (this.pause.hit(input.consumeTap())) {
      this.ctx.ui.openTuning();
      return;
    }
    const player = this.world.player;
    player.moveBy(input.consumeDragDelta().x, this.world.bounds);
    player.weapon.update(dt, player, (spec) => this.world.addProjectile(this.factory.createProjectile(spec)));
    this.spawner.update(dt, this.score.time);
    this.bg.update(dt);
    this.world.update(dt);
    this.collision.update();
    this.world.cleanup();
    this.score.update(dt);
    if (this.over) {
      const result: RunResult = { score: this.score.score, time: this.score.time, kills: this.score.kills };
      this.ctx.scenes.change(SceneKeys.result, result);
    }
  }

  render(r: Renderer): void {
    this.bg.render(r);
    this.world.render(this.kit);
    const p = this.world.player;
    this.hud.render(r, { hp: Math.max(0, p.hp), maxHp: this.ctx.config.player.maxHp, time: this.score.time, score: this.score.score });
  }
}
