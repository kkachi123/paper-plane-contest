import type { PlaneItem } from '../../config/closet.js';
import type { Rect, Vec2 } from '../../core/math.js';
import type { Renderer } from '../../core/Renderer.js';
import type { GameContext } from '../GameContext.js';
import { planeSprite } from '../stage/PlaneView.js';
import { poly, stamp, starPoints } from '../stage/sprites.js';
import { badge } from '../view/badge.js';
import { coinWidth, priceTag } from '../view/goldLabel.js';
import type { RaiseShow } from '../view/RaiseShow.js';
import { newDot, tileCard, wornMark, type TileState } from '../view/tile.js';

/** 설명 칸의 한 줄. model은 글 앞에 놓는 비행기 그림 */
interface Line {
  label: string;
  words: string;
  color: string;
  model?: string;
}

/** 특수 능력의 칸과 설명을 그린다. */
export class AbilityView {
  constructor(
    private readonly ctx: GameContext,
    private readonly show: RaiseShow,
  ) {}

  /** 설명 칸에 있는 큰 아이콘의 한가운데. */
  get badgeAt(): Vec2 {
    const { info: L } = this.ctx.layout().upgrade.ability;
    return { x: L.x + L.padX + L.badge.size / 2, y: L.y + L.badge.y + L.badge.size / 2 };
  }

  tile(r: Renderer, c: Rect, plane: PlaneItem, { picked, worn }: TileState, fresh: boolean): void {
    const { closet, config: { theme: t } } = this.ctx;
    const { upgrade: { ability: { tile: L } }, type } = this.ctx.layout();
    const owned = closet.owns(plane);
    const x = c.x + c.w / 2;
    tileCard(r, t, c, L.radius, owned, picked);
    r.withAlpha(owned ? 1 : L.lockedAlpha, () => badge(r, t, plane.ability.badge, x - L.badge.size / 2, c.y + L.badge.y, L.badge.size));
    r.text(plane.ability.name, x, c.y + c.h - L.nameUp, { size: type.small, color: owned ? t.navy : t.muted, align: 'center', maxWidth: c.w - 10 });
    if (worn) wornMark(r, t, c);
    else if (fresh) newDot(r, t, c);
  }

  /** 설명 칸: 이름과 별, 능력. 가진 것이면 다음 단계를(쓰고 있으면 값도), 아니면 어느 비행기를 얻어야 하는지 그림과 함께 적는다. */
  info(r: Renderer, plane: PlaneItem, worn: boolean): void {
    const { closet, hangar, text: { closet: words }, config: { theme: t } } = this.ctx;
    const all = this.ctx.layout();
    const { upgrade: { ability: { info: L, act } }, type } = all;
    const owned = closet.owns(plane);
    const next = owned ? hangar.next(plane) : null;
    r.roundRect(L.x, L.y, L.w, L.h, L.radius, t.white, t.navy, 3);
    this.icon(r, plane, owned ? 1 : L.lockedAlpha);
    const left = L.x + L.padX;
    const beside = left + L.badge.size + L.badge.gap;
    r.text(plane.ability.name, beside, L.y + (owned ? L.nameY : L.nameOnlyY), { size: type.emphasis, color: t.navy });
    if (owned) this.stars(r, plane, beside, L.y + L.starY);
    if (next && worn) priceTag(r, t, all, next.cost, act.x + (act.w - coinWidth(r, all, next.cost, type.label)) / 2, L.y + L.priceY, type.label, t.navy);

    const now = (owned ? hangar.now(plane) : plane.steps[0]).desc.split('\n').map((line, i) => ({ label: i === 0 ? words.lines.ability : '', words: line, color: t.ability }));
    const more = next ? [{ label: words.lines.next, words: next.gain, color: t.navy }] : [];
    const goal = owned ? [] : [{ label: words.lines.goal, words: words.opens.replace('{name}', plane.name), color: t.navy, model: hangar.model(plane) }];
    const indent = r.measure(words.lines.ability, type.label) + L.labelGap;
    const lines: Line[] = [...now, ...more, ...goal];
    lines.forEach((line, i) => {
      const y = L.y + L.lineY + i * L.lineGap;
      const x = left + indent + (line.model ? L.plane.w : 0);
      if (line.model) stamp(r.ctx, planeSprite(line.model), left + indent + L.plane.w / 2 - 3, y - type.label * 0.36, L.plane.scale);
      r.text(line.label, left, y, { size: type.label, color: t.muted });
      r.text(line.words, x, y, { size: type.label, color: line.color, maxWidth: L.x + L.w - L.padX - x });
    });
  }

  private icon(r: Renderer, plane: PlaneItem, alpha: number): void {
    const { config: { theme: t } } = this.ctx;
    const { size } = this.ctx.layout().upgrade.ability.info.badge;
    const { x, y } = this.badgeAt;
    const { white, scale } = this.show;
    const g = r.ctx;
    g.save();
    g.translate(x, y);
    g.scale(scale, scale);
    r.withAlpha(alpha, () => badge(r, t, plane.ability.badge, -size / 2, -size / 2, size));
    if (white > 0) r.withAlpha(white, () => r.roundRect(-size / 2, -size / 2, size, size, size * 0.26, t.white));
    g.restore();
  }

  /** 키운 만큼 채운 별. */
  private stars(r: Renderer, plane: PlaneItem, x: number, y: number): void {
    const { hangar, config: { theme: t } } = this.ctx;
    const { gap, r: size } = this.ctx.layout().upgrade.ability.info.star;
    const g = r.ctx;
    const level = hangar.level(plane);
    for (let i = 1; i < plane.steps.length; i++) {
      const fresh = i === level && this.show.star !== 1;
      g.save();
      g.translate(x + size + gap * (i - 1), y);
      g.rotate(-Math.PI / 2);
      if (fresh) g.scale(Math.max(1, this.show.star), Math.max(1, this.show.star));
      poly(g, starPoints(5, size + 2, size / 2 + 2), t.navy);
      poly(g, starPoints(5, size, size / 2), i <= level && !(fresh && this.show.star === 0) ? t.gold : t.empty);
      g.restore();
    }
  }
}
