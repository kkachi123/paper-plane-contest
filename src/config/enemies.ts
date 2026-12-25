import type { EliteDef, EnemyDef } from './types.js';

/** 적 목록. 새 적은 여기에 항목을 추가한다. */
export const enemies: Record<string, EnemyDef> = {
  /** 돌격병: 비둘기. 앞만 보고 곧게 온다 */
  pigeon: {
    id: 'pigeon',
    hp: 20,
    speed: 90,
    radius: 16,
    xp: 1,
    contactDamage: 1,
    move: 'straightDown',
    moveParams: {},
    shape: 'pigeon',
    scrapColor: '#aebbd0',
  },
  /** 지그재그: 꿀벌. 비틀거리며 온다 */
  bee: {
    id: 'bee',
    hp: 40,
    speed: 70,
    radius: 15,
    xp: 2,
    contactDamage: 1,
    move: 'zigzag',
    moveParams: { amplitude: 48, frequency: 2.4 },
    shape: 'bee',
    scrapColor: '#ffc93c',
  },
  /** 포수: 심술 난 먹구름. 위쪽에 자리 잡고 번개를 쏜다. 쓰러뜨려야만 사라진다 */
  stormCloud: {
    id: 'stormCloud',
    hp: 80,
    speed: 80,
    radius: 18,
    xp: 4,
    contactDamage: 1,
    move: 'hold',
    moveParams: { stopY: 150, sway: 18, swayFrequency: 0.25 },
    shape: 'stormCloud',
    scrapColor: '#7d88a6',
    gun: { interval: 1.7, bulletSpeed: 170, damage: 1, radius: 5, shape: 'lightning', warmupSec: 1.2 },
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
  elitePigeon: { id: 'elitePigeon', base: 'pigeon', hpMul: 5, radiusMul: 1.6, xpMul: 5, move: 'holdCharge', moveParams: eliteCharge },
  eliteBee: { id: 'eliteBee', base: 'bee', hpMul: 5, radiusMul: 1.6, xpMul: 5, move: 'holdCharge', moveParams: eliteCharge },
  eliteStormCloud: {
    id: 'eliteStormCloud',
    base: 'stormCloud',
    hpMul: 5,
    radiusMul: 1.5,
   
    xpMul: 5,
    move: 'hold',
    moveParams: { stopY: 120, sway: 50, swayFrequency: 0.2 },
  },
};
