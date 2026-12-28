import type { Rect } from '../../core/math.js';
import type { Renderer } from '../../core/Renderer.js';
import type { DexEntry } from '../dex/dexPages.js';
import type { GameContext } from '../GameContext.js';
import { enemySprite } from '../stage/enemySprites.js';
import { stamp } from '../stage/sprites.js';
import { badge, badgeShadow } from './badge.js';
import { label } from './label.js';

/** 도감을 채우면 받는 것과 그때의 등록 수 */
export interface DexReward {
  name: string;
  goal: number;
}

/** 도감의 진행 막대, 칸, 설명을 그린다. */
export class DexView {
  constructor(private readonly ctx: GameContext) {}

  /** 모은 수와 다음 보상. 막대의 금은 보상을 받는 곳 */
  header(r: Renderer, rewards: readonly DexReward[]): void {
    const { dex, text: { dex: words }, config: { theme: t } } = this.ctx;
    const { dex: { head: L, bar: b }, type } = this.ctx.layout();
    const share = dex.count / dex.total;
    const next = rewards.find((w) => w.goal > share * 100);
    label(r, t, `${dex.count}/${dex.total}`, L.left, L.y, type.body, { align: 'left', color: t.gold });
    label(r, t, next ? words.next.replace('{n}', String(next.goal)).replace('{name}', next.name) : words.done, L.right, L.y, type.label, { align: 'right' });
    r.roundRect(b.x, b.y, b.w, b.h, b.h / 2, t.white, t.navy, 3);
    if (share > 0) r.roundRect(b.x, b.y, Math.max(b.h, b.w * share), b.h, b.h / 2, t.gold, t.navy, 3);
    for (const { goal } of rewards) if (goal < 100) r.roundRect(b.x + (b.w * goal) / 100 - b.mark / 2, b.y, b.mark, b.h, 0, t.navy);
  }

  rowTitle(r: Renderer, title: string, x: number, y: number): void {
    r.text(title, x, y, { size: this.ctx.layout().type.label, color: this.ctx.config.theme.navy });
  }

  /** 펼친 책의 머리: 책 이름과 그 책에서 모은 수 */
  bookHead(r: Renderer, name: string, count: string): void {
    const { theme: t } = this.ctx.config;
    const { dex: { bookHead: L }, type } = this.ctx.layout();
    r.text(name, L.left, L.y, { size: type.score, color: t.navy });
    r.text(count, L.right, L.y, { size: type.body, color: t.muted, align: 'right' });
  }

  tile(r: Renderer, c: Rect, entry: DexEntry, picked: boolean): void {
    const { dex, text: { dex: words }, config: { theme: t } } = this.ctx;
    const { dex: { tile: L }, type } = this.ctx.layout();
    const mine = dex.has(entry.key);
    r.roundRect(c.x, c.y, c.w, c.h, L.radius, mine ? t.white : t.empty, picked ? t.coral : t.navy, picked ? 5 : 3);
    const x = c.x + c.w / 2;
    this.art(r, entry, mine, x, c.y + L.artY);
    const room = c.w - L.padX * 2;
    const [name, color] = mine ? [entry.name, t.navy] : [words.unknown, t.muted];
    // 많이 눌러야 들어가는 이름은 띄어쓰기에서 두 줄로 나눈다
    const parts = name.split(' ');
    const lines = parts.length > 1 && r.measure(name, type.small) * L.squeeze > room ? [parts.slice(0, -1).join(' '), parts[parts.length - 1]] : [name];
    lines.forEach((line, i) => r.text(line, x, c.y + c.h - L.nameUp + (lines.length > 1 ? L.twoLines.down - (1 - i) * L.twoLines.gap : 0), { size: lines.length > 1 ? L.twoLines.size : type.small, color, align: 'center', maxWidth: room }));
  }

  /** 설명 칸: 이름과 만나는 곳, 그 아래에 소개. 아직 없으면 ???와 만나는 곳만 */
  info(r: Renderer, entry: DexEntry, line: string): void {
    const { dex, text: { dex: words }, config: { theme: t } } = this.ctx;
    const { dex: { info: L }, type } = this.ctx.layout();
    r.roundRect(L.x, L.y, L.w, L.h, L.radius, t.white, t.navy, 3);
    const mine = dex.has(entry.key);
    const left = L.x + L.padX;
    const right = L.x + L.w - L.padX;
    const y = L.y + (mine ? L.nameY : L.aloneY);
    r.text(mine ? entry.name : words.unknown, left, y, { size: type.body, color: t.navy });
    r.text(entry.place, right, y, { size: type.label, color: t.muted, align: 'right' });
    if (mine) r.text(line, left, L.y + L.lineY, { size: type.label, color: t.navy, maxWidth: right - left });
  }

  /** 등록한 것은 제 색으로, 아직 없는 것은 그림자로 */
  private art(r: Renderer, { art }: DexEntry, mine: boolean, x: number, y: number): void {
    const { theme: t } = this.ctx.config;
    const { tile: L } = this.ctx.layout().dex;
    if ('shape' in art) stamp(r.ctx, enemySprite(art.shape, L.enemy, 0, art.tier, mine ? null : t.navy), x, y + L.enemyDown);
    else if (mine) badge(r, t, art.badge, x - L.badge / 2, y - L.badge / 2, L.badge);
    else badgeShadow(r, t, art.badge, x, y, L.badge);
  }
}
