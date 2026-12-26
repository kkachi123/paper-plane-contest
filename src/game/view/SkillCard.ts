import type { LayoutDef } from '../../config/layout.js';
import type { TextDef } from '../../config/text.js';
import type { ThemeDef } from '../../config/types.js';
import type { Rect } from '../../core/math.js';
import type { Renderer } from '../../core/Renderer.js';
import type { SkillOffer } from '../skills/SkillDraft.js';
import { badge } from './badge.js';

export type CardShape = LayoutDef['levelUp']['card'];

/** 레벨업 카드 한 장의 모습. 합체 카드는 금색이고 합쳐질 재료가 함께 보인다. */
export class SkillCard {
  constructor(
    private readonly theme: ThemeDef,
    private readonly text: TextDef,
    private readonly layout: () => LayoutDef,
  ) {}

  render(r: Renderer, rect: Rect, C: CardShape, o: SkillOffer, picked: boolean, time: number): void {
    const t = this.theme;
    const L = this.layout().levelUp;
    const { type } = this.layout();
    const isNew = o.nextLevel === 1 && !o.fusion;
    r.roundRect(rect.x, rect.y, rect.w, rect.h, L.cardRadius, o.fusion ? L.fusion.fill : t.white, picked || o.fusion ? t.gold : isNew ? t.coral : t.navy, picked || o.fusion ? 7 : 4);
    const edge = rect.x + L.padX;
    const left = edge + C.badge.size + C.badge.gap;
    badge(r, t, o.def.badge, edge, rect.y + C.badge.y, C.badge.size, o.fusion ? t.gold : t.navy);
    const right = rect.x + rect.w - L.padX;
    r.text(`${this.text.skillTypes[o.def.type]}${isNew ? ` · ${this.text.newSkill}` : ''}`, left, rect.y + C.tagY, { size: type.small, color: isNew || o.fusion ? t.coral : t.muted });
    r.text(o.def.name, left, rect.y + C.nameY, { size: type.score, color: t.navy });
    if (!o.fusion) r.text(`${this.text.lv} ${isNew ? o.nextLevel : `${o.nextLevel - 1} → ${o.nextLevel}`}`, right, rect.y + C.nameY, { size: type.label, color: t.muted, align: 'right' });
    r.text(o.def.desc, edge, rect.y + C.descY, { size: type.label, color: t.muted, maxWidth: right - edge - (o.fusion ? 0 : L.pair.w) });
    this.pair(r, o, right, rect.y + (o.fusion ? C.fusedY : C.descY));
    if (o.fusion) return;
    // 끝이 없는 스킬은 점으로 셀 수 없어 단계 숫자만 보인다
    for (let k = 0; Number.isFinite(o.def.maxLevel) && k < o.def.maxLevel; k++) {
      const x = right - L.dotR - (o.def.maxLevel - 1 - k) * L.dotGap;
      const y = rect.y + C.tagY - L.dotR;
      r.circle(x, y, L.dotR, k < o.nextLevel - 1 ? t.gold : t.empty, t.navy, 2);
      // 고르면 채워질 점만 깜빡인다
      if (k === o.nextLevel - 1) r.withAlpha(picked ? 1 : L.blink.min + (1 - L.blink.min) * (0.5 + 0.5 * Math.sin(time * L.blink.speed)), () => r.circle(x, y, L.dotR, t.gold, t.navy, 2));
    }
  }

  /** 짝이 되는 스킬. 가진 짝은 또렷하게, 아직 없는 짝은 흐리게 보인다. 합체 카드에는 합쳐질 둘이 크게 나온다. */
  private pair(r: Renderer, o: SkillOffer, right: number, y: number): void {
    const { theme: t, text } = this;
    const { pair: P, fusion } = this.layout().levelUp;
    const size = o.fusion ? fusion.size : P.size;
    const step = size + (o.fusion ? fusion.gap : P.gap);
    o.pair.forEach(({ badge: def, mine }, i) => {
      const x = right - size - (o.pair.length - 1 - i) * step;
      r.withAlpha(mine ? 1 : P.dim, () => badge(r, t, def, x, y - size * 0.72, size));
      if (i > 0 && o.fusion) r.text('+', x - fusion.gap / 2, y, { size: fusion.gap, color: t.navy, align: 'center' });
    });
    if (!o.fusion && o.pair.length > 0) r.text(text.partner, right - o.pair.length * step - 2, y, { size: P.labelSize, color: o.pair.some((p) => p.mine) ? t.coral : t.muted, align: 'right' });
  }
}
