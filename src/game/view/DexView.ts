import type { DexTabId } from '../../config/dex.js';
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
    const next = rewards.find((w) => w.goal > dex.count);
    label(r, t, `${dex.count}/${dex.total}`, L.left, L.y, type.body, { align: 'left', color: t.gold });
    label(r, t, next ? words.next.replace('{n}', String(next.goal)).replace('{name}', next.name) : words.done, L.right, L.y, type.label, { align: 'right' });
    r.roundRect(b.x, b.y, b.w, b.h, b.h / 2, t.white, t.navy, 3);
    const share = dex.count / dex.total;
    if (share > 0) r.roundRect(b.x, b.y, Math.max(b.h, b.w * share), b.h, b.h / 2, t.gold, t.navy, 3);
    for (const { goal } of rewards) if (goal < dex.total) r.roundRect(b.x + (b.w * goal) / dex.total - b.mark / 2, b.y, b.mark, b.h, 0, t.navy);
  }

  rowTitle(r: Renderer, title: string, x: number, y: number): void {
    label(r, this.ctx.config.theme, title, x, y, this.ctx.layout().type.label, { align: 'left' });
  }

  tile(r: Renderer, c: Rect, entry: DexEntry, picked: boolean): void {
    const { dex, text: { dex: words }, config: { theme: t } } = this.ctx;
    const { dex: { tile: L }, type } = this.ctx.layout();
    const mine = dex.has(entry.key);
    r.roundRect(c.x, c.y, c.w, c.h, L.radius, mine ? t.white : t.empty, picked ? t.coral : t.navy, picked ? 5 : 3);
    const x = c.x + c.w / 2;
    this.art(r, entry, mine, x, c.y + L.artY);
    r.text(mine ? entry.name : words.unknown, x, c.y + c.h - L.nameUp, { size: type.small, color: mine ? t.navy : t.muted, align: 'center', maxWidth: c.w - L.padX * 2 });
  }

  /** 설명 칸: 이름과 만나는 곳, 그 아래에 소개. 아직 없으면 언제 등록되는지 */
  info(r: Renderer, entry: DexEntry, line: string): void {
    const { dex, text: { dex: words }, config: { theme: t } } = this.ctx;
    const { dex: { info: L }, type } = this.ctx.layout();
    r.roundRect(L.x, L.y, L.w, L.h, L.radius, t.white, t.navy, 3);
    const mine = dex.has(entry.key);
    const left = L.x + L.padX;
    const right = L.x + L.w - L.padX;
    r.text(mine ? entry.name : words.unknown, left, L.y + L.nameY, { size: type.body, color: t.navy });
    r.text(entry.place, right, L.y + L.nameY, { size: type.label, color: t.muted, align: 'right' });
    const now = dex.progress(entry.key);
    const wait = now ? words.sure.replace('{v}', String(now.value)).replace('{goal}', String(now.goal)) : words.first;
    r.text(mine ? line : wait, left, L.y + L.lineY, { size: type.label, color: t.navy, maxWidth: right - left });
  }

  tabText(tab: DexTabId): string {
    return this.ctx.text.dex.tabs[tab];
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
