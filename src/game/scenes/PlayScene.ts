import { flight } from '../../config/flight.js';
import type { UiMoment } from '../../config/feedback.js';
import type { IScene } from '../../core/IScene.js';
import type { Renderer } from '../../core/Renderer.js';
import { ButtonGroup } from '../../core/ui/ButtonGroup.js';
import { CanvasButton } from '../../core/ui/CanvasButton.js';
import { Crowd } from '../crowd/Crowd.js';
import { PlaneMotion } from '../flight/PlaneMotion.js';
import type { GameContext } from '../GameContext.js';
import type { RunResult } from '../records/RunSettlement.js';
import { Run } from '../Run.js';
import { calmScreen, type Actor, type PlaneLook } from '../stage/StageFrame.js';
import { Banner } from '../view/Banner.js';
import { CheerView } from '../view/CheerView.js';
import { GuideView } from '../view/GuideView.js';
import { Hud } from '../view/Hud.js';
import { LevelUpOverlay } from '../view/LevelUpOverlay.js';
import { CountdownWindow } from '../windows/CountdownWindow.js';
import { PauseWindow } from '../windows/PauseWindow.js';
import { pauseIcon } from '../view/icons.js';
import { SceneKeys } from './SceneKeys.js';

type Phase = 'launch' | 'fly' | 'crash';

/** 한 판의 흐름: 던지기 → 비행(레벨업 때 멈춤) → 추락 → 결과. 규칙은 Run이, 모습은 각 view가 맡는다. */
export class PlayScene implements IScene {
  private readonly hud: Hud;
  private readonly overlay: LevelUpOverlay;
  private readonly cheerView: CheerView;
  private readonly banner: Banner;
  private readonly guide: GuideView;
  private readonly crowd: Crowd;
  private readonly buttons: ButtonGroup<UiMoment>;
  private readonly pauseWindow: PauseWindow;
  private readonly countdown: CountdownWindow;
  private motion!: PlaneMotion;
  private run!: Run;
  private phase: Phase = 'launch';
  /** 지금 단계에 들어선 뒤 지난 시간 */
  private phaseTime = 0;
  private time = 0;
  private threw = false;
  /** 던지기를 시작한 때 */
  private startedAt = 0;

  constructor(private readonly ctx: GameContext) {
    const { config, layout, text } = ctx;
    this.buttons = new ButtonGroup(ctx.cues).add(new CanvasButton(() => layout().hud.pause, { icon: pauseIcon }, layout().secondaryButton), 'open', () => this.pause());
    this.pauseWindow = new PauseWindow(ctx, { resume: () => this.resume(), retry: () => this.leave(SceneKeys.play), quit: () => this.leave(SceneKeys.result) });
    this.countdown = new CountdownWindow(ctx, () => ctx.music.duck(false));
    this.hud = new Hud(config.theme, text, layout);
    this.overlay = new LevelUpOverlay(config.theme, text, layout, config.level, () => ctx.cues.play('pick'));
    this.cheerView = new CheerView(config.theme, layout);
    this.banner = new Banner(config.theme, layout);
    this.guide = new GuideView(config.theme, text, layout);
    this.crowd = new Crowd(config.intro, () => ctx.closet.plane.model);
  }

  enter(): void {
    const { config, text } = this.ctx;
    this.run = new Run(this.ctx, this.ctx.renderer.height);
    this.motion = new PlaneMotion(config.intro);
    const { events } = this.run;
    events.on('shotFired', () => this.motion.kick());
    events.on('planeEvolved', () => this.motion.evolve());
    events.on('biomeEntered', ({ name, home }) => this.banner.show(home ? text.lap : text.arrived, name));
    this.guide.start();
    this.threw = false;
    this.overlay.close();
    this.go('launch');
    this.startedAt = this.time;
    this.ctx.input.consumeTap();
    this.ctx.input.consumeDragDelta();
  }

  exit(): void {
    this.run.dispose();
  }

  update(dt: number): void {
    const { input, renderer } = this.ctx;
    const tap = input.consumeTap();
    const drag = input.consumeDragDelta();
    this.run.resize(renderer.height);
    this.time += dt;

    if (this.overlay.isOpen) {
      const chosen = this.overlay.update(dt, tap);
      if (chosen) {
        this.run.skills.learn(chosen.def);
        this.openLevelUpIfPending();
        if (!this.overlay.isOpen) this.run.cruise.dash();
      }
      return;
    }
    if (this.phase === 'fly' && this.buttons.update(tap, input.pressing)) return;
    this.phaseTime += dt;
    this.banner.update(dt);
    this.guide.update(dt);
    if (this.phase === 'launch') this.updateLaunch(dt);
    else if (this.phase === 'fly') {
      const moved = this.run.update(dt, drag);
      this.motion.lean(moved, dt);
      this.guide.moved(moved);
      if (this.run.isOver) this.go('crash');
      else this.openLevelUpIfPending();
    } else this.updateCrash(dt);
  }

  /** 다른 앱으로 가면 하던 판을 멈춰 둔다. 카드를 고르는 중이면 이미 멈춰 있다. */
  onHide(): void {
    if (this.phase !== 'crash' && !this.overlay.isOpen && !this.ctx.windows.has(this.pauseWindow)) this.pause();
  }

  private pause(): void {
    const { windows, music } = this.ctx;
    music.duck(true);
    windows.clear();
    windows.open(this.pauseWindow);
  }

  private resume(): void {
    const { windows } = this.ctx;
    windows.clear();
    windows.open(this.countdown);
  }

  /** 판을 여기서 끝내고 다른 화면으로 간다. */
  private leave(to: string): void {
    const { windows, music, scenes, settlement } = this.ctx;
    windows.clear();
    music.duck(false);
    scenes.change(to, settlement.settle(this.result()));
  }

  private go(phase: Phase): void {
    this.phase = phase;
    this.phaseTime = 0;
  }

  private updateLaunch(dt: number): void {
    const u = this.motion.launchProgress(this.phaseTime);
    if (u >= 0 && !this.threw) {
      this.threw = true;
      this.run.feedback.play('launch');
    }
    // 던진 직후에는 힘차게 나아가다 제 속도로 잦아든다
    if (u > 0) this.run.log.advance(dt, 1 + (flight.launch.boost - 1) * (1 - Math.min(1, u)));
    if (u >= 1) {
      this.go('fly');
      this.run.cheer.say('start');
    }
  }

  private updateCrash(dt: number): void {
    const { crashSec } = this.ctx.config.intro;
    this.run.crash(dt, Math.max(0, 1 - this.phaseTime / crashSec));
    if (this.phaseTime >= crashSec) this.leave(SceneKeys.result);
  }

  private result(): RunResult {
    const { log, skills, gold, boss } = this.run;
    return {
      meters: log.meters, distance: log.distance, kills: log.kills, gold: gold.total, bosses: boss.defeated, skills: skills.summary(),
    };
  }

  /** 고를 레벨업이 남았으면 카드를 띄운다. 더 배울 스킬이 없으면 그냥 넘긴다. */
  private openLevelUpIfPending(): void {
    while (this.run.level.takePending()) {
      const offers = this.run.skills.offers(this.ctx.config.level.offerCount);
      if (offers.length > 0) {
        this.overlay.open(offers, this.run.level.level === 1 ? this.ctx.text.headStart : this.ctx.text.levelUp);
        this.ctx.cues.play('cards');
        return;
      }
    }
  }

  private planeLook(): PlaneLook | null {
    const look = this.posedPlane(this.ctx.closet.plane.model);
    return look && { ...look, parts: this.run.evolution.parts };
  }

  private posedPlane(model: string): PlaneLook | null {
    const p = this.run.world.player;
    if (this.phase === 'crash') return this.motion.crash(this.phaseTime, p, model);
    if (this.phase === 'fly') {
      const blink = p.health.invincibleLeft > 0 && Math.floor(this.time / this.ctx.config.hit.playerBlinkSec) % 2 === 0;
      return this.motion.fly(p, model, blink && !this.overlay.isOpen ? this.ctx.config.hit.playerBlinkAlpha : 1);
    }
    return this.motion.launchProgress(this.phaseTime) < 0 ? null : this.motion.launch(this.phaseTime, this.crowd.hand(this.ctx.layout().title.hero), p, model);
  }

  private actor(): Actor | null {
    if (this.overlay.isOpen) return this.overlay.actor();
    if (this.phase === 'launch') return null;
    return this.cheerView.actor(this.run.cheer.state);
  }

  /** 출발점(또는 한 바퀴 돌아온 자리)에 서 있는 아이들. */
  private bystanders(): Actor[] {
    const { hero, crowd } = this.ctx.layout().title;
    const { distance } = this.run.log;
    const { lap } = this.run.scenery;
    const laps = Math.round(distance / lap);
    const scrolled = distance - laps * lap;
    const h = this.ctx.renderer.height;
    return laps === 0 ? this.crowd.left(this.time - this.startedAt, scrolled, h, hero, crowd) : this.crowd.greeting(this.time, scrolled, h, hero, crowd);
  }

  render(r: Renderer): void {
    const { run } = this;
    const { hero, crowd } = this.ctx.layout().title;
    const p = run.world.player;
    this.ctx.stage.render({
      time: this.time,
      distance: run.log.distance,
      scenery: run.scenery,
      crowd: this.bystanders(),
      flock: this.crowd.flock(this.time - this.startedAt, hero, crowd),
      plane: this.planeLook(),
      enemies: run.world.enemies,
      projectiles: run.world.projectiles,
      orbs: this.phase === 'fly' ? run.skills.orbs() : [],
      fx: run.fx.list,
      screen: this.overlay.isOpen ? calmScreen : run.fx.screen,
      wind: run.wind,
      swarm: this.overlay.isOpen ? this.overlay.swarm : 0,
      dim: this.overlay.isOpen ? this.ctx.config.theme.dim : 0,
      actor: this.actor(),
    });
    if (this.overlay.isOpen) {
      this.overlay.render(r);
      return;
    }
    this.guide.render(r);
    if (this.phase === 'launch') return;
    const boss = run.boss.current;
    this.hud.render(r, { hp: Math.max(0, p.hp), maxHp: p.maxHp, meters: run.log.meters, level: run.level.level, xpProgress: run.level.progress, gold: run.gold.total, boss: boss && { name: boss.def.name, hpRatio: boss.hpRatio }, speed: this.phase === 'fly' ? run.speed : null, hurt: run.fx.screen.edge, goldPop: run.fx.screen.goldPop });
    if (this.phase === 'fly') this.buttons.render(r);
    this.banner.render(r);
    this.cheerView.render(r, run.cheer.state);
  }
}
