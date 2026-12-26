import type { LayoutDef } from '../../config/layout.js';
import type { TextDef } from '../../config/text.js';
import type { LevelDef, ThemeDef } from '../../config/types.js';
import { clamp, pointInRect, type Rect, type Vec2 } from '../../core/math.js';
import type { Renderer } from '../../core/Renderer.js';
import { poses } from '../character/poses.js';
import { CanvasButton } from '../../core/ui/CanvasButton.js';
import type { SkillDraft, SkillOffer } from '../skills/SkillDraft.js';
import type { Actor } from '../stage/StageFrame.js';
import type { GroupBars } from './GroupBars.js';
import { HeadMark } from './HeadMark.js';
import { SkillCard, type CardShape } from './SkillCard.js';
import { badge } from './badge.js';
import { label } from './label.js';

/**
 * 레벨업 때 스킬 카드를 보여 주고 탭으로 하나를 고르게 한다. 고르는 동안 캐릭터는 턱을 괴고 고민하고,
 * 고르면 느낌표를 띄운 뒤 닫힌다. 그동안 게임은 멈춘다.
 */
export class LevelUpOverlay {
  private offers: SkillOffer[] = [];
  private draft: SkillDraft | null = null;
  private readonly again: CanvasButton;
  private readonly skip: CanvasButton;
  private chosen: SkillOffer | null = null;
  private title = '';
  /** 카드 위에 덧붙이는 안내 */
  private tip = '';
  private clock = 0;
  private readonly mark: HeadMark;
  private readonly card: SkillCard;

  constructor(
    private readonly theme: ThemeDef,
    private readonly text: TextDef,
    private readonly layout: () => LayoutDef,
    private readonly def: LevelDef,
    private readonly bars: GroupBars,
    /** 카드를 누른 순간 */
    private readonly onPick: () => void,
    /** 카드를 다시 뽑은 순간 */
    private readonly onReroll: () => void,
  ) {
    this.again = new CanvasButton(() => layout().levelUp.again, () => `${text.reroll} ${this.draft?.rerollsLeft ?? 0}`, () => layout().secondaryButton);
    this.skip = new CanvasButton(() => layout().levelUp.skip, () => text.skip, () => layout().secondaryButton);
    this.mark = new HeadMark(theme, layout);
    this.card = new SkillCard(theme, text, layout);
  }

  get isOpen(): boolean {
    return this.offers.length > 0;
  }

  open(draft: SkillDraft, title: string): void {
    this.draft = draft;
    this.title = title;
    this.tip = '';
    this.show(draft.deal());
  }

  /** 카드 위에 덧붙이는 안내를 바꾼다. */
  hint(tip: string): void {
    this.tip = tip;
  }

  close(): void {
    this.show([]);
  }

  private show(offers: SkillOffer[]): void {
    this.offers = offers;
    this.chosen = null;
    this.clock = 0;
  }

  /** 고른 카드를 돌려주고 닫는다(알겠다는 표정을 보여 준 뒤). 카드를 받지 않고 넘기면 'skip', 아직이면 null. */
  update(dt: number, tap: Vec2 | null): SkillOffer | 'skip' | null {
    this.clock += dt;
    if (this.chosen) {
      if (this.clock < this.def.decidedSec) return null;
      const done = this.chosen;
      this.close();
      return done;
    }
    if (!tap || this.clock < this.def.pickDelaySec) return null;
    if (this.draft?.canReroll(this.offers) && this.again.hit(tap)) {
      this.show(this.draft.reroll(this.offers));
      this.onReroll();
      return null;
    }
    if (this.skip.hit(tap)) {
      this.close();
      this.onPick();
      return 'skip';
    }
    const i = this.offers.findIndex((_, k) => pointInRect(tap, this.cardRect(k)));
    if (i < 0) return null;
    this.chosen = this.offers[i];
    this.clock = 0;
    this.onPick();
    return null;
  }

  actor(): Actor {
    return { ...this.layout().levelUp.hero, pose: poses[this.chosen ? 'gotIt' : 'think'](this.clock) };
  }

  /** 주인공 둘레를 도는 종이비행기들의 선명함(0~1) */
  get swarm(): number {
    return this.chosen ? 1 : Math.min(1, this.clock * 3);
  }

  render(r: Renderer): void {
    const L = this.layout().levelUp;
    const { type, centerX } = this.layout();
    if (!this.chosen) label(r, this.theme, this.title, centerX, L.titleY, type.heading, { color: this.theme.gold });
    this.mark.render(r, this.actor(), this.clock);
    if (this.chosen) label(r, this.theme, this.text.decided, centerX, L.hintY, type.emphasis);
    else if (this.tip || this.preview) label(r, this.theme, this.tip || this.preview, centerX, L.hintY, type.body, { maxWidth: L.cardW });
    this.slots(r);
    this.bars.render(r, this.draft?.groups ?? []);
    if (!this.chosen && this.draft?.canReroll(this.offers)) this.again.render(r);
    if (!this.chosen) this.skip.render(r);
    const ready = this.chosen !== null || this.clock >= this.def.pickDelaySec;
    this.offers.forEach((o, i) => {
      const faded = !ready || (this.chosen !== null && this.chosen !== o);
      const { rise, sec, gapSec } = L.enter;
      const u = this.chosen ? 1 : clamp((this.clock - i * gapSec) / sec, 0, 1);
      const grow = this.chosen === o ? Math.sin(clamp(this.clock / L.chosen.sec, 0, 1) * Math.PI) * L.chosen.grow : 0;
      const base = this.cardRect(i);
      const at = { x: base.x - grow, y: base.y - grow, w: base.w + grow * 2, h: base.h + grow * 2 };
      r.withAlpha((faded ? (ready ? 0.25 : 0.6) : 1) * u, () => this.card.render(r, { ...at, y: at.y + rise * (1 - u) ** 2 }, this.shape, o, this.chosen === o, this.clock));
    });
  }

  /** 천하제일 기술이 가까우면 얼마나 왔는지, 빌드 스킬이 오르는 카드가 있으면 무엇이 달라지는지 미리 알린다. 여럿이면 번갈아 보여 준다. */
  private get preview(): string {
    const { text } = this;
    const near = this.draft?.toUltimate;
    const top = near ? [`${text.ultimate} ${near.ready}/${near.need}`, ...(near.bossesLeft > 0 ? [text.ultimateAfter.replace('{n}', String(near.bossesLeft))] : [])] : [];
    const lines = this.offers.flatMap(({ ultimate, group: g }) => ultimate ? [`${text.ultimate}: ${ultimate}`] : (g && g.raised > 0 ? [`${g.def.build.name} ${g.raised}${text.stage}: ${g.def.build.stages[g.raised - 1]}`] : []));
    const unique = [...new Set([...top, ...lines])];
    return unique[Math.floor(this.clock / this.layout().levelUp.previewSec) % unique.length] ?? '';
  }

  /** 카드 수에 맞는 카드 모양 */
  private get shape(): CardShape {
    const { card, flatCard, roomy } = this.layout().levelUp;
    return this.offers.length > roomy ? flatCard : card;
  }

  private cardRect(i: number): Rect {
    const L = this.layout().levelUp;
    const { shape } = this;
    return { x: L.cardX, y: L.firstCardY + i * (shape.h + shape.gap), w: L.cardW, h: shape.h };
  }

  /** 지금 가진 스킬. 빈 칸이 몇 개 남았는지도 보인다. */
  private slots(r: Renderer): void {
    const { theme: t } = this;
    const { x, y, size, gap } = this.layout().levelUp.slots;
    this.draft?.slots.forEach((s, i) => {
      const top = y + i * (size + gap);
      if (s) badge(r, t, s.badge, x, top, size, t.navy);
      else r.withAlpha(0.45, () => r.roundRect(x, top, size, size, size * 0.26, t.navy, t.white, 2));
    });
  }
}
