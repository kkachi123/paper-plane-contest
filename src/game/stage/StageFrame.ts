import type { Outfit } from '../../config/crowd.js';
import type { FlairDef } from '../../config/flairs.js';
import type { Vec2 } from '../../core/math.js';
import type { Pose } from '../character/poses.js';
import type { Enemy } from '../entities/Enemy.js';
import type { Projectile } from '../entities/Projectile.js';
import type { Fx, ScreenFx } from '../fx/FxSystem.js';
import type { ActiveItem, Balloon } from '../systems/ItemSystem.js';
import type { Scenery } from '../scenery/Scenery.js';

/** 비행기 하나의 지금 모습. */
export interface PlaneLook {
  model: string;
  x: number;
  y: number;
  /** 좌우 기울기와 앞뒤 숙임(-1~1) */
  bank: number;
  climb: number;
  /** 옆으로 구르는 각도(라디안) */
  roll: number;
  /** 떠 있는 높이의 변화. 0이면 제 높이, -1이면 땅 */
  lift: number;
  scale: number;
  visible: boolean;
  /** 종이 색(없으면 흰 종이) */
  tint?: string;
  /** 레벨이 올라 덧붙은 부품 수 */
  parts?: number;
  /** 능력을 키워 화려해진 모습 */
  flair?: FlairDef;
  alpha?: number;
}

/** 캐릭터 한 명을 어디에 어떤 자세로 세울지. y는 발 위치, size는 머리 반지름(px). */
export interface Actor {
  x: number;
  y: number;
  size: number;
  pose: Pose;
  /** 없으면 주인공의 옷차림 */
  outfit?: Outfit;
  /** 오른손에 든 비행기 모형 id와 종이 색 */
  holding?: string;
  paper?: string;
  podium?: boolean;
}

/** 무대가 한 장을 그리는 데 필요한 전부. 씬이 채우고 무대는 읽기만 한다. */
export interface StageFrame {
  time: number;
  distance: number;
  scenery: Scenery;
  /** 땅에 서 있는 사람들(먼 사람부터) */
  crowd: readonly Actor[];
  /** 다른 아이들의 비행기와 분신 */
  flock: readonly PlaneLook[];
  plane: PlaneLook | null;
  enemies: readonly Enemy[];
  projectiles: readonly Projectile[];
  orbs: readonly Vec2[];
  /** 내려오는 아이템 풍선 */
  balloon: Balloon | null;
  /** 비행기에 이어지고 있는 아이템 효과 */
  boons: readonly ActiveItem[];
  fx: readonly Fx[];
  /** 화면 흔들림, 붉은 가장자리, 하얀 번쩍임 */
  screen: ScreenFx;
  /** 스치는 바람의 세기(0~1) */
  wind: number;
  /** 최고 속도에 견준 지금 빠르기(0~1). 클수록 땅과 바람이 길게 흐른다 */
  rush: number;
  /** 무대를 어둡게 덮는 정도(0~1). 캐릭터는 덮지 않는다 */
  dim: number;
  /** 주인공(actor) 둘레를 도는 종이비행기들의 선명함(0~1). 레벨업과 최고 기록 */
  swarm: number;
  /** 화면에 붙어 있는 주인공(응원, 고민, 결과). 비행 중에는 적과 탄이 그 위에 그려진다 */
  actor: Actor | null;
}

/** 무대 화면. 씬은 이 계약만 알고 어떻게 그리는지는 모른다. */
export interface IStageView {
  resize(cssW: number, cssH: number, logicalH: number): void;
  render(frame: StageFrame): void;
}

export const calmScreen: ScreenFx = { shake: 0, edge: 0, white: 0, goldPop: 0 };

/** 아무도 없는 무대. 씬은 필요한 칸만 덮어쓴다. */
export const emptyFrame = (scenery: Scenery): StageFrame => ({
  time: 0, distance: 0, scenery, crowd: [], flock: [], plane: null, enemies: [], projectiles: [], orbs: [], balloon: null, boons: [], fx: [], screen: calmScreen, wind: 0, rush: 0, dim: 0, swarm: 0, actor: null,
});
