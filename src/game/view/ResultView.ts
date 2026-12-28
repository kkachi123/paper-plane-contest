import type { LayoutDef } from '../../config/layout.js';
import { dexText, earnedText, flightText, placeText, stageText, type TextDef } from '../../config/text.js';
import type { ThemeDef } from '../../config/types.js';
import type { Renderer } from '../../core/Renderer.js';
import type { SettledRun } from '../records/RunSettlement.js';
import { badge } from './badge.js';
import { label } from './label.js';

const count = (n: number): string => n.toLocaleString('ko-KR');

/** 한 판의 결과. 중요한 순서대로 크기를 나눈다: 거리와 최고 기록 → 골드·처치·보스 → 시간과 맞은 횟수 → 배운 스킬. */
export class ResultView {
  constructor(
    private readonly theme: ThemeDef,
    private readonly text: TextDef,
    private readonly layout: () => LayoutDef,
  ) {}

  /** place는 새 기록으로 오른 순위. 모르면 null */
  render(r: Renderer, res: SettledRun, place: number | null): void {
    this.distance(r, res, place);
    const { result: { panel: p, cell, flight, skills }, type } = this.layout();
    const h = p.pad * 2 + cell.h + flight.h + (res.skills.length > 0 ? skills.h : 0);
    r.roundRect(p.x, p.y, p.w, h, p.radius, this.theme.white, this.theme.navy, 3);
    this.cells(r, res);
    r.text(flightText(this.text, res.sec, res.hits) + dexText(this.text, res.dexAdded) + earnedText(this.text, res.earned.length), p.x + p.w / 2, p.y + p.pad + cell.h + flight.y, { size: type.small, color: this.theme.navy, align: 'center', maxWidth: p.w - p.pad * 2 });
    this.skills(r, res);
  }

  private distance(r: Renderer, { meters, isNewBest, previousBest }: SettledRun, place: number | null): void {
    const { theme: t, text } = this;
    const { result: L, type, centerX: cx } = this.layout();
    const m = (n: number): string => `${count(n)}${text.meter}`;
    if (isNewBest) label(r, t, text.finished, cx, L.headingY, type.distance, { color: t.gold });
    label(r, t, m(meters), cx, L.distanceY, type.record, { maxWidth: r.width - 24 });

    const b = L.bestBar;
    const ratio = isNewBest ? 1 : meters / Math.max(1, previousBest);
    r.roundRect(b.x, b.y, b.w, b.h, b.h / 2, t.white, t.navy, 3);
    if (ratio > 0) r.roundRect(b.x, b.y, Math.max(b.h, b.w * ratio), b.h, b.h / 2, isNewBest ? t.gold : t.coral, t.navy, 3);
    if (isNewBest) label(r, t, (previousBest > 0 ? `${text.newBest} +${m(meters - previousBest)}` : text.newBest) + placeText(text, place), cx, L.bestY, type.emphasis, { color: t.coral, outline: { color: t.white, width: 6 }, maxWidth: r.width - 24 });
    else label(r, t, `${text.toBest} ${m(previousBest - meters)}`, cx, L.bestY, type.body);
  }

  private cells(r: Renderer, res: SettledRun): void {
    const { theme: t, text } = this;
    const { result: { panel: p, cell: c }, type } = this.layout();
    const cells = [
      { name: text.gold, value: `+${count(res.gold)}`, fill: t.gold },
      { name: text.kills, value: count(res.kills), fill: t.sky },
      { name: text.bosses, value: count(res.bosses.length), fill: t.sky },
    ];
    const w = (p.w - p.pad * 2 - c.gap * (cells.length - 1)) / cells.length;
    cells.forEach(({ name, value, fill }, i) => {
      const x = p.x + p.pad + i * (w + c.gap);
      const y = p.y + p.pad;
      r.roundRect(x, y, w, c.h, c.radius, fill);
      r.text(value, x + w / 2, y + c.valueY, { size: type.score, color: t.navy, align: 'center', maxWidth: w - 10 });
      r.text(name, x + w / 2, y + c.labelY, { size: type.small, color: t.navy, align: 'center' });
    });
  }

  private skills(r: Renderer, { skills }: SettledRun): void {
    const { theme: t, text } = this;
    const { result: { panel: p, cell, flight, skills: s }, type, centerX } = this.layout();
    const left = centerX - (skills.length * (s.size + s.gap) - s.gap) / 2;
    const top = p.y + p.pad + cell.h + flight.h;
    skills.forEach(({ badge: def, level, build, charge }, i) => {
      const x = left + i * (s.size + s.gap);
      badge(r, t, def, x, top + s.top, s.size, build ? t.gold : t.navy);
      // 천하제일 기술은 단계가 없다
      if (charge === undefined) r.text(build ? stageText(text, level) : `${text.lv}${level}`, x + s.size / 2, top + s.levelY + s.top, { size: type.small, color: t.navy, align: 'center' });
    });
  }
}
