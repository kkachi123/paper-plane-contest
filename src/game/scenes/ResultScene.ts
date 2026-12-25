import type { IScene } from '../../core/IScene.js';
import type { Renderer } from '../../core/Renderer.js';
import { CanvasButton } from '../../core/ui/CanvasButton.js';
import { BestRecord } from '../BestRecord.js';
import { poses } from '../character/poses.js';
import type { GameContext } from '../GameContext.js';
import { Scenery } from '../scenery/Scenery.js';
import { emptyFrame } from '../stage/StageFrame.js';
import { label } from '../view/label.js';
import { SceneKeys, type RunResult } from './SceneKeys.js';

/** 해냈다는 얼굴로 V를 하며 날아간 거리를 보여 준다. */
export class ResultScene implements IScene {
  private readonly scenery = new Scenery();
  private readonly retry: CanvasButton;
  private readonly toTitle: CanvasButton;
  private readonly upgrade: CanvasButton;
  private readonly best: BestRecord;
  private result!: RunResult;
  private isNewBest = false;
  private time = 0;

  constructor(private readonly ctx: GameContext) {
    const { layout, text } = ctx;
    this.retry = new CanvasButton(() => layout().result.retry, text.retry, layout().primaryButton);
    this.toTitle = new CanvasButton(() => layout().result.toTitle, text.toTitle, layout().secondaryButton);
    this.upgrade = new CanvasButton(() => layout().result.upgrade, () => (ctx.upgrades.anyAffordable ? text.upgrade.buttonReady : text.upgrade.button), () => (ctx.upgrades.anyAffordable ? layout().goldButton : layout().secondaryButton));
    this.best = new BestRecord(ctx.storage);
  }

  enter(data?: unknown): void {
    const res = (this.result = data as RunResult);
    this.isNewBest = this.best.submit(res.meters);
    this.ctx.wallet.add(res.gold);
    const { meters, level, kills, gold, bosses, cause, offered, picked } = res;
    this.ctx.playLog.runEnded({ sec: Math.round(res.time), meters, level, kills, gold, bosses, cause, offered, picked, tuned: this.ctx.ui.isTuned() });
    this.ctx.audio.play('finish');
    this.time = 0;
    this.ctx.input.consumeTap();
  }

  exit(): void {}

  update(dt: number): void {
    this.time += dt;
    const tap = this.ctx.input.consumeTap();
    this.ctx.input.consumeDragDelta();
    if (this.retry.hit(tap)) this.ctx.scenes.change(SceneKeys.play);
    else if (this.upgrade.hit(tap)) this.ctx.scenes.change(SceneKeys.upgrade);
    else if (this.toTitle.hit(tap)) this.ctx.scenes.change(SceneKeys.title);
  }

  render(r: Renderer): void {
    const { text } = this.ctx;
    const t = this.ctx.config.theme;
    const { result: L, type, centerX: cx } = this.ctx.layout();
    const res = this.result;
    this.ctx.stage.render({ ...emptyFrame(this.scenery), time: this.time, distance: res.distance, dim: t.resultDim, actor: { ...L.hero, pose: poses.victory(this.time) } });

    const meters = (m: number): string => `${m.toLocaleString('ko-KR')}${text.meter}`;
    label(r, t, text.finished, cx, L.headingY, type.heading, { color: t.gold });
    label(r, t, meters(res.meters), cx, L.distanceY, type.hero);
    label(r, t, this.isNewBest ? text.newBest : `${text.best} ${meters(this.best.value)}`, cx, L.bestY, this.isNewBest ? type.emphasis : type.body, { color: this.isNewBest ? t.coral : t.white, ...(this.isNewBest ? { outline: { color: t.white, width: 6 } } : {}) });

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
    this.retry.render(r);
    this.toTitle.render(r);
    this.upgrade.render(r);
  }
}
