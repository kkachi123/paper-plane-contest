import { crowd } from '../../config/crowd.js';
import type { UiMoment } from '../../config/feedback.js';
import type { IScene } from '../../core/IScene.js';
import type { Rect } from '../../core/math.js';
import type { Renderer } from '../../core/Renderer.js';
import { ButtonGroup } from '../../core/ui/ButtonGroup.js';
import { CanvasButton } from '../../core/ui/CanvasButton.js';
import { poses } from '../character/poses.js';
import { Reactions } from '../crowd/Reactions.js';
import { confetti } from '../fx/confetti.js';
import { FxSystem } from '../fx/FxSystem.js';
import type { GameContext } from '../GameContext.js';
import type { SettledRun } from '../records/RunSettlement.js';
import { Scenery } from '../scenery/Scenery.js';
import { emptyFrame } from '../stage/StageFrame.js';
import { SpeechBubble } from '../view/SpeechBubble.js';
import { ResultView } from '../view/ResultView.js';
import { SceneKeys } from './SceneKeys.js';

/** 이 화면에는 주인공 한 명뿐이다 */
const HERO = 0;

/** 해냈다는 얼굴로 V를 하며 날아간 거리를 보여 준다. */
export class ResultScene implements IScene {
  private readonly scenery = new Scenery();
  private readonly buttons: ButtonGroup<UiMoment>;
  private readonly reactions = new Reactions();
  private readonly bubble: SpeechBubble;
  private readonly resultView: ResultView;
  private result!: SettledRun;
  private time = 0;
  /** 강화소를 처음 알려 주는 중 */
  private showsUpgrade = false;
  private fx!: FxSystem;
  /** 새 기록으로 오른 순위. 서버가 답하기 전이거나 참가하지 않았으면 null */
  private place: number | null = null;

  constructor(private readonly ctx: GameContext) {
    const { layout, text, scenes, upgrades } = ctx;
    this.resultView = new ResultView(ctx.config.theme, text, layout);
    this.bubble = new SpeechBubble(ctx.config.theme, layout);
    this.buttons = new ButtonGroup(ctx.cues)
      .add(new CanvasButton(() => layout().result.retry, text.retry, layout().primaryButton), 'start', () => scenes.change(SceneKeys.play))
      .add(new CanvasButton(() => this.upgradeSpot(), () => (upgrades.anyAffordable ? text.upgrade.buttonReady : text.upgrade.button), () => (upgrades.anyAffordable ? layout().goldButton : layout().secondaryButton)), 'tap', () => scenes.change(SceneKeys.upgrade))
      .add(new CanvasButton(() => layout().result.toTitle, text.toTitle, layout().secondaryButton), 'tap', () => scenes.change(SceneKeys.title));
  }

  enter(data?: unknown): void {
    this.result = data as SettledRun;
    this.ctx.music.play(null);
    this.ctx.cues.play(this.result.isNewBest ? 'record' : 'finish');
    this.time = 0;
    this.showsUpgrade = this.result.gold > 0 && this.ctx.tips.take('upgrade');
    const { config, layout } = this.ctx;
    this.fx = new FxSystem(config.fx, layout().hud.coinTo);
    if (this.result.isNewBest) confetti(this.fx, config.fx, config.world.width);
    this.ctx.input.consumeTap();
    this.askPlace(this.result);
  }

  /** 새 기록을 올리고 순위를 묻는다. 답이 오기 전에 화면을 떠났으면 버린다. */
  private askPlace(run: SettledRun): void {
    this.place = null;
    void this.ctx.rank?.report().then((place) => {
      if (this.result === run) this.place = place;
    });
  }

  exit(): void {
    this.reactions.clear();
  }

  update(dt: number): void {
    this.time += dt;
    this.fx.update(dt);
    const { input } = this.ctx;
    input.consumeDragDelta();
    this.reactions.update(dt);
    const tap = input.consumeTap();
    if (this.buttons.update(tap, input.pressing) || !tap) return;
    const { hero } = this.ctx.layout().result;
    if (Math.abs(tap.x - hero.x) < hero.size * crowd.touchX && tap.y < hero.y && tap.y > hero.y - hero.size * crowd.touchUp) this.ctx.cues.play(this.reactions.poke(HERO, 'winner').cue);
  }

  /** 지금 주인공이 할 말. 할 말이 둘이면 차례로 한다 */
  private get speech(): string {
    const { tip } = this.ctx.layout().result;
    const rank = this.place && this.result.isNewBest ? this.ctx.text.rank.news.replace('{n}', this.place.toLocaleString('ko-KR')) : '';
    return this.time < tip.from ? '' : ([this.news, rank].filter(Boolean)[Math.floor((this.time - tip.from) / tip.sec)] ?? '');
  }

  /** 새로 얻은 코디가 먼저, 없으면 강화소 안내 */
  private get news(): string {
    const { text } = this.ctx;
    const [first, ...rest] = this.result.earned;
    if (!first) return this.showsUpgrade ? text.tips.upgrade : '';
    return text.closet.earned.replace('{name}', first.name) + (rest.length > 0 ? text.closet.more.replace('{n}', String(rest.length)) : '');
  }

  /** 강화소 버튼의 자리. 처음 알려 줄 때는 통통 튄다. */
  private upgradeSpot(): Rect {
    const { upgrade, hop } = this.ctx.layout().result;
    return this.showsUpgrade ? { ...upgrade, y: upgrade.y - Math.abs(Math.sin(this.time * hop.speed)) * hop.px } : upgrade;
  }

  render(r: Renderer): void {
    const { result: L } = this.ctx.layout();
    const res = this.result;
    this.ctx.stage.render({ ...emptyFrame(this.scenery), time: this.time, distance: res.distance, fx: this.fx.list, swarm: res.isNewBest ? 1 : 0, dim: this.ctx.config.theme.resultDim, actor: { ...L.hero, pose: this.reactions.pose(HERO, poses.victory(this.time)) } });
    this.resultView.render(r, res);
    this.buttons.render(r);
    const line = this.reactions.of(HERO)?.line || this.speech;
    if (line) this.bubble.above(r, line, L.hero.x, L.hero.y - L.hero.size * L.speechUp);
  }
}
