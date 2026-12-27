import type { ClosetItem, PlaneItem, SlotId, WearSlot } from '../../config/closet.js';
import type { LayoutDef } from '../../config/layout.js';
import { timer } from '../../config/text.js';
import type { Outfit } from '../../config/crowd.js';
import { look } from '../../config/look.js';
import type { Rect, Vec2 } from '../../core/math.js';
import type { Renderer } from '../../core/Renderer.js';
import { poses } from '../character/poses.js';
import type { GameContext } from '../GameContext.js';
import type { Fx } from '../fx/FxSystem.js';
import type { Dress, RaiseShow } from './RaiseShow.js';
import { badge } from './badge.js';
import { coinWidth, priceTag } from './goldLabel.js';
import { label } from './label.js';
import { drawCharacter } from '../stage/CharacterView.js';
import { planeSprite, PlaneView } from '../stage/PlaneView.js';
import { drawBursts } from '../stage/EffectView.js';
import { poly, silhouette, stamp, starPoints } from '../stage/sprites.js';

/** 설명 칸의 한 줄 */
interface Line {
  label: string;
  words: string;
  color: string;
}

/** 칸 하나의 상태: 보고 있는지, 쓰고 있는지, 외형을 고르는 칸인지 */
interface TileState {
  picked: boolean;
  worn: boolean;
  looking: boolean;
}

/** 비행기는 능력을 고를 때 능력의 이름으로 부른다. */
const nameOf = (item: ClosetItem, looking: boolean): string => (item.slot === 'plane' && !looking ? item.ability.name : item.name);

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

  /** 지금 고른 능력과 외형 */
  chosen(r: Renderer): void {
    const { closet, text: { closet: { sides } }, config: { theme: t } } = this.ctx;
    const { closet: { chosen: L }, type, centerX } = this.ctx.layout();
    const words = [
      { text: sides.ability, color: t.white, after: L.gap },
      { text: closet.plane.ability.name, color: t.gold, after: L.between },
      { text: sides.look, color: t.white, after: L.gap },
      { text: closet.lookPlane.name, color: t.gold, after: 0 },
    ].map((w) => ({ ...w, w: r.measure(w.text, type.small) }));
    let x = centerX - words.reduce((sum, { w, after }) => sum + w + after, 0) / 2;
    for (const { text, color, w, after } of words) {
      label(r, t, text, x, L.y, type.small, { align: 'left', color });
      x += w + after;
    }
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

  /** 그 자리의 칸 크기와 놓이는 높이. */
  tileBox(slot: SlotId): LayoutDef['closet']['tile'] {
    const { tile, planeTile: { y, h } } = this.ctx.layout().closet;
    return slot === 'plane' ? { ...tile, y, h } : tile;
  }

  /** looking이면 비행기의 외형을, 아니면 능력을 고르는 칸이다. */
  tile(r: Renderer, c: Rect, item: ClosetItem, { picked, worn, looking }: TileState): void {
    const { closet, hangar, config: { theme: t } } = this.ctx;
    const all = this.ctx.layout();
    const { closet: { tile: L, planeTile: P }, type } = all;
    const owned = closet.owns(item);
    r.roundRect(c.x, c.y, c.w, c.h, L.radius, owned ? t.white : t.empty, picked ? t.coral : t.navy, picked ? 5 : 3);
    const x = c.x + c.w / 2;
    r.withAlpha(owned ? 1 : L.lockedAlpha, () => {
      if (item.slot === 'plane' && looking) stamp(r.ctx, planeSprite(hangar.model(item)), x, c.y + P.planeY, P.planeScale);
      else if (item.slot === 'plane') badge(r, t, item.ability.badge, x - P.badge.size / 2, c.y + P.badge.y, P.badge.size);
      // 머리 모양은 모자나 두건에 가려지지 않게 벗겨서 보여 준다
      else this.fitting(r, c, item.slot, item.slot === 'hair' ? { ...closet.outfit(item), hat: undefined, cut: undefined } : closet.outfit(item));
    });
    const y = c.y + c.h - L.nameUp;
    if (!owned && item.unlock.kind === 'gold') priceTag(r, t, all, item.unlock.amount, x - coinWidth(r, all, item.unlock.amount, type.small) / 2, y, type.small, t.navy);
    else r.text(this.tileText(item, looking), x, y, { size: type.small, color: owned ? t.navy : t.muted, align: 'center', maxWidth: c.w - 10 });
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

  /** 강화 버튼의 자리. */
  raiseRect(): Rect {
    const { info, ability: { raise: b } } = this.ctx.layout().closet;
    return { x: info.x + info.w - b.right - b.w, y: info.y + b.y, w: b.w, h: b.h };
  }

  /** 설명 칸: 이름과 오른쪽 위의 필요한 것(값이나 진행도), 그 아래에 능력, 조건, 다음 단계. 어떤 것이든 같은 자리에 같은 모양으로 적는다. 외형을 고르는 중이면(looking) 능력은 적지 않는다. */
  info(r: Renderer, item: ClosetItem, looking: boolean): void {
    const { closet, hangar, text: { closet: words }, config: { theme: t } } = this.ctx;
    const { closet: { info: L, ability: A }, type } = this.ctx.layout();
    const { unlock: u } = item;
    r.roundRect(L.x, L.y, L.w, L.h, L.radius, t.white, t.navy, 3);
    const locked = !closet.owns(item);
    const next = item.slot === 'plane' && !locked && !looking ? hangar.next(item) : null;
    const lines: Line[] = [];
    if (item.slot === 'plane' && !looking) (locked ? item.steps[0] : hangar.now(item)).desc.split('\n').forEach((line, i) => lines.push({ label: i === 0 ? words.lines.ability : '', words: line, color: t.ability }));
    if (next) lines.push({ label: words.lines.next, words: next.gain, color: t.navy });
    if (locked && u.kind === 'record') {
      lines.push({ label: words.lines.goal, words: u.goal, color: t.navy });
      if (u.note) lines.push({ label: '', words: u.note, color: t.muted });
    }
    const rows = L.rowY[lines.length];
    const left = L.x + L.padX;
    const right = L.x + L.w - L.padX;
    const top = L.y + rows[0];
    const nameW = this.title(r, item, looking, left, top);
    if (item.slot === 'plane' && !locked) this.stars(r, item, left + nameW, top);
    const price = next?.cost ?? (locked && u.kind === 'gold' ? u.amount : null);
    if (price !== null) priceTag(r, t, this.ctx.layout(), price, right - coinWidth(r, this.ctx.layout(), price, type.label), top, type.label, t.navy);
    else if (locked) r.text(this.progress(item, words.now), right, top, { size: type.label, color: t.navy, align: 'right', maxWidth: right - left - nameW - L.padX });

    // 강화 버튼이 있으면 그 앞까지만 쓴다
    const end = next ? this.raiseRect().x - A.raise.gap : right;
    const size = next ? type.small : type.label;
    const indent = r.measure(words.lines.ability, size) + L.labelGap;
    lines.forEach((line, i) => {
      const y = L.y + rows[i + 1];
      r.text(line.label, left, y, { size, color: t.muted });
      r.text(line.words, left + indent, y, { size, color: line.color, maxWidth: end - left - indent });
    });
  }

  /** 설명 칸의 이름. 능력이면 어느 비행기의 것인지 작게 덧붙인다. 차지한 너비를 돌려준다. */
  private title(r: Renderer, item: ClosetItem, looking: boolean, x: number, y: number): number {
    const { config: { theme: t } } = this.ctx;
    const { closet: { info: L }, type } = this.ctx.layout();
    const name = nameOf(item, looking);
    r.text(name, x, y, { size: type.body, color: t.navy });
    const w = r.measure(name, type.body);
    if (item.slot !== 'plane' || looking) return w;
    const from = `· ${item.name}`;
    r.text(from, x + w + L.fromGap, y, { size: type.small, color: t.muted });
    return w + L.fromGap + r.measure(from, type.small);
  }

  /** 비행기 이름 옆에 강화한 만큼 채운 별. */
  private stars(r: Renderer, item: PlaneItem, x: number, y: number): void {
    const { hangar, config: { theme: t } } = this.ctx;
    const { closet: { ability: A }, type } = this.ctx.layout();
    const g = r.ctx;
    const level = hangar.level(item);
    for (let i = 1; i < item.steps.length; i++) {
      g.save();
      g.translate(x + A.starGap * i, y - type.body * 0.34);
      g.rotate(-Math.PI / 2);
      const fresh = i === level && this.show.star !== 1;
      if (fresh) g.scale(Math.max(1, this.show.star), Math.max(1, this.show.star));
      poly(g, starPoints(5, A.starR + 2, A.starR / 2 + 2), t.navy);
      poly(g, starPoints(5, A.starR, A.starR / 2), i <= level && !(fresh && this.show.star === 0) ? t.gold : t.empty);
      g.restore();
    }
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

  /** 칸에 적는 글자: 가진 것은 이름, 쌓아서 얻는 것은 진행도, 한 판에 채우는 것은 특수 조건이라는 말. */
  private tileText(item: ClosetItem, looking: boolean): string {
    const { closet, text: { closet: words } } = this.ctx;
    if (closet.owns(item) || item.unlock.kind !== 'record') return nameOf(item, looking);
    return item.unlock.oneRun ? words.tile.oneRun : this.progress(item, words.tile);
  }

  /** 조건에 얼마나 다가갔는지. forms는 unit마다 적는 모양 */
  private progress(item: ClosetItem, forms: Readonly<Record<string, string>>): string {
    const now = this.ctx.closet.progress(item);
    if (!now) return '';
    const show = (v: number): string => (now.unit === 'time' ? timer(v) : v.toLocaleString('ko-KR'));
    return forms[now.unit].replace('{v}', show(now.value)).replace('{goal}', show(now.goal));
  }
}
