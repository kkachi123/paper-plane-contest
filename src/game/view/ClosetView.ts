import type { ClosetItem, PlaneItem } from '../../config/closet.js';
import type { Rect } from '../../core/math.js';
import type { Renderer } from '../../core/Renderer.js';
import { poses } from '../character/poses.js';
import type { GameContext } from '../GameContext.js';
import { drawCharacter } from '../stage/CharacterView.js';
import { planeSprite } from '../stage/PlaneView.js';
import { stamp } from '../stage/sprites.js';

/** 꾸미기 화면의 칸, 설명, 비행기 미리보기를 그린다. */
export class ClosetView {
  constructor(private readonly ctx: GameContext) {}

  /** 버튼 글자: 가진 것이면 던지기, 아니면 가격이나 잠김. */
  actionText(item: ClosetItem): string {
    const { closet, text } = this.ctx;
    if (closet.owns(item)) return text.start;
    return item.unlock.kind === 'gold' ? `${text.closet.buy} ${item.unlock.amount.toLocaleString('ko-KR')}` : text.closet.locked;
  }

  /** 무대 오른쪽에 떠 있는 비행기. */
  plane(r: Renderer, item: PlaneItem, time: number): void {
    const { plane: P } = this.ctx.layout().closet;
    stamp(r.ctx, planeSprite(item.model), P.x, P.y + Math.sin(time * P.bobSpeed) * P.bob, P.scale);
  }

  tile(r: Renderer, c: Rect, item: ClosetItem, picked: boolean): void {
    const { closet, config: { theme: t } } = this.ctx;
    const { closet: { tile: L }, type } = this.ctx.layout();
    const owned = closet.owns(item);
    const worn = closet.worn(item.slot) === item;
    r.roundRect(c.x, c.y, c.w, c.h, L.radius, owned ? t.white : t.empty, picked ? t.coral : t.navy, picked ? 5 : 3);
    const x = c.x + c.w / 2;
    r.withAlpha(owned ? 1 : L.lockedAlpha, () => {
      if (item.slot === 'plane') stamp(r.ctx, planeSprite(item.model), x, c.y + L.planeY, L.planeScale);
      else drawCharacter(r.ctx, { x, y: c.y + L.heroY, size: L.heroSize, pose: poses.ready(0), outfit: closet.outfit(item) }, closet.outfit());
    });
    r.text(owned ? item.name : this.price(item), x, c.y + c.h - L.nameUp, { size: type.small, color: owned ? t.navy : t.muted, align: 'center', maxWidth: c.w - 10 });
    if (worn) this.check(r, c);
    else if (closet.isNew(item)) this.newDot(r, c);
  }

  info(r: Renderer, item: ClosetItem): void {
    const { closet, text, config: { theme: t } } = this.ctx;
    const { closet: { info: L }, type } = this.ctx.layout();
    r.roundRect(L.x, L.y, L.w, L.h, L.radius, t.white, t.navy, 3);
    const x = L.x + L.w / 2;
    r.text(item.name, x, L.y + L.nameY, { size: type.body, color: t.navy, align: 'center' });
    const effect = item.slot === 'plane' ? item.ability.desc : text.closet.lookOnly;
    const line = closet.owns(item) || item.unlock.kind === 'gold' ? effect : `${effect} · ${this.condition(item)}`;
    r.text(line, x, L.y + L.descY, { size: type.label, color: item.slot === 'plane' ? t.coral : t.muted, align: 'center', maxWidth: L.w - 20 });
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

  /** 칸에 적는 짧은 값: 가격 또는 채운 정도. */
  private price(item: ClosetItem): string {
    const { unlock: u } = item;
    if (u.kind === 'free') return '';
    const { text } = this.ctx;
    const amount = u.amount.toLocaleString('ko-KR');
    return u.kind === 'gold' ? `${text.gold} ${amount}` : text.closet.goals[u.kind].short.replace('{n}', amount);
  }

  private condition(item: ClosetItem): string {
    const { unlock: u } = item;
    if (u.kind === 'free' || u.kind === 'gold') return '';
    const { text, closet } = this.ctx;
    return text.closet.goals[u.kind].long.replace('{n}', u.amount.toLocaleString('ko-KR')).replace('{now}', (closet.achieved(item) ?? 0).toLocaleString('ko-KR'));
  }
}
