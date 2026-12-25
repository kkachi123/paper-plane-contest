import type { Vec2 } from '../../core/math.js';
import type { Pose } from '../character/poses.js';
import type { Enemy } from '../entities/Enemy.js';
import type { Projectile } from '../entities/Projectile.js';
import type { Fx } from '../fx/FxSystem.js';
import type { Scenery } from '../scenery/Scenery.js';

/** 비행기의 지금 모습. */
export interface PlaneLook {
  model: string;
  x: number;
  y: number;
  /** 좌우 기울기와 앞뒤 숙임(-1~1) */
  bank: number;
  climb: number;
  /** 옆으로 구르는 각도(라디안) */
  roll: number;
  /** 게임 평면에서 떠 있는 높이(음수면 땅으로) */
  lift: number;
  scale: number;
  visible: boolean;
}

/** 캐릭터 한 명을 어디에 어떤 자세로 세울지. y는 발 위치, size는 머리 반지름(px). */
export interface Actor {
  x: number;
  y: number;
  size: number;
  pose: Pose;
  /** 오른손에 든 비행기 모형 id */
  holding?: string;
  podium?: boolean;
}

/** 무대가 한 장을 그리는 데 필요한 전부. 씬이 채우고 무대는 읽기만 한다. */
export interface StageFrame {
  time: number;
  distance: number;
  scenery: Scenery;
  plane: PlaneLook | null;
  enemies: readonly Enemy[];
  projectiles: readonly Projectile[];
  orbs: readonly Vec2[];
  fx: readonly Fx[];
  shake: number;
  /** 무대를 어둡게 덮는 정도(0~1). 캐릭터는 덮지 않는다 */
  dim: number;
  actor: Actor | null;
}

/** 무대 화면. 씬은 이 계약만 알고 three.js는 모른다. */
export interface IStageView {
  resize(cssW: number, cssH: number, logicalH: number): void;
  render(frame: StageFrame): void;
}

/** 아무도 없는 무대. 씬은 필요한 칸만 덮어쓴다. */
export const emptyFrame = (scenery: Scenery): StageFrame => ({
  time: 0, distance: 0, scenery, plane: null, enemies: [], projectiles: [], orbs: [], fx: [], shake: 0, dim: 0, actor: null,
});
