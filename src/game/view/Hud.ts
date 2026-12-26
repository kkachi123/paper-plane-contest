import type { LayoutDef } from '../../config/layout.js';
import type { TextDef } from '../../config/text.js';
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
  level: number;
  /** 다음 레벨까지 진행도 0~1 */
  xpProgress: number;
  gold: number;
  /** 초속(m). 거리가 멈춘 보스전에는 null */
  speed: number | null;
  /** 기세 0~1 */
  momentum: number;
  /** 방금 맞은 정도, 골드가 들어온 정도(0~1) */
  hurt: number;
  goldPop: number;
  /** 막아선 보스들. 보스전이 아니면 비어 있다 */
  bosses: readonly { name: string; hpRatio: number }[];
  /** 가진 스킬(얻은 순서) */
  skills: readonly SkillSummary[];
}

/** 체력, 날아간 거리와 속도, 레벨과 경험치 막대, 가진 스킬을 화면 위쪽에 그린다. */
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
    const distance = `${s.meters.toLocaleString('ko-KR')}${this.text.meter}`;
    label(r, t, distance, h.distanceX, h.distanceY, type.distance);
    if (s.speed !== null) {
      const x = h.distanceX + r.measure(distance, type.distance) / 2 + h.speed.gap;
      const full = s.momentum > 0.98;
      label(r, t, `${this.text.perSecond} ${s.speed.toFixed(1)}${this.text.meter}`, x, h.distanceY, type.small, { align: 'left', maxWidth: h.speed.right - x, ...(full && { color: t.gold }) });
      const { drop, w, h: thick } = h.momentum;
      this.gauge(r, { x, y: h.distanceY + drop, w: Math.min(w, h.speed.right - x), h: thick }, s.momentum, full ? t.gold : t.white);
    }
    if (s.bosses.length === 0) {
      label(r, t, `${this.text.lv} ${s.level}`, h.levelX, h.levelY, type.label, { align: 'left' });
      this.gauge(r, h.xpBar, s.xpProgress, t.gold);
    }
    s.bosses.forEach((b, i) => {
      const drop = i * h.bossRow.gap;
      label(r, t, b.name, h.levelX, h.levelY + drop, type.label, { align: 'left', maxWidth: h.bossBar.x - h.levelX - 6 });
      this.gauge(r, { ...h.bossBar, y: h.bossBar.y + drop, w: s.bosses.length > 1 ? h.bossRow.w : h.bossBar.w }, b.hpRatio, t.coral);
    });
    goldLabel(r, t, this.layout(), s.gold, h.gold.x, h.gold.y, type.label, 'right', s.goldPop);
    this.skills(r, s.skills);
  }

  /** 가진 스킬의 아이콘과 단계. */
  private skills(r: Renderer, skills: readonly SkillSummary[]): void {
    const { theme: t, text } = this;
    const { right, y, size, gap, levelY, levelSize, alpha } = this.layout().hud.skills;
    r.withAlpha(alpha, () => skills.forEach((s, i) => {
      const top = y + i * (size + gap);
      badge(r, t, s.badge, right - size, top, size, s.fused ? t.gold : t.navy);
      label(r, t, s.fused ? text.fused : `${text.lv}.${s.level}`, right - size / 2, top + levelY, levelSize);
    }));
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
