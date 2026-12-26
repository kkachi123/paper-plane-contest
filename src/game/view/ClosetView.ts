import type { ClosetItem, PlaneItem } from '../../config/closet.js';
import type { Rect } from '../../core/math.js';
import type { Renderer } from '../../core/Renderer.js';
import { poses } from '../character/poses.js';
import type { GameContext } from '../GameContext.js';
import { coinWidth, priceTag } from './goldLabel.js';
import { drawCharacter } from '../stage/CharacterView.js';
import { planeSprite } from '../stage/PlaneView.js';
import { stamp } from '../stage/sprites.js';

const SEPARATOR = ' · ';

/** 꾸미기 화면의 칸, 설명, 비행기 미리보기를 그린다. */
export class ClosetView {
  constructor(private readonly ctx: GameContext) {}

  /** 버튼 글자: 가진 것이면 던지기, 아니면 해금. 값이나 조건은 버튼이 아니라 칸과 설명에 적는다. */
  actionText(item: ClosetItem): string {
    const { closet, text } = this.ctx;
    return closet.owns(item) ? text.start : text.closet.unlock;
  }

  /** 무대 오른쪽에 떠 있는 비행기. */
  plane(r: Renderer, item: PlaneItem, time: number): void {
    const { plane: P } = this.ctx.layout().closet;
    stamp(r.ctx, planeSprite(item.model), P.x, P.y + Math.sin(time * P.bobSpeed) * P.bob, P.scale);
  }

  tile(r: Renderer, c: Rect, item: ClosetItem, picked: boolean): void {
    const { closet, config: { theme: t } } = this.ctx;
    const all = this.ctx.layout();
    const { closet: { tile: L }, type } = all;
    const owned = closet.owns(item);
    const worn = closet.worn(item.slot) === item;
    r.roundRect(c.x, c.y, c.w, c.h, L.radius, owned ? t.white : t.empty, picked ? t.coral : t.navy, picked ? 5 : 3);
    const x = c.x + c.w / 2;
    r.withAlpha(owned ? 1 : L.lockedAlpha, () => {
      if (item.slot === 'plane') stamp(r.ctx, planeSprite(item.model), x, c.y + L.planeY, L.planeScale);
      else drawCharacter(r.ctx, { x, y: c.y + L.heroY, size: L.heroSize, pose: poses.ready(0), outfit: closet.outfit(item) }, closet.outfit());
    });
    const y = c.y + c.h - L.nameUp;
    if (!owned && item.unlock.kind === 'gold') priceTag(r, t, all, item.unlock.amount, x - coinWidth(r, all, item.unlock.amount, type.small) / 2, y, type.small, t.navy);
    else r.text(owned ? item.name : this.goal(item, 'short'), x, y, { size: type.small, color: owned ? t.navy : t.muted, align: 'center', maxWidth: c.w - 10 });
    if (worn) this.check(r, c);
    else if (closet.isNew(item)) this.newDot(r, c);
  }

  /** 이름, 능력, 해금하는 데 드는 값이나 조건. */
  info(r: Renderer, item: ClosetItem): void {
    const { closet, config: { theme: t } } = this.ctx;
    const all = this.ctx.layout();
    const { closet: { info: L }, type } = all;
    r.roundRect(L.x, L.y, L.w, L.h, L.radius, t.white, t.navy, 3);
    const locked = !closet.owns(item);
    const price = locked && item.unlock.kind === 'gold' ? item.unlock.amount : null;
    const words = [item.slot === 'plane' ? item.ability.desc : '', locked ? this.goal(item, 'long') : ''].filter((w) => w !== '').join(SEPARATOR);
    const alone = words === '' && price === null;
    const x = L.x + L.w / 2;
    r.text(item.name, x, L.y + (alone ? L.aloneY : L.nameY), { size: type.body, color: t.navy, align: 'center' });
    const y = L.y + L.descY;
    if (price === null) {
      r.text(words, x, y, { size: type.label, color: t.coral, align: 'center', maxWidth: L.w - 20 });
      return;
    }
    const lead = words === '' ? '' : `${words}${SEPARATOR}`;
    const leadW = r.measure(lead, type.label);
    const left = x - (leadW + coinWidth(r, all, price, type.label)) / 2;
    r.text(lead, left, y, { size: type.label, color: t.coral });
    priceTag(r, t, all, price, left + leadW, y, type.label, t.navy);
  }

  /** 새로 얻은 것이 있다는 점. */
  newDot(r: Renderer, c: Rect): void {
    const { theme: t } = this.ctx.config;
    r.circle(c.x + c.w - 5, c.y + 5, 6, t.coral, t.navy, 2.5);
  }

  private check(r: Renderer, c: Rect): void {
    const { theme: t } = this.ctx.config;
    const x = c.x + c.w - 13;
    const y = c.y + 13;
    r.circle(x, y, 9, t.gold, t.navy, 2.5);
    const g = r.ctx;
    g.strokeStyle = t.navy;
    g.lineWidth = 2.6;
    g.lineCap = g.lineJoin = 'round';
    g.beginPath();
    g.moveTo(x - 4, y);
    g.lineTo(x - 1, y + 3.4);
    g.lineTo(x + 4.2, y - 3.2);
    g.stroke();
  }

  /** 기록으로 얻는 조건. short는 칸에, long은 채운 정도와 함께 설명에 적는다. 기록으로 얻는 것이 아니면 빈 글자. */
  private goal(item: ClosetItem, form: 'short' | 'long'): string {
    const { unlock: u } = item;
    if (u.kind === 'free' || u.kind === 'gold') return '';
    const { text, closet } = this.ctx;
    return text.closet.goals[u.kind][form].replace('{n}', u.amount.toLocaleString('ko-KR')).replace('{now}', (closet.achieved(item) ?? 0).toLocaleString('ko-KR'));
  }
}
