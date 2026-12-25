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
  /** 포수: 지우개 포탑. 위쪽에 자리 잡고 기체를 향해 쏜다. 쓰러뜨려야만 사라진다 */
  eraserTurret: {
    id: 'eraserTurret',
    hp: 80,
    speed: 80,
    radius: 18,
    score: 40,
    xp: 4,
    contactDamage: 1,
    move: 'hold',
    moveParams: { stopY: 150, sway: 18, swayFrequency: 0.25 },
    shape: 'eraser',
    gun: { interval: 1.7, bulletSpeed: 170, damage: 1, radius: 5, shape: 'eraserCrumb', warmupSec: 1.2 },
    holds: true,
  },
};

/** 쏘지 않는 엘리트의 움직임: 위쪽에서 좌우로 오가다 주기적으로 경고 후 돌진. 두 엘리트가 같은 값을 쓴다. */
export const eliteCharge: Record<string, number> = {
  stopY: 130,
  sway: 70,
  swayFrequency: 0.3,
  chargeEverySec: 3.5,
  windupSec: 0.7,
  chargeSpeed: 380,
  returnSpeed: 170,
  bottomMargin: 40,
};

/** 엘리트: 기존 적에 배율을 덧씌우고, 아래로 지나가지 않는 이동으로 바꾼 데이터 항목. */
export const elites: Record<string, EliteDef> = {
  elitePaperBall: { id: 'elitePaperBall', base: 'paperBall', hpMul: 5, radiusMul: 1.6, scoreMul: 5, xpMul: 5, move: 'holdCharge', moveParams: eliteCharge },
  eliteDoodleBug: { id: 'eliteDoodleBug', base: 'doodleBug', hpMul: 5, radiusMul: 1.6, scoreMul: 5, xpMul: 5, move: 'holdCharge', moveParams: eliteCharge },
  eliteEraserTurret: {
    id: 'eliteEraserTurret',
    base: 'eraserTurret',
    hpMul: 5,
    radiusMul: 1.5,
    scoreMul: 5,
    xpMul: 5,
    move: 'hold',
    moveParams: { stopY: 120, sway: 50, swayFrequency: 0.2 },
  },
};
