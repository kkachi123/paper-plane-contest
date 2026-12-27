import type { ClosetItem } from '../../config/closet.js';
import type { UiMoment } from '../../config/feedback.js';
import type { Vec2 } from '../../core/math.js';
import type { Renderer } from '../../core/Renderer.js';
import { ButtonGroup } from '../../core/ui/ButtonGroup.js';
import { CanvasButton } from '../../core/ui/CanvasButton.js';
import { FxSystem } from '../fx/FxSystem.js';
import type { GameContext } from '../GameContext.js';
import { drawBursts } from '../stage/EffectView.js';
import type { Actor } from '../stage/StageFrame.js';
import { pageDots } from '../view/pageDots.js';
import { PickGrid } from '../view/PickGrid.js';
import { RaiseShow } from '../view/RaiseShow.js';
import { AbilityView } from './AbilityView.js';
import type { IUpgradePage } from './IUpgradePage.js';

/** 특수 능력: 비행기를 얻으면 열리는 능력 가운데 하나를 골라 쓰고, 골드로 키운다. 비행기의 모습은 꾸미기에서 따로 고른다. */
export class AbilityPage implements IUpgradePage {
  readonly covering = false;
  private readonly raiseButton: ButtonGroup<UiMoment>;
  private readonly grid: PickGrid;
  private readonly fx: FxSystem;
  private readonly show: RaiseShow;
  private readonly view: AbilityView;
  private picked: ClosetItem;

  constructor(private readonly ctx: GameContext) {
    const { layout, text, closet, hangar, config } = ctx;
    this.picked = closet.plane;
    this.fx = new FxSystem(config.fx, layout().upgrade.gold);
    this.show = new RaiseShow(this.fx, config.fx, config.world.width);
    this.view = new AbilityView(ctx, this.show);
    this.grid = new PickGrid(() => layout().upgrade.ability.tile, layout().closet.pager);
    this.raiseButton = new ButtonGroup(ctx.cues).add(new CanvasButton(() => layout().upgrade.ability.raise, text.upgrade.raise, () => (hangar.canRaise(closet.plane) ? layout().goldButton : layout().mutedButton)), 'bought', () => this.raise());
  }

  get hasNews(): boolean {
    return this.ctx.closet.newAbilities.length > 0;
  }

  open(): void {
    const list = this.ctx.closet.list('plane');
    this.picked = this.ctx.closet.plane;
    this.grid.open(list.length, list.indexOf(this.picked));
  }

  close(): void {
    this.show.stop();
    this.fx.list.length = 0;
    this.ctx.closet.markAbilitiesSeen();
  }

  update(dt: number, tap: Vec2 | null): void {
    const { input, cues } = this.ctx;
    this.show.update(dt);
    this.fx.update(dt);
    if (this.grid.update(dt, input)) cues.play('step');
    if (this.canGrow && this.raiseButton.update(tap, input.pressing)) return;
    if (tap) this.pick(tap);
  }

  /** 가진 능력을 보고 있고 더 키울 수 있다. 가진 것은 누르는 순간 쓰므로 보고 있는 것이 곧 쓰는 것이다. */
  private get canGrow(): boolean {
    const { closet, hangar } = this.ctx;
    return this.picked === closet.plane && hangar.next(closet.plane) !== null;
  }

  private pick(tap: Vec2): void {
    const { closet, cues } = this.ctx;
    const item = closet.list('plane')[this.grid.at(tap)];
    if (!item) return;
    if (item !== this.picked) this.show.stop();
    this.picked = item;
    if (item === closet.plane) cues.play('tap');
    else cues.play(closet.wear(item) ? 'wear' : 'step');
  }

  private raise(): UiMoment {
    const { hangar, closet: { plane } } = this.ctx;
    if (!hangar.raise(plane)) return 'deny';
    const grand = !hangar.next(plane);
    this.show.start({ at: this.view.badgeAt, grand });
    return grand ? 'enhanceGrand' : 'bought';
  }

  actor(): Actor | null {
    return null;
  }

  render(r: Renderer): void {
    const { closet, config: { theme }, layout } = this.ctx;
    const { upgrade: { ability: L }, centerX } = layout();
    const news = closet.newAbilities;
    closet.list('plane').forEach((item, i) => {
      const at = this.grid.rect(i);
      if (at && item.slot === 'plane') this.view.tile(r, at, item, { picked: item === this.picked, worn: item === closet.plane }, news.includes(item));
    });
    if (this.grid.pages > 1) pageDots(r, theme, this.grid.pages, this.grid.page, { ...L.dots, x: centerX });
    if (this.picked.slot === 'plane') this.view.info(r, this.picked);
    if (this.canGrow) this.raiseButton.render(r);
    drawBursts(r.ctx, this.fx.list);
  }
}
