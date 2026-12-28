import { enhance as cfg, shows, type BeatDef, type ShowDef } from '../../config/enhance.js';
import type { UiMoment } from '../../config/feedback.js';
import { look } from '../../config/look.js';
import type { UpgradeDef } from '../../config/types.js';
import type { Vec2 } from '../../core/math.js';
import type { Renderer } from '../../core/Renderer.js';
import { ButtonGroup } from '../../core/ui/ButtonGroup.js';
import { CanvasButton } from '../../core/ui/CanvasButton.js';
import { poses } from '../character/poses.js';
import type { Attempt } from '../economy/UpgradeService.js';
import { confetti } from '../fx/confetti.js';
import { FxSystem } from '../fx/FxSystem.js';
import type { GameContext } from '../GameContext.js';
import { drawBursts } from '../stage/EffectView.js';
import type { Actor } from '../stage/StageFrame.js';
import { effectText, percent } from '../view/upgradeText.js';
import { goldLabel } from '../view/goldLabel.js';
import { label } from '../view/label.js';
import { acts } from './acts.js';

/**
 * 강화 한 번을 보여 주는 화면: 연출 → 숨죽이기 → 결과 → 한 번 더 또는 확인.
 * 결과는 이미 정해져 저장되어 있고, 여기서는 보여 주기만 한다. 누르면 결과로 건너뛴다.
 */
export class EnhanceShow {
  private readonly buttons: ButtonGroup<UiMoment>;
  private result: Attempt | null = null;
  private time = 0;
  private beat = 0;
  /** 결과를 보여 준 뒤 지난 시간. 아직이면 null */
  private after: number | null = null;
  private word: { text: string; left: number; turn: number } | null = null;
  private fx: FxSystem;

  constructor(
    private readonly ctx: GameContext,
    /** 지금 타는 비행기 모형 */
    private readonly plane: () => string,
    /** 한 번 더 누른 순간. 새 결과를 돌려주면 이어서 보여 준다 */
    private readonly again: (def: UpgradeDef) => Attempt | null,
  ) {
    const { layout, text } = ctx;
    this.fx = this.newFx();
    this.buttons = new ButtonGroup(ctx.cues)
      .add(new CanvasButton(() => layout().enhance.again, () => this.againLabel(), () => (this.canAgain ? layout().goldButton : layout().mutedButton)), 'step', () => {
        const next = this.result && this.again(this.result.def);
        if (!next) return 'deny';
        this.open(next);
      })
      .add(new CanvasButton(() => layout().enhance.done, text.enhance.done, layout().secondaryButton), 'tap', () => {
        this.result = null;
      });
  }

  get isOpen(): boolean {
    return this.result !== null;
  }

  open(result: Attempt): void {
    this.result = result;
    this.time = 0;
    this.beat = 0;
    this.after = null;
    this.word = null;
    this.fx = this.newFx();
  }

  update(dt: number, tap: Vec2 | null, pressing: Vec2 | null): void {
    if (!this.result) return;
    this.fx.update(dt);
    if (this.word && (this.word.left -= dt) <= 0) this.word = null;
    if (this.after !== null) {
      this.after += dt;
      if (this.after >= cfg.buttonsSec) this.buttons.update(tap, pressing);
      return;
    }
    const { sec, holdSec, beats } = this.show;
    this.time += dt;
    for (; this.beat < beats.length && this.time >= beats[this.beat].at; this.beat++) this.strike(beats[this.beat]);
    if (tap || this.time >= sec + holdSec) this.reveal(this.result);
  }

  actor(): Actor | null {
    if (!this.result) return null;
    const { hero } = this.ctx.layout().enhance;
    if (this.after === null) return { ...hero, pose: poses[this.show.pose](this.time) };
    return { ...hero, pose: this.result.success ? poses.victory(this.after) : poses.topple(this.after) };
  }

  render(r: Renderer): void {
    if (!this.result) return;
    const { config, layout } = this.ctx;
    const { enhance: L, type, centerX: cx } = layout();
    const { ctx: g } = r;
    const { sec } = this.show;
    const holding = this.after === null && this.time > sec;
    const shake = this.fx.screen.shake * look.shakePx;
    const tremble = holding ? cfg.tremble : 0;
    g.save();
    g.translate(cx + Math.sin(this.time * 71) * shake + Math.sin(this.time * 90) * tremble, L.planeY + Math.cos(this.time * 83) * shake);
    acts[this.result.step.show](g, { t: Math.min(this.time, sec), after: this.after ?? 0, success: this.after === null ? null : this.result.success, plane: this.plane() });
    g.restore();
    drawBursts(g, this.fx.list);
    if (this.fx.screen.white > 0) r.withAlpha(this.fx.screen.white, () => r.roundRect(0, 0, r.width, r.height, 0, config.theme.white));
    label(r, config.theme, this.result.def.name, cx, L.nameY, type.emphasis);
    if (this.word) this.shout(r, this.word);
    if (this.after !== null) this.outcome(r, this.result, this.after);
  }

  private get show(): ShowDef {
    if (!this.result) throw new Error('강화 연출이 열려 있지 않음');
    return shows[this.result.step.show];
  }

  private get canAgain(): boolean {
    return this.result !== null && this.ctx.upgrades.canBuy(this.result.def);
  }

  private againLabel(): string {
    const { text, upgrades } = this.ctx;
    const step = this.result && upgrades.next(this.result.def);
    return step ? text.enhance.again.replace('{cost}', step.cost.toLocaleString('ko-KR')) : text.upgrade.max;
  }

  private newFx(): FxSystem {
    return new FxSystem(this.ctx.config.fx, this.ctx.layout().upgrade.gold);
  }

  private strike({ cue, sparks, shake, word }: BeatDef): void {
    this.ctx.cues.play(cue);
    this.fx.hitScreen('shake', shake);
    const { x, y } = this.center;
    const { speed, size, sec } = cfg.spark;
    for (let i = 0; i < sparks; i++) this.fx.burst(speed * (0.5 + Math.random()), { kind: 'streak', x, y, size, color: i % 2 ? this.ctx.config.fx.coin : this.ctx.config.fx.spark, sec: sec * (0.6 + Math.random() * 0.8) });
    if (word) this.word = { text: word, left: cfg.wordSec, turn: this.beat % 2 ? 0.12 : -0.12 };
  }

  private reveal({ success, step }: Attempt): void {
    const { cues, config } = this.ctx;
    const show = this.show;
    this.after = 0;
    this.time = Math.max(this.time, show.sec);
    this.word = null;
    const { x, y } = this.center;
    const { fx } = config;
    if (!success) {
      cues.play('enhanceFail');
      for (let i = 0; i < 10; i++) this.fx.burst(40 + Math.random() * 60, { kind: 'puff', x, y: y + 20, size: 16 + Math.random() * 14, color: fx.paper, sec: 0.5 + Math.random() * 0.4 });
      return;
    }
    cues.play(step.show === 'fusion' ? 'enhanceGrand' : 'enhanceOk');
    this.fx.hitScreen('white', 0.8);
    for (let i = 0; i < 3; i++) this.fx.later(i * 0.1, () => this.fx.add({ kind: 'ring', x, y, size: 120 + i * 60, color: fx.paper, sec: 0.5 }));
    for (let i = 0; i < show.stars; i++) this.fx.burst(140 + Math.random() * 260, { kind: 'star', x, y, size: 8 + Math.random() * 7, color: fx.coin, sec: 0.7 + Math.random() * 0.6 });
    if (show.confetti) confetti(this.fx, fx, config.world.width);
  }

  private get center(): Vec2 {
    const { enhance, centerX } = this.ctx.layout();
    return { x: centerX, y: enhance.planeY };
  }

  private shout(r: Renderer, { text, left, turn }: { text: string; left: number; turn: number }): void {
    const { enhance: L } = this.ctx.layout();
    const { ctx: g } = r;
    const age = Math.max(0, 1 - left / cfg.wordSec);
    const scale = 1 + Math.max(0, 0.6 - age * 4);
    g.save();
    g.translate(this.center.x, L.wordY);
    g.rotate(turn);
    g.scale(scale, scale);
    r.withAlpha(Math.min(1, left * 6), () => label(r, this.ctx.config.theme, text, 0, 0, L.wordSize, { color: this.ctx.config.theme.gold, maxWidth: r.width - 40 }));
    g.restore();
  }

  private outcome(r: Renderer, { def, success, level }: Attempt, after: number): void {
    const { config, text, layout, upgrades, wallet } = this.ctx;
    const t = config.theme;
    const all = layout();
    const { enhance: L, type, centerX: cx } = all;
    const pop = 1 + Math.max(0, 0.5 - after * 4);
    label(r, t, success ? text.enhance.success : `${this.show.failWord} ${text.enhance.fail}`, cx, L.resultY, type.heading * pop, { color: success ? t.gold : t.white, maxWidth: r.width - 24 });
    const odds = upgrades.odds(def);
    const stage = (n: number): string => text.enhance.stage.replace('{n}', String(n));
    if (success) {
      label(r, t, `${stage(level)} → ${stage(level + 1)}`, cx, L.lineY, type.emphasis);
      label(r, t, effectText(def, level + 1), cx, L.lineY + L.lineGap, type.body, { color: t.gold });
    } else if (odds) {
      label(r, t, text.enhance.kept.replace('{stage}', stage(level)), cx, L.lineY, type.body);
      label(r, t, text.enhance.nextOdds.replace('{v}', percent(odds.base + odds.bonus)), cx, L.lineY + L.lineGap, type.body, { color: t.gold });
    }
    goldLabel(r, t, all, wallet.gold, cx, L.goldY, type.body);
    r.withAlpha(after >= cfg.buttonsSec ? 1 : 0.5, () => this.buttons.render(r));
  }
}
