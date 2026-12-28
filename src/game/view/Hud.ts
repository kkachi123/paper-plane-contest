import type { LayoutDef } from '../../config/layout.js';
import { stageText, timer, type TextDef } from '../../config/text.js';
import type { ThemeDef } from '../../config/types.js';
import type { Rect } from '../../core/math.js';
import type { Renderer } from '../../core/Renderer.js';
import type { SkillSummary } from '../skills/SkillInventory.js';
import { badge } from './badge.js';
import { goldLabel } from './goldLabel.js';
import { label } from './label.js';

export interface HudState {
  hp: number;
  maxHp: number;
  meters: number;
  /** 던진 뒤 지난 비행 시간(초). 코디의 제한 시간도 이 시간으로 잰다 */
  sec: number;
  level: number;
  /** 초속(m)과, 얼마나 빨라졌는지를 나타내는 색(제 속도면 없음). 거리가 멈춘 보스전에는 null */
  speed: { value: number; color?: string } | null;
  /** 다음 레벨까지 진행도 0~1 */
  xpProgress: number;
  gold: number;
  /** 방금 맞은 정도, 골드가 들어온 정도(0~1) */
  hurt: number;
  goldPop: number;
  /** 막아선 보스들. 보스전이 아니면 비어 있다 */
  bosses: readonly { name: string; hpRatio: number }[];
  /** 가진 스킬(얻은 순서) */
  skills: readonly SkillSummary[];
}

/** 체력, 날아간 거리와 초속, 비행 시간, 레벨과 경험치 막대, 가진 스킬을 화면 위쪽에 그린다. */
export class Hud {
  constructor(
    private readonly theme: ThemeDef,
    private readonly text: TextDef,
    private readonly layout: () => LayoutDef,
  ) {}

  render(r: Renderer, s: HudState): void {
    const t = this.theme;
    const { hud: h, type } = this.layout();
    if (s.maxHp <= h.heartsMax) {
      const jolt = Math.sin(s.hurt * 40) * h.heartShake * s.hurt;
      for (let i = 0; i < s.maxHp; i++) this.heart(r, h.heartX + i * h.heartGap + jolt, h.heartY, i < s.hp);
    } else {
      this.heart(r, h.heartX, h.heartY, s.hp > 0);
      label(r, t, `${s.hp}/${s.maxHp}`, h.heartX + h.heartGap * 0.75, h.heartY + 1, type.body, { align: 'left', baseline: 'middle' });
    }
    label(r, t, `${s.meters.toLocaleString('ko-KR')}${this.text.meter}`, h.distanceX, h.distanceY, type.distance);
    if (s.speed) this.speed(r, s.speed.value, s.speed.color);
    if (s.bosses.length === 0) {
      label(r, t, `${this.text.lv} ${s.level}`, h.levelX, h.levelY, type.label, { align: 'left' });
      this.gauge(r, h.xpBar, s.xpProgress, t.gold);
    }
    s.bosses.forEach((b, i) => {
      const drop = i * h.bossRow.gap;
      label(r, t, b.name, h.levelX, h.levelY + drop, type.label, { align: 'left', maxWidth: h.bossBar.x - h.levelX - 6 });
      this.gauge(r, { ...h.bossBar, y: h.bossBar.y + drop, w: s.bosses.length > 1 ? h.bossRow.w : h.bossBar.w }, b.hpRatio, t.coral);
    });
    label(r, t, `${this.text.time} ${timer(s.sec)}`, h.levelX, h.timeY + Math.max(0, s.bosses.length - 1) * h.bossRow.gap, type.label, { align: 'left' });
    goldLabel(r, t, this.layout(), s.gold, h.gold.x, h.gold.y, type.label, 'right', s.goldPop);
    this.skills(r, s.skills);
  }

  private speed(r: Renderer, value: number, color = this.theme.white): void {
    const { theme: t, text } = this;
    const { x, y, size, nameSize, gap } = this.layout().hud.speed;
    const number = `${Math.round(value)}${text.meter}`;
    const nameW = r.measure(text.perSecond, nameSize) + gap;
    const left = x - (nameW + r.measure(number, size)) / 2;
    label(r, t, text.perSecond, left, y, nameSize, { align: 'left', color });
    label(r, t, number, left + nameW, y, size, { align: 'left', color });
  }

  /** 가진 스킬의 아이콘과 단계. 천하제일 기술은 단계 대신 테두리로 다음에 나갈 때를 알린다. */
  private skills(r: Renderer, skills: readonly SkillSummary[]): void {
    const { theme: t, text } = this;
    const { right, y, size, gap, levelY, levelSize, alpha, column } = this.layout().hud.skills;
    r.withAlpha(alpha, () => [false, true].forEach((build) => skills.filter((s) => s.build === build).forEach((s, i) => {
      const top = y + i * (size + gap);
      const x = right - size - (build ? column : 0);
      badge(r, t, s.badge, x, top, size, build && s.charge === undefined ? t.gold : t.navy);
      if (s.charge !== undefined) this.ready(r, { x, y: top, w: size, h: size }, s.charge);
      else label(r, t, build ? stageText(text, s.level) : `${text.lv}.${s.level}`, x + size / 2, top + levelY, levelSize);
    })));
  }

  /** 아이콘 테두리가 위쪽 가운데부터 한 바퀴 차오른다. */
  private ready(r: Renderer, { x, y, w, h }: Rect, charge: number): void {
    const c = r.ctx;
    const { ringWidth, corner } = this.layout().hud.skills;
    const round = w * corner;
    c.save();
    c.beginPath();
    c.moveTo(x + w / 2, y);
    c.arcTo(x + w, y, x + w, y + h, round);
    c.arcTo(x + w, y + h, x, y + h, round);
    c.arcTo(x, y + h, x, y, round);
    c.arcTo(x, y, x + w, y, round);
    c.closePath();
    const around = 4 * w - (8 - 2 * Math.PI) * round;
    c.setLineDash([around * charge, around]);
    c.strokeStyle = this.theme.gold;
    c.lineWidth = ringWidth;
    c.stroke();
    c.restore();
  }

  private gauge(r: Renderer, bar: Rect, ratio: number, color: string): void {
    const t = this.theme;
    r.roundRect(bar.x, bar.y, bar.w, bar.h, bar.h / 2, t.empty, t.navy, 2.5);
    if (ratio > 0) r.roundRect(bar.x, bar.y, Math.max(bar.h, bar.w * ratio), bar.h, bar.h / 2, color, t.navy, 2.5);
  }

  private heart(r: Renderer, x: number, y: number, full: boolean): void {
    const s = this.layout().hud.heartSize;
    const t = this.theme;
    const c = r.ctx;
    c.beginPath();
    c.moveTo(x, y + s * 0.9);
    c.bezierCurveTo(x - s * 1.6, y - s * 0.2, x - s * 0.6, y - s * 1.3, x, y - s * 0.4);
    c.bezierCurveTo(x + s * 0.6, y - s * 1.3, x + s * 1.6, y - s * 0.2, x, y + s * 0.9);
    c.lineJoin = 'round';
    c.strokeStyle = t.navy;
    c.lineWidth = 5;
    c.stroke();
    c.fillStyle = full ? t.coral : t.empty;
    c.fill();
  }
}
