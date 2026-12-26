import type { LayoutDef } from '../../config/layout.js';
import type { TextDef } from '../../config/text.js';
import type { LevelDef, SkillType, ThemeDef } from '../../config/types.js';
import { clamp, pointInRect, type Rect, type Vec2 } from '../../core/math.js';
import type { Renderer } from '../../core/Renderer.js';
import { poses } from '../character/poses.js';
import type { SkillOffer } from '../skills/SkillInventory.js';
import type { Actor } from '../stage/StageFrame.js';
import { HeadMark } from './HeadMark.js';
import { badge } from './badge.js';
import { label } from './label.js';

/**
 * 레벨업 때 스킬 카드를 보여 주고 탭으로 하나를 고르게 한다. 고르는 동안 캐릭터는 턱을 괴고 고민하고,
 * 고르면 느낌표를 띄운 뒤 닫힌다. 그동안 게임은 멈춘다.
 */
export class LevelUpOverlay {
  private offers: SkillOffer[] = [];
  private chosen: SkillOffer | null = null;
  private title = '';
  /** 카드 위에 덧붙이는 안내 */
  private tip = '';
  private clock = 0;
  private readonly mark: HeadMark;

  constructor(
    private readonly theme: ThemeDef,
    private readonly text: TextDef,
    private readonly layout: () => LayoutDef,
    private readonly def: LevelDef,
    /** 카드를 누른 순간 */
    private readonly onPick: () => void,
  ) {
    this.mark = new HeadMark(theme, layout);
  }

  get isOpen(): boolean {
    return this.offers.length > 0;
  }

  open(offers: SkillOffer[], title = '', tip = ''): void {
    this.tip = tip;
    this.title = title;
    this.offers = offers;
    this.chosen = null;
    this.clock = 0;
  }

  close(): void {
    this.open([]);
  }

  /** 고른 카드를 돌려주고 닫는다(알겠다는 표정을 보여 준 뒤). 아직이면 null. */
  update(dt: number, tap: Vec2 | null): SkillOffer | null {
    this.clock += dt;
    if (this.chosen) {
      if (this.clock < this.def.decidedSec) return null;
      const done = this.chosen;
      this.close();
      return done;
    }
    if (!tap || this.clock < this.def.pickDelaySec) return null;
    const i = this.offers.findIndex((_, k) => pointInRect(tap, this.cardRect(k)));
    if (i < 0) return null;
    this.chosen = this.offers[i];
    this.clock = 0;
    this.onPick();
    return null;
  }

  actor(): Actor {
    return { ...this.layout().levelUp.hero, pose: poses[this.chosen ? 'gotIt' : 'think'](this.clock) };
  }

  /** 주인공 둘레를 도는 종이비행기들의 선명함(0~1) */
  get swarm(): number {
    return this.chosen ? 1 : Math.min(1, this.clock * 3);
  }

  render(r: Renderer): void {
    const L = this.layout().levelUp;
    const { type, centerX } = this.layout();
    if (!this.chosen) label(r, this.theme, this.title, centerX, L.titleY, type.heading, { color: this.theme.gold });
    this.mark.render(r, this.actor(), this.clock);
    if (this.chosen) label(r, this.theme, this.text.decided, centerX, L.hintY, type.emphasis);
    else if (this.tip) label(r, this.theme, this.tip, centerX, L.hintY, type.body);
    const ready = this.chosen !== null || this.clock >= this.def.pickDelaySec;
    this.offers.forEach((o, i) => {
      const faded = !ready || (this.chosen !== null && this.chosen !== o);
      const { rise, sec, gapSec } = L.enter;
      const u = this.chosen ? 1 : clamp((this.clock - i * gapSec) / sec, 0, 1);
      const grow = this.chosen === o ? Math.sin(clamp(this.clock / L.chosen.sec, 0, 1) * Math.PI) * L.chosen.grow : 0;
      const base = this.cardRect(i);
      const at = { x: base.x - grow, y: base.y - grow, w: base.w + grow * 2, h: base.h + grow * 2 };
      r.withAlpha((faded ? (ready ? 0.25 : 0.6) : 1) * u, () => this.card(r, { ...at, y: at.y + rise * (1 - u) ** 2 }, o));
    });
  }

  /** 카드 수에 맞는 카드 모양 */
  private get shape(): LayoutDef['levelUp']['card'] {
    const { card, flatCard, roomy } = this.layout().levelUp;
    return this.offers.length > roomy ? flatCard : card;
  }

  private cardRect(i: number): Rect {
    const L = this.layout().levelUp;
    const { shape } = this;
    return { x: L.cardX, y: L.firstCardY + i * (shape.h + shape.gap), w: L.cardW, h: shape.h };
  }

  private card(r: Renderer, rect: Rect, o: SkillOffer): void {
    const t = this.theme;
    const L = this.layout().levelUp;
    const { type } = this.layout();
    const C = this.shape;
    const isNew = o.nextLevel === 1;
    r.roundRect(rect.x, rect.y, rect.w, rect.h, L.cardRadius, t.white, this.chosen === o ? t.gold : isNew ? t.coral : t.navy, this.chosen === o ? 7 : 4);
    const edge = rect.x + L.padX;
    const left = edge + C.badge.size + C.badge.gap;
    badge(r, t, o.def.badge, edge, rect.y + C.badge.y, C.badge.size);
    const right = rect.x + rect.w - L.padX;
    r.text(`${this.typeLabel(o.def.type)}${isNew ? ` · ${this.text.newSkill}` : ''}`, left, rect.y + C.tagY, { size: type.small, color: isNew ? t.coral : t.muted });
    r.text(o.def.name, left, rect.y + C.nameY, { size: type.score, color: t.navy });
    r.text(`${this.text.lv} ${o.nextLevel}`, right, rect.y + C.nameY, { size: type.label, color: t.muted, align: 'right' });
    r.text(o.def.desc, edge, rect.y + C.descY, { size: type.label, color: t.muted, maxWidth: right - edge });
    // 끝이 없는 스킬은 점으로 셀 수 없어 단계 숫자만 보인다
    for (let k = 0; Number.isFinite(o.def.maxLevel) && k < o.def.maxLevel; k++) {
      const x = right - L.dotR - (o.def.maxLevel - 1 - k) * L.dotGap;
      r.circle(x, rect.y + C.tagY - L.dotR, L.dotR, k < o.nextLevel ? t.gold : t.empty, t.navy, 2);
    }
  }

  private typeLabel(type: SkillType): string {
    return this.text.skillTypes[type];
  }
}
