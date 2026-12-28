import { crowd as crowdCfg } from '../../config/crowd.js';
import type { Vec2 } from '../../core/math.js';
import type { Renderer } from '../../core/Renderer.js';
import type { GameContext } from '../GameContext.js';
import { Scenery } from '../scenery/Scenery.js';
import { emptyFrame } from '../stage/StageFrame.js';
import { label } from '../view/label.js';
import { SpeechBubble } from '../view/SpeechBubble.js';
import { Crowd } from './Crowd.js';
import { Reactions } from './Reactions.js';

/** 운동장에 모인 아이들 틈에서 주인공이 비행기를 치켜들고 있는 그림과 게임 제목. 로그인 화면과 첫 화면이 함께 쓴다. */
export class TitleYard {
  private readonly scenery = new Scenery();
  private readonly crowd: Crowd;
  private readonly reactions = new Reactions();
  private readonly bubble: SpeechBubble;
  private time = 0;

  constructor(private readonly ctx: GameContext) {
    this.bubble = new SpeechBubble(ctx.config.theme, ctx.layout);
    this.crowd = new Crowd(ctx.config.intro, () => ctx.hangar.model(ctx.closet.lookPlane));
  }

  update(dt: number): void {
    this.time += dt;
    this.reactions.update(dt);
  }

  /** 아이를 톡 건드린다. */
  poke(p: Vec2): void {
    const { hero, crowd } = this.ctx.layout().title;
    const who = this.crowd.at(p, hero, crowd);
    if (who) this.ctx.cues.play(this.reactions.poke(who.id, who.hero ? 'hero' : 'kid', this.crowd.ids(hero, crowd)).cue);
  }

  clear(): void {
    this.reactions.clear();
  }

  /** drop: 제목을 아래로 내리는 거리 */
  render(r: Renderer, drop = 0): void {
    const { config: { theme: t }, stage, text } = this.ctx;
    const { title: L, type, centerX: cx } = this.ctx.layout();
    stage.render({
      ...emptyFrame(this.scenery),
      time: this.time,
      crowd: this.crowd.waiting(this.time, L.hero, L.crowd, this.reactions),
      flock: this.crowd.slipped(L.hero, L.crowd, this.reactions),
    });
    const { title: size } = this.ctx.language.current;
    label(r, t, text.titleTop, cx, L.topY + drop, size.top, { color: t.gold });
    label(r, t, text.titleBottom, cx, L.bottomY + drop, size.bottom);
    text.question.forEach((line, i) => label(r, t, line, cx, L.questionY + drop + i * L.questionGap, type.body));
  }

  /** 아이들의 말. 버튼보다 위에 그린다. news는 아무도 말하지 않을 때 주인공이 하는 말이다. */
  speak(r: Renderer, news = ''): void {
    const { title: L } = this.ctx.layout();
    const speech = this.crowd.speech(L.hero, L.crowd, this.reactions);
    if (news && speech.length === 0) this.bubble.above(r, news, L.hero.x, L.hero.y - L.hero.size * crowdCfg.speechUp);
    for (const s of speech) this.bubble.above(r, s.line, s.x, s.y);
  }
}
