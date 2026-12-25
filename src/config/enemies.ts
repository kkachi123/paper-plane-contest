import type { EliteDef, EnemyDef } from './types.js';

/** 적 목록. 새 적은 여기에 항목을 추가한다. */
export const enemies: Record<string, EnemyDef> = {
  /** 돌격병: 구겨진 종이공. 곧게 내려온다 */
  paperBall: {
    id: 'paperBall',
    hp: 20,
    speed: 90,
    radius: 16,
    score: 10,
    xp: 1,
    contactDamage: 1,
    move: 'straightDown',
    moveParams: {},
    shape: 'crumpledBall',
  },
  /** 지그재그: 낙서 벌레. 좌우로 흔들리며 내려온다 */
  doodleBug: {
    id: 'doodleBug',
    hp: 40,
    speed: 70,
    radius: 15,
    score: 20,
    xp: 2,
    contactDamage: 1,
    move: 'zigzag',
    moveParams: { amplitude: 48, frequency: 2.4 },
    shape: 'doodleBug',
  },
  /** 포수: 지우개 포탑. 위쪽에 멈춰 기체를 향해 쏘고, 잠시 뒤 내려간다 */
  eraserTurret: {
    id: 'eraserTurret',
    hp: 80,
    speed: 80,
    radius: 18,
    score: 40,
    xp: 4,
    contactDamage: 1,
    move: 'hoverStop',
    moveParams: { stopY: 150, staySec: 7, sway: 18, swayFrequency: 1.2 },
    shape: 'eraser',
    gun: { interval: 1.7, bulletSpeed: 170, damage: 1, radius: 5, shape: 'eraserCrumb', warmupSec: 1.2 },
  },
};

/** 엘리트: 기존 적에 배율만 덧씌운 데이터 항목. */
export const elites: Record<string, EliteDef> = {
  elitePaperBall: { id: 'elitePaperBall', base: 'paperBall', hpMul: 5, radiusMul: 1.6, scoreMul: 5, xpMul: 5 },
  eliteDoodleBug: { id: 'eliteDoodleBug', base: 'doodleBug', hpMul: 5, radiusMul: 1.6, scoreMul: 5, xpMul: 5 },
  eliteEraserTurret: { id: 'eliteEraserTurret', base: 'eraserTurret', hpMul: 5, radiusMul: 1.5, scoreMul: 5, xpMul: 5 },
};
