import { crowd } from '../../config/crowd.js';
import type { UiMoment } from '../../config/feedback.js';
import type { IScene } from '../../core/IScene.js';
import type { Renderer } from '../../core/Renderer.js';
import { ButtonGroup } from '../../core/ui/ButtonGroup.js';
import { CanvasButton } from '../../core/ui/CanvasButton.js';
import { poses } from '../character/poses.js';
import { Reactions } from '../crowd/Reactions.js';
import type { GameContext } from '../GameContext.js';
import type { SettledRun } from '../records/RunSettlement.js';
import { Scenery } from '../scenery/Scenery.js';
import { emptyFrame } from '../stage/StageFrame.js';
import { SpeechBubble } from '../view/SpeechBubble.js';
import { label } from '../view/label.js';
import { SceneKeys } from './SceneKeys.js';

/** 이 화면에는 주인공 한 명뿐이다 */
const HERO = 0;

/** 해냈다는 얼굴로 V를 하며 날아간 거리를 보여 준다. */
export class ResultScene implements IScene {
  private readonly scenery = new Scenery();
  private readonly buttons: ButtonGroup<UiMoment>;
  private readonly reactions = new Reactions();
  private readonly bubble: SpeechBubble;
  private result!: SettledRun;
  private time = 0;

  constructor(private readonly ctx: GameContext) {
    const { layout, text, scenes, upgrades } = ctx;
    this.bubble = new SpeechBubble(ctx.config.theme, layout);
    this.buttons = new ButtonGroup(ctx.cues)
      .add(new CanvasButton(() => layout().result.retry, text.retry, layout().primaryButton), 'start', () => scenes.change(SceneKeys.play))
      .add(new CanvasButton(() => layout().result.upgrade, () => (upgrades.anyAffordable ? text.upgrade.buttonReady : text.upgrade.button), () => (upgrades.anyAffordable ? layout().goldButton : layout().secondaryButton)), 'tap', () => scenes.change(SceneKeys.upgrade))
      .add(new CanvasButton(() => layout().result.toTitle, text.toTitle, layout().secondaryButton), 'tap', () => scenes.change(SceneKeys.title));
  }

  enter(data?: unknown): void {
    this.result = data as SettledRun;
    this.ctx.music.play(null);
    this.ctx.cues.play(this.result.isNewBest ? 'record' : 'finish');
    this.time = 0;
    this.ctx.input.consumeTap();
  }

  exit(): void {
    this.reactions.clear();
  }

  update(dt: number): void {
    this.time += dt;
    const { input } = this.ctx;
    input.consumeDragDelta();
    this.reactions.update(dt);
    const tap = input.consumeTap();
    if (this.buttons.update(tap, input.pressing) || !tap) return;
    const { hero } = this.ctx.layout().result;
    if (Math.abs(tap.x - hero.x) < hero.size * crowd.touchX && tap.y < hero.y && tap.y > hero.y - hero.size * crowd.touchUp) this.ctx.cues.play(this.reactions.poke(HERO, 'winner').cue);
  }

  render(r: Renderer): void {
    const { text } = this.ctx;
    const t = this.ctx.config.theme;
    const { result: L, type, centerX: cx } = this.ctx.layout();
    const res = this.result;
    this.ctx.stage.render({ ...emptyFrame(this.scenery), time: this.time, distance: res.distance, dim: t.resultDim, actor: { ...L.hero, pose: this.reactions.pose(HERO, poses.victory(this.time)) } });

    const meters = (m: number): string => `${m.toLocaleString('ko-KR')}${text.meter}`;
    label(r, t, text.finished, cx, L.headingY, type.heading, { color: t.gold });
    label(r, t, meters(res.meters), cx, L.distanceY, type.hero);
    label(r, t, res.isNewBest ? text.newBest : `${text.best} ${meters(this.ctx.best.value)}`, cx, L.bestY, res.isNewBest ? type.emphasis : type.body, { color: res.isNewBest ? t.coral : t.white, ...(res.isNewBest ? { outline: { color: t.white, width: 6 } } : {}) });

    const p = L.panel;
    const lines = Math.max(1, Math.ceil(res.skills.length / L.skillsPerLine));
    r.roundRect(p.x, p.y, p.w, L.skillsY + lines * L.skillLineGap - 8, 16, t.white, t.navy, 3);
    const row = (str: string, y: number, size: number, color: string): void => r.text(str, cx, p.y + y, { size, color, align: 'center', maxWidth: p.w - 24 });
    row(`${text.survived} ${Math.floor(res.time)}${text.seconds} · ${text.kills} ${res.kills} · ${text.level} ${res.level} · ${text.gold} +${res.gold}`, L.statsY, type.body, t.navy);
    row(res.plane, L.planeY, type.label, t.coral);
    const names = res.skills.map((s) => `${s.name} ${s.level}`);
    if (names.length === 0) row(text.noSkills, L.skillsY, type.small, t.muted);
    for (let i = 0; i * L.skillsPerLine < names.length; i++) {
      row(names.slice(i * L.skillsPerLine, (i + 1) * L.skillsPerLine).join(' · '), L.skillsY + i * L.skillLineGap, type.small, t.muted);
    }
    this.buttons.render(r);
    const said = this.reactions.of(HERO);
    if (said) this.bubble.above(r, said.line, L.hero.x, L.hero.y - L.hero.size * L.speechUp);
  }
}
