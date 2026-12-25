import { pointInRect, type Rect, type Vec2 } from '../../core/math.js';
import type { Renderer } from '../../core/Renderer.js';
import type { LayoutDef } from '../../config/layout.js';
import type { TextDef } from '../../config/text.js';
import type { SkillType, ThemeDef } from '../../config/types.js';
import type { SkillOffer } from '../skills/SkillInventory.js';

/** 레벨업 때 스킬 카드를 보여 주고 탭으로 하나를 고르게 한다. 고르는 동안 게임은 멈춘다. */
export class LevelUpOverlay {
  private offers: SkillOffer[] = [];
  private shownFor = 0;

  constructor(
    private readonly theme: ThemeDef,
    private readonly text: TextDef,
    private readonly layout: LayoutDef,
    private readonly pickDelaySec: () => number,
  ) {}

  get isOpen(): boolean {
    return this.offers.length > 0;
  }

  open(offers: SkillOffer[]): void {
    this.offers = offers;
    this.shownFor = 0;
  }

  /** 고른 카드를 돌려주고 닫는다. 아직 안 골랐으면 null. */
  update(dt: number, tap: Vec2 | null): SkillOffer | null {
    this.shownFor += dt;
    if (!tap || this.shownFor < this.pickDelaySec()) return null;
    const i = this.offers.findIndex((_, k) => pointInRect(tap, this.cardRect(k)));
    if (i < 0) return null;
    const chosen = this.offers[i];
    this.offers = [];
    return chosen;
  }

  render(r: Renderer): void {
    if (!this.isOpen) return;
    const t = this.theme;
    const L = this.layout.levelUp;
    const type = this.layout.type;
    const cx = r.width / 2;
    r.fillRect(0, 0, r.width, r.height, t.dim);
    r.text(this.text.levelUp, cx, L.titleY, { size: type.heading, color: t.white, align: 'center', weight: 700 });
    r.text(this.text.levelUpHint, cx, L.hintY, { size: type.body, color: t.white, align: 'center' });
    const ready = this.shownFor >= this.pickDelaySec();
    this.offers.forEach((o, i) => r.withAlpha(ready ? 1 : 0.6, () => this.card(r, this.cardRect(i), o)));
  }

  private cardRect(i: number): Rect {
    const L = this.layout.levelUp;
    return { x: L.cardX, y: L.firstCardY + i * (L.cardH + L.cardGap), w: L.cardW, h: L.cardH };
  }

  private card(r: Renderer, rect: Rect, o: SkillOffer): void {
    const t = this.theme;
    const L = this.layout.levelUp;
    const type = this.layout.type;
    const isNew = o.nextLevel === 1;
    r.roundRect(rect.x, rect.y, rect.w, rect.h, L.cardRadius, t.paper, isNew ? t.red : t.ink, 3);
    const left = rect.x + L.padX;
    const right = rect.x + rect.w - L.padX;
    const tag = `${this.typeLabel(o.def.type)}${isNew ? ` · ${this.text.newSkill}` : ''}`;
    r.text(tag, left, rect.y + L.tagY, { size: type.small, color: isNew ? t.red : t.pencilDark });
    r.text(o.def.name, left, rect.y + L.nameY, { size: type.score, color: t.ink, weight: 700 });
    r.text(`${this.text.lv} ${o.nextLevel}`, right, rect.y + L.nameY, { size: type.label, color: t.inkDark, align: 'right', weight: 700 });
    r.text(o.def.desc, left, rect.y + L.descY, { size: type.label, color: t.pencilDark, maxWidth: right - left });
    for (let k = 0; k < o.def.maxLevel; k++) {
      const x = right - (o.def.maxLevel - 1 - k) * L.dotGap;
      const filled = k < o.nextLevel;
      r.circle(x, rect.y + L.tagY - L.dotR, L.dotR, filled ? t.ink : null, t.ink, 1.5);
    }
  }

  private typeLabel(type: SkillType): string {
    return this.text.skillTypes[type];
  }
}
