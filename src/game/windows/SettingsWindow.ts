import type { UiMoment } from '../../config/feedback.js';
import type { Rect, Vec2 } from '../../core/math.js';
import type { Renderer } from '../../core/Renderer.js';
import type { SettingDef } from '../../core/settings/SettingsStore.js';
import { CanvasButton } from '../../core/ui/CanvasButton.js';
import type { IButton } from '../../core/ui/ButtonGroup.js';
import type { GameContext } from '../GameContext.js';
import type { RankClub } from '../rank/RankClub.js';
import { GameWindow } from './GameWindow.js';

/** 환경설정 창. 줄은 config/settings.ts를 그대로 따른다. */
export class SettingsWindow extends GameWindow {
  /** 랭킹에서 지우기: 한 번 누르면 armed, 다시 누르면 지운다 */
  private leaving: 'idle' | 'armed' | 'busy' | 'failed' = 'idle';

  constructor(ctx: GameContext) {
    super(ctx, ctx.text.settings.title);
    const { layout, text, settings } = ctx;
    const stepper = () => ({ ...layout().secondaryButton, fontSize: layout().settings.stepper.fontSize });
    settings.defs.forEach((def, i) => {
      if (def.steps.length === 2) {
        this.buttons.add({ hit: (p) => this.hitSwitch(p, i), render: (r) => this.switch(r, def, i) } satisfies IButton, 'switchOn', () => this.flip(def));
        return;
      }
      this.buttons.add(new CanvasButton(() => this.stepRect(i, -1), text.settings.less, stepper), 'step', () => this.shift(def, -1));
      this.buttons.add(new CanvasButton(() => this.stepRect(i, 1), text.settings.more, stepper), 'step', () => this.shift(def, 1));
    });
    if (ctx.rank) this.addLeave(ctx.rank);
    this.buttons.add(new CanvasButton(() => this.closeRect(), text.close, layout().secondaryButton), 'close', () => ctx.windows.close());
  }

  override onOpen(): void {
    super.onOpen();
    if (this.leaving !== 'busy') this.leaving = 'idle';
  }

  /** 랭킹에서 내 기록 지우기. 참가했을 때만 보이고, 실수로 눌러도 괜찮게 두 번 눌러야 한다. */
  private addLeave(club: RankClub): void {
    const { layout, text } = this.ctx;
    const faces = { idle: text.settings.leaveRank, armed: text.rank.leaveAgain, busy: text.rank.leaving, failed: text.rank.leaveFailed };
    const button = new CanvasButton(
      () => this.leaveRect(),
      () => faces[this.leaving],
      () => ({ ...(this.leaving === 'armed' ? layout().goldButton : layout().secondaryButton), fontSize: layout().settings.leaveRank.button.fontSize }),
    );
    this.buttons.add({ hit: (p) => club.name !== '' && button.hit(p), render: (r, pressed) => club.name !== '' && button.render(r, pressed) }, 'tap', () => {
      if (this.leaving === 'busy') return 'limit';
      if (this.leaving !== 'armed') {
        this.leaving = 'armed';
        return 'warn';
      }
      this.leaving = 'busy';
      club.leave().then(
        () => (this.leaving = 'idle'),
        () => (this.leaving = 'failed'),
      );
    });
  }

  private get leaveHeight(): number {
    return this.ctx.rank?.name ? this.ctx.layout().settings.leaveRank.h : 0;
  }

  private leaveRect(): Rect {
    const { footer, leaveRank: { h, button } } = this.ctx.layout().settings;
    const p = this.panel();
    return { x: p.x + (p.w - button.w) / 2, y: p.y + p.h - footer - h + 4, w: button.w, h: button.h };
  }

  protected panel(): Rect {
    const L = this.ctx.layout().settings;
    const h = L.row.y + this.ctx.settings.defs.length * L.row.h + this.leaveHeight + L.footer;
    return { x: L.panel.x, y: L.panel.y - h / 2, w: L.panel.w, h };
  }

  protected override content(r: Renderer, p: Rect): void {
    const { config, layout, settings, text } = this.ctx;
    const t = config.theme;
    const { settings: L, type } = layout();
    settings.defs.forEach((def, i) => {
      r.text(def.label, p.x + L.row.padX, this.rowY(i), { size: type.body, color: t.navy, baseline: 'middle' });
      if (def.steps.length > 2) this.bars(r, def, i);
    });
    r.text(text.version, p.x + p.w / 2, p.y + p.h - L.versionGap, { size: type.small, color: t.muted, align: 'center' });
  }

  private shift(def: SettingDef, by: number): UiMoment {
    const { settings } = this.ctx;
    const before = settings.step(def);
    settings.shift(def, by);
    return settings.step(def) === before ? 'limit' : 'step';
  }

  private flip(def: SettingDef): UiMoment {
    const { settings } = this.ctx;
    const on = settings.step(def) > 0;
    settings.shift(def, on ? -1 : 1);
    return on ? 'switchOff' : 'switchOn';
  }

  /** i번째 줄의 가운데 높이. */
  private rowY(i: number): number {
    const { row } = this.ctx.layout().settings;
    return this.panel().y + row.y + (i + 0.5) * row.h;
  }

  private get right(): number {
    const { panel, row } = this.ctx.layout().settings;
    return panel.x + panel.w - row.padX;
  }

  /** 막대 묶음의 너비. 줄마다 칸 수가 달라도 버튼 자리는 같게 가장 긴 줄에 맞춘다. */
  private get barsWidth(): number {
    const { bar } = this.ctx.layout().settings.stepper;
    const most = Math.max(...this.ctx.settings.defs.map((d) => this.barCount(d)));
    return most * (bar.w + bar.gap) - bar.gap;
  }

  /** 첫 칸이 '끔'이면 막대로 세지 않는다. */
  private barCount(def: SettingDef): number {
    return def.steps[0] === 0 ? def.steps.length - 1 : def.steps.length;
  }

  private stepRect(i: number, side: -1 | 1): Rect {
    const { button: s, gap } = this.ctx.layout().settings.stepper;
    const x = side > 0 ? this.right - s : this.right - s * 2 - gap * 2 - this.barsWidth;
    return { x, y: this.rowY(i) - s / 2 - 2, w: s, h: s };
  }

  private bars(r: Renderer, def: SettingDef, i: number): void {
    const { theme: t } = this.ctx.config;
    const { button, bar, gap } = this.ctx.layout().settings.stepper;
    const count = this.barCount(def);
    const filled = this.ctx.settings.step(def) + count - def.steps.length + 1;
    const mid = this.right - button - gap - this.barsWidth / 2;
    const left = mid - (count * (bar.w + bar.gap) - bar.gap) / 2;
    if (filled === 0) {
      r.text(this.ctx.text.settings.off, mid, this.rowY(i) + 1, { size: this.ctx.layout().type.body, color: t.muted, align: 'center', baseline: 'middle' });
      return;
    }
    for (let k = 0; k < count; k++) r.roundRect(left + k * (bar.w + bar.gap), this.rowY(i) - bar.h / 2, bar.w, bar.h, 3, k < filled ? t.coral : t.empty, t.navy, 2);
  }

  private hitSwitch(p: Vec2 | null, i: number): boolean {
    const { row, panel } = this.ctx.layout().settings;
    return p !== null && p.x >= panel.x && p.x <= panel.x + panel.w && Math.abs(p.y - this.rowY(i)) <= row.h / 2;
  }

  private switch(r: Renderer, def: SettingDef, i: number): void {
    const { theme: t } = this.ctx.config;
    const { type, settings: L } = this.ctx.layout();
    const { w, h, knob } = L.switch;
    const on = this.ctx.settings.step(def) > 0;
    const x = this.right - w;
    const y = this.rowY(i);
    r.roundRect(x, y - h / 2, w, h, h / 2, on ? t.coral : t.empty, t.navy, 3);
    r.circle(on ? x + w - h / 2 : x + h / 2, y, knob, t.white, t.navy, 2.5);
    r.text(on ? this.ctx.text.settings.on : this.ctx.text.settings.off, on ? x + (w - h) / 2 + 4 : x + h + (w - h) / 2 - 4, y + 1, { size: type.small, color: on ? t.white : t.navy, align: 'center', baseline: 'middle' });
  }

  private closeRect(): Rect {
    const { close, footer } = this.ctx.layout().settings;
    const p = this.panel();
    return { x: p.x + (p.w - close.w) / 2, y: p.y + p.h - footer + 6, w: close.w, h: close.h };
  }
}
