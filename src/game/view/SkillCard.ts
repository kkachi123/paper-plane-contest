import type { LayoutDef } from '../../config/layout.js';
import type { TextDef } from '../../config/text.js';
import type { ThemeDef } from '../../config/types.js';
import type { Rect } from '../../core/math.js';
import type { Renderer } from '../../core/Renderer.js';
import type { SkillOffer } from '../skills/SkillDraft.js';
import { badge } from './badge.js';

export type CardShape = LayoutDef['levelUp']['card'];

/** 레벨업 카드 한 장의 모습. 왼쪽 띠의 색이 분류이고, 빌드 스킬이 오르거나 천하제일 기술이 열리는 카드는 금색이다. */
export class SkillCard {
  constructor(
    private readonly theme: ThemeDef,
    private readonly text: TextDef,
    private readonly layout: () => LayoutDef,
  ) {}

  render(r: Renderer, rect: Rect, C: CardShape, o: SkillOffer, picked: boolean, time: number): void {
    const { theme: t, text } = this;
    const L = this.layout().levelUp;
    const { type } = this.layout();
    const isNew = o.nextLevel === 1;
    const gold = picked || o.ultimate !== null || (o.group !== null && o.group.raised > 0);
    r.roundRect(rect.x, rect.y, rect.w, rect.h, L.cardRadius, gold && !picked ? L.raisedFill : t.white, gold ? t.gold : isNew ? t.coral : t.navy, gold ? 7 : 4);
    const edge = rect.x + L.padX;
    const left = edge + C.badge.size + C.badge.gap;
    const right = rect.x + rect.w - L.padX;
    badge(r, t, o.def.badge, edge, rect.y + C.badge.y, C.badge.size);
    r.text(`${o.group?.def.name ?? text.noGroup}${isNew ? ` · ${text.newSkill}` : ''}`, left, rect.y + C.tagY, { size: type.small, color: isNew ? t.coral : t.muted });
    r.text(o.def.name, left, rect.y + C.nameY, { size: type.score, color: t.navy });
    r.text(`${text.lv} ${isNew ? o.nextLevel : `${o.nextLevel - 1} → ${o.nextLevel}`}`, right, rect.y + C.nameY, { size: type.label, color: t.muted, align: 'right' });
    r.text(o.def.desc, edge, rect.y + C.descY, { size: type.label, color: t.muted, maxWidth: right - edge - (o.group ? L.gainW : 0) });
    if (o.group) this.gain(r, o.group, o.ultimate !== null, right, rect.y + C.descY);
    // 끝이 없는 스킬은 점으로 셀 수 없어 단계 숫자만 보인다
    for (let k = 0; Number.isFinite(o.def.maxLevel) && k < o.def.maxLevel; k++) {
      const x = right - L.dotR - (o.def.maxLevel - 1 - k) * L.dotGap;
      const y = rect.y + C.tagY - L.dotR;
      r.circle(x, y, L.dotR, k < o.nextLevel - 1 ? t.gold : t.empty, t.navy, 2);
      // 고르면 채워질 점만 깜빡인다
      if (k === o.nextLevel - 1) r.withAlpha(picked ? 1 : L.blink.min + (1 - L.blink.min) * (0.5 + 0.5 * Math.sin(time * L.blink.speed)), () => r.circle(x, y, L.dotR, t.gold, t.navy, 2));
    }
  }

  /** 고르면 분류 점수가 얼마가 되는지. 빌드 스킬이 오르면 몇 단계가 되는지, 천하제일 기술이 열리면 그것을 알린다. */
  private gain(r: Renderer, { def, from, to, raised }: NonNullable<SkillOffer['group']>, crown: boolean, right: number, y: number): void {
    const { theme: t, text } = this;
    const { gainSize: size } = this.layout().levelUp;
    r.text(crown ? `${text.ultimate}!` : raised > 0 ? `${def.name} ${raised}${text.stage}!` : `${def.name} ${from} → ${to}`, right, y, { size, color: crown || raised > 0 ? t.coral : t.muted, align: 'right' });
  }
}
