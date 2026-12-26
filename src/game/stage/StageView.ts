import { look } from '../../config/look.js';
import type { Outfit } from '../../config/crowd.js';
import type { GameConfig } from '../../config/types.js';
import { drawCharacter } from './CharacterView.js';
import { drawBursts, EffectView } from './EffectView.js';
import { EnemyView } from './EnemyView.js';
import { drawAura, drawBalloon } from './ItemView.js';
import { LandView } from './LandView.js';
import { PlaneView } from './PlaneView.js';
import { drawScreenFx } from './ScreenFxView.js';
import type { IStageView, StageFrame } from './StageFrame.js';
import { enterMap, tidySprites, type G } from './sprites.js';
import { drawSwarm } from './SwarmView.js';
import { drawWind } from './wind.js';

/** 위에서 내려다본 2D 무대. 부품들을 정해진 순서로 겹쳐 그린다: 땅 → 사람 → 돌진 예고 → 내 탄 → 적 → 아이템 풍선 → 비행기 → 적의 탄 → 화면 전체 효과. */
export class StageView implements IStageView {
  private readonly g: G;
  private readonly land: LandView;
  private readonly plane = new PlaneView();
  private readonly enemies = new EnemyView();
  private readonly effects: EffectView;
  private readonly w: number;
  private h: number;
  private scale = 1;
  /** 지금 그리는 곳이 몇 번째 맵인지 */
  private section = 0;

  constructor(
    private readonly canvas: HTMLCanvasElement,
    private readonly config: GameConfig,
    /** 주인공의 지금 옷차림 */
    private readonly heroOutfit: () => Outfit,
  ) {
    const g = canvas.getContext('2d', { alpha: false });
    if (!g) throw new Error('Canvas 2D is not supported');
    this.g = g;
    this.w = config.world.width;
    this.h = config.world.minHeight;
    this.land = new LandView(this.w, config.stage);
    this.effects = new EffectView(config.shots, config.stage);
  }

  /** 지나간 맵의 그림을 지운다 */
  private tidy(f: StageFrame): void {
    const section = f.scenery.section(f.distance);
    if (section !== this.section) enterMap();
    this.section = section;
    tidySprites();
  }

  resize(cssW: number, cssH: number, logicalH: number): void {
    const dpr = Math.min(window.devicePixelRatio || 1, look.maxDpr);
    this.canvas.width = Math.floor(cssW * dpr);
    this.canvas.height = Math.floor(cssH * dpr);
    this.scale = this.canvas.width / this.w;
    this.h = logicalH;
  }

  render(f: StageFrame): void {
    this.tidy(f);
    const { g, plane, enemies, effects } = this;
    const hero = this.heroOutfit();
    const k = f.screen.shake * look.shakePx;
    g.setTransform(this.scale, 0, 0, this.scale, Math.sin(f.time * 71) * k * this.scale, Math.cos(f.time * 83) * k * this.scale);
    this.land.render(g, f.scenery, f.distance, this.h, f.time, f.rush);
    for (const a of f.crowd) drawCharacter(g, a, hero);
    if (f.wind > 0) drawWind(g, f.time, f.distance, f.wind, f.rush, this.w, this.h);
    if (f.actor && f.dim === 0) drawCharacter(g, f.actor, hero);

    enemies.lanes(g, f.enemies);
    const shade = f.scenery.shadow(f.distance + this.h / 2);
    enemies.shadows(g, f.enemies, shade);
    for (const p of f.flock) plane.shadow(g, p, look.flock.scale, shade);
    if (f.plane) plane.shadow(g, f.plane, look.plane.scale, shade);
    for (const p of f.flock) plane.small(g, p);
    // 내 스킬은 모두 적 아래에 그린다
    if (f.plane) effects.orbs(g, f.orbs, f.plane);
    effects.mine(g, f.projectiles);
    drawBursts(g, f.fx, true);
    enemies.render(g, f.enemies, f.time);
    if (f.balloon) drawBalloon(g, f.balloon, f.time);
    if (f.plane) {
      drawAura(g, f.plane, f.boons, f.time);
      plane.main(g, f.plane, f.time);
    }
    else plane.hide();
    drawBursts(g, f.fx, false);
    effects.gathers(g, f.enemies);
    effects.hostile(g, f.projectiles);
    drawScreenFx(g, f.screen, this.w, this.h);

    if (f.dim === 0) return;
    g.globalAlpha = f.dim;
    g.fillStyle = this.config.theme.curtain;
    g.fillRect(-look.shakePx, -look.shakePx, this.w + look.shakePx * 2, this.h + look.shakePx * 2);
    g.globalAlpha = 1;
    if (!f.actor) return;
    if (f.swarm > 0) drawSwarm(g, f.actor, f.swarm, f.time, 'back');
    drawCharacter(g, f.actor, hero);
    if (f.swarm > 0) drawSwarm(g, f.actor, f.swarm, f.time, 'front');
  }
}
