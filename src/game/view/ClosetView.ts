import type { ClosetItem, PlaneItem, WearSlot } from '../../config/closet.js';
import { clock } from '../../config/text.js';
import type { Outfit } from '../../config/crowd.js';
import { look } from '../../config/look.js';
import type { Rect, Vec2 } from '../../core/math.js';
import type { Renderer } from '../../core/Renderer.js';
import { poses } from '../character/poses.js';
import type { GameContext } from '../GameContext.js';
import type { Fx } from '../fx/FxSystem.js';
import type { Dress, RaiseShow } from './RaiseShow.js';
import { coinWidth, priceTag } from './goldLabel.js';
import { drawCharacter } from '../stage/CharacterView.js';
import { planeSprite, PlaneView } from '../stage/PlaneView.js';
import { drawBursts } from '../stage/EffectView.js';
import { poly, silhouette, stamp, starPoints } from '../stage/sprites.js';

const SEPARATOR = ' · ';

/** 꾸미기 화면의 칸, 설명, 비행기 미리보기를 그린다. */
export class ClosetView {
  private readonly flying = new PlaneView();

  constructor(
    private readonly ctx: GameContext,
    private readonly show: RaiseShow,
  ) {}

  /** 버튼 글자: 가진 것이면 던지기, 아니면 해금. 값이나 조건은 버튼이 아니라 칸과 설명에 적는다. */
  actionText(item: ClosetItem): string {
    const { closet, text } = this.ctx;
    return closet.owns(item) ? text.start : text.closet.unlock;
  }

  /** 무대 오른쪽에 떠 있는 비행기의 자리. */
  planeAt(time: number): Vec2 {
    const { plane: P } = this.ctx.layout().closet;
    return { x: P.x, y: P.y + Math.sin(time * P.bobSpeed) * P.bob };
  }

  /** 날고 있는 모습 그대로 크게 보여 준다. 불꽃과 비행운은 아래 버튼 줄 앞에서 자른다. */
  plane(r: Renderer, now: Dress, time: number, fx: readonly Fx[]): void {
    const { closet: { plane: P, tab } } = this.ctx.layout();
    const { model, flair } = this.show.old ?? now;
    const { x, y } = this.planeAt(time);
    const g = r.ctx;
    g.save();
    g.beginPath();
    g.rect(0, 0, this.ctx.config.world.width, tab.y);
    g.clip();
    g.save();
    g.translate(x, y);
    g.scale(P.zoom * this.show.scale, P.zoom * this.show.scale);
    this.flying.main(g, { model, flair, x: 0, y: 0, bank: 0, climb: 0, roll: 0, lift: 0, scale: 1, visible: true }, time);
    if (this.show.white > 0) stamp(g, silhouette(`plane:${model}`, planeSprite(model), this.ctx.config.theme.white), 0, 0, look.plane.scale, this.show.white);
    g.restore();
    g.restore();
    drawBursts(g, fx);
  }

  tile(r: Renderer, c: Rect, item: ClosetItem, picked: boolean): void {
    const { closet, hangar, config: { theme: t } } = this.ctx;
    const all = this.ctx.layout();
    const { closet: { tile: L }, type } = all;
    const owned = closet.owns(item);
    const worn = closet.worn(item.slot) === item;
    r.roundRect(c.x, c.y, c.w, c.h, L.radius, owned ? t.white : t.empty, picked ? t.coral : t.navy, picked ? 5 : 3);
    const x = c.x + c.w / 2;
    r.withAlpha(owned ? 1 : L.lockedAlpha, () => {
      if (item.slot === 'plane') stamp(r.ctx, planeSprite(hangar.model(item)), x, c.y + L.planeY, L.planeScale);
      // 머리 모양은 모자나 두건에 가려지지 않게 벗겨서 보여 준다
      else this.fitting(r, c, item.slot, item.slot === 'hair' ? { ...closet.outfit(item), hat: undefined, cut: undefined } : closet.outfit(item));
    });
    const y = c.y + c.h - L.nameUp;
    if (!owned && item.unlock.kind === 'gold') priceTag(r, t, all, item.unlock.amount, x - coinWidth(r, all, item.unlock.amount, type.small) / 2, y, type.small, t.navy);
    else r.text(owned ? item.name : item.unlock.kind === 'record' ? item.unlock.short : '', x, y, { size: type.small, color: owned ? t.navy : t.muted, align: 'center', maxWidth: c.w - 10 });
    if (worn) this.check(r, c);
    else if (closet.isNew(item)) this.newDot(r, c);
  }

  /** 칸 안에서 걸쳐 본 주인공. 칸 밖으로 나간 부분은 자른다. */
  private fitting(r: Renderer, c: Rect, slot: WearSlot, outfit: Outfit): void {
    const { closet: { fitting, tile: fit }, type } = this.ctx.layout();
    const at: { y: number; size: number; turn?: number } = fitting[slot];
    const g = r.ctx;
    g.save();
    g.beginPath();
    g.rect(c.x + 2, c.y + 2, c.w - 4, c.h - fit.nameUp - type.small - 2);
    g.clip();
    drawCharacter(g, { x: c.x + c.w / 2, y: c.y + at.y, size: at.size, pose: { ...poses.ready(0), turn: at.turn ?? 0 }, outfit }, outfit);
    g.restore();
  }

  /** 몇 쪽 가운데 몇 번째인지. 한 쪽뿐이면 그리지 않는다. */
  dots(r: Renderer, pages: number, page: number): void {
    if (pages < 2) return;
    const { theme: t } = this.ctx.config;
    const { closet: { dots: L }, centerX } = this.ctx.layout();
    for (let i = 0; i < pages; i++) r.circle(centerX + (i - (pages - 1) / 2) * L.gap, L.y, L.r, i === page ? t.gold : t.white, t.navy, 2);
  }

  /** 강화 버튼의 자리. */
  raiseRect(): Rect {
    const { info, ability: { raise: b } } = this.ctx.layout().closet;
    return { x: info.x + info.w - b.right - b.w, y: info.y + b.y, w: b.w, h: b.h };
  }

  /** 가진 비행기: 이름과 별, 지금 능력, 다음 단계에서 좋아지는 점과 값. */
  private ability(r: Renderer, item: PlaneItem): void {
    const { hangar, text, config: { theme: t } } = this.ctx;
    const all = this.ctx.layout();
    const { closet: { info: L, ability: A }, type } = all;
    const next = hangar.next(item);
    const button = this.raiseRect();
    const left = L.x + A.padX;
    const wide = (next ? button.x - A.padX / 2 : L.x + L.w - A.padX) - left;
    const lower = next ? 0 : (A.nextY - A.descY) / 2;
    r.text(item.name, left, L.y + A.nameY + lower / 2, { size: type.body, color: t.navy });
    const g = r.ctx;
    for (let i = 1; i < item.steps.length; i++) {
      g.save();
      g.translate(left + r.measure(item.name, type.body) + A.starGap * i, L.y + A.nameY + lower / 2 - type.body * 0.34);
      g.rotate(-Math.PI / 2);
      const level = hangar.level(item);
      const fresh = i === level && this.show.star !== 1;
      if (fresh) g.scale(Math.max(1, this.show.star), Math.max(1, this.show.star));
      poly(g, starPoints(5, A.starR + 2, A.starR / 2 + 2), t.navy);
      poly(g, starPoints(5, A.starR, A.starR / 2), i <= level && !(fresh && this.show.star === 0) ? t.gold : t.empty);
      g.restore();
    }
    r.text(hangar.now(item).desc, left, L.y + A.descY + lower, { size: next ? type.small : type.label, color: t.coral, maxWidth: wide });
    if (!next) return;
    r.text(`${text.closet.next}: ${next.gain}`, left, L.y + A.nextY, { size: type.small, color: t.navy, maxWidth: wide });
    priceTag(r, t, all, next.cost, button.x + (button.w - coinWidth(r, all, next.cost, type.label)) / 2, L.y + A.priceY, type.label, t.navy);
  }

  /** 이름, 능력, 해금하는 데 드는 값이나 조건. */
  info(r: Renderer, item: ClosetItem): void {
    const { closet, config: { theme: t } } = this.ctx;
    const all = this.ctx.layout();
    const { closet: { info: L }, type } = all;
    r.roundRect(L.x, L.y, L.w, L.h, L.radius, t.white, t.navy, 3);
    const locked = !closet.owns(item);
    if (!locked && item.slot === 'plane') {
      this.ability(r, item);
      return;
    }
    if (locked && item.unlock.kind === 'record') {
      this.goal(r, item, item.unlock.long);
      return;
    }
    const price = locked && item.unlock.kind === 'gold' ? item.unlock.amount : null;
    const words = item.slot === 'plane' ? item.steps[0].desc : '';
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

  /** 기록으로 얻는 것: 이름, 조건, 얼마나 다가갔는지. 비행기는 능력을 이름 옆에 적는다. */
  private goal(r: Renderer, item: ClosetItem, long: string): void {
    const { theme: t } = this.ctx.config;
    const { closet: { info: L, ability: A }, type } = this.ctx.layout();
    const x = L.x + L.w / 2;
    const wide = L.w - A.padX * 2;
    const now = this.progress(item);
    const drop = now === '' ? (A.nextY - A.descY) / 2 : 0;
    if (item.slot === 'plane') {
      const left = L.x + A.padX;
      const nameW = r.measure(item.name, type.body) + A.padX;
      r.text(item.name, left, L.y + A.nameY + drop / 2, { size: type.body, color: t.navy });
      r.text(item.steps[0].desc, L.x + L.w - A.padX, L.y + A.nameY + drop / 2, { size: type.small, color: t.navy, align: 'right', maxWidth: wide - nameW });
    } else r.text(item.name, x, L.y + A.nameY + drop / 2, { size: type.body, color: t.navy, align: 'center' });
    r.text(long, x, L.y + A.descY + drop, { size: type.label, color: t.coral, align: 'center', maxWidth: wide });
    if (now) r.text(now, x, L.y + A.nextY, { size: type.small, color: t.navy, align: 'center', maxWidth: wide });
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

  /** 조건에 얼마나 다가갔는지 적은 말. 아직 기록이 없으면 빈 글자. */
  private progress(item: ClosetItem): string {
    const { text, closet } = this.ctx;
    const now = closet.progress(item);
    if (!now) return '';
    const value = now.unit === 'time' ? clock(now.value) : now.value.toLocaleString('ko-KR');
    return text.closet.now[now.unit].replace('{v}', value).replace('{goal}', now.goal.toLocaleString('ko-KR'));
  }
}
