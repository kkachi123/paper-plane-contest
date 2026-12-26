import { shot } from './enemies.js';
import type { BossRuleDef, EnemyDef } from './types.js';
import { world } from './world.js';

export const boss: BossRuleDef = {
  warnSec: 1.6,
  brake: 1.4,
  hpScale: 1,
  hpPerLap: 2.5,
  together: [
    { x: 0.7, lift: 45, swayMul: 0.4, fireRateMul: 0.75 },
    { x: 0.3, lift: -15, swayMul: 0.4, fireRateMul: 0.75 },
  ],
};

const { width } = world;

const common = {
  speed: 130,
  contactDamage: 1,
  move: 'hold',
  moveParams: { stopY: 178, sway: 80, swayFrequency: 0.13 },
  holds: true,
  tier: 'boss' as const,
  switchSec: 4.2,
  rage: { below: 0.4, rate: 1.45 },
};
/** 경고 후 돌진을 섞는 보스의 움직임 */
const charging = { stopY: 170, sway: 90, swayFrequency: 0.16, chargeEverySec: 4.5, windupSec: 1, chargeSpeed: 420, returnSpeed: 230, bottomMargin: 60 };

/** 풍경 끝을 막아서는 보스. 공격(guns)을 switchSec마다 돌아가며 쓰고, 두 바퀴째부터는 새 공격(lateGuns)을 먼저 쓴다. */
const list: EnemyDef[] = [
  {
    ...common, id: 'pigeonKing', name: '비둘기 대왕', hp: 1100, radius: 40, xp: 20, gold: 25, shape: 'pigeon', scrapColor: '#aebbd0', move: 'holdCharge', moveParams: charging,
    lateGuns: [shot({ shape: 'feather', pattern: 'curtain', params: { count: 11, gap: 4, step: 3, width }, interval: 1.5, bulletSpeed: 150 })],
    guns: [
      shot({ shape: 'feather', pattern: 'fan', params: { count: 3, spreadDeg: 40 }, interval: 1.5, bulletSpeed: 160 }),
      shot({ shape: 'feather', pattern: 'fan', params: { count: 1, spreadDeg: 0 }, burst: { count: 4, gapSec: 0.16 }, interval: 2, bulletSpeed: 200 }),
    ],
  },
  {
    ...common, id: 'queenBee', name: '여왕벌', hp: 1700, radius: 40, xp: 32, gold: 40, shape: 'bee', scrapColor: '#ffc93c', moveParams: { stopY: 175, sway: 95, swayFrequency: 0.18 },
    lateGuns: [shot({ shape: 'sting', pattern: 'bloom', params: { count: 16, turnDeg: 11, slow: 0.6 }, interval: 1.5, bulletSpeed: 170 })],
    guns: [
      shot({ shape: 'sting', pattern: 'ring', params: { count: 10, turnDeg: 18 }, interval: 1.5, bulletSpeed: 130 }),
      shot({ shape: 'sting', pattern: 'fan', params: { count: 5, spreadDeg: 70 }, interval: 1.4, bulletSpeed: 160 }),
    ],
  },
  {
    ...common, id: 'owlKing', name: '밤샘 부엉이', hp: 2200, radius: 42, xp: 46, gold: 60, shape: 'owl', scrapColor: '#a98258', move: 'holdCharge', moveParams: charging,
    lateGuns: [shot({ shape: 'moon', pattern: 'pincer', params: { count: 2, spreadDeg: 16, inset: 14, width }, burst: { count: 3, gapSec: 0.3 }, interval: 1.9, bulletSpeed: 165 })],
    guns: [
      shot({ shape: 'moon', pattern: 'fan', params: { count: 2, spreadDeg: 24 }, burst: { count: 4, gapSec: 0.2 }, interval: 2, bulletSpeed: 185 }),
      shot({ shape: 'moon', pattern: 'fan', params: { count: 7, spreadDeg: 110 }, interval: 1.6, bulletSpeed: 145 }),
    ],
  },
  {
    ...common, id: 'octopus', name: '왕문어', hp: 3100, radius: 46, xp: 64, gold: 85, shape: 'octopus', scrapColor: '#e8705f',
    lateGuns: [shot({ shape: 'inkDrop', pattern: 'twin', params: { count: 3, turnDeg: 13 }, interval: 0.4, bulletSpeed: 135 })],
    guns: [
      shot({ shape: 'inkDrop', pattern: 'ring', params: { count: 4, turnDeg: 13 }, interval: 0.32, bulletSpeed: 135 }),
      shot({ shape: 'inkDrop', pattern: 'fan', params: { count: 5, spreadDeg: 60 }, burst: { count: 2, gapSec: 0.35 }, interval: 2, bulletSpeed: 165 }),
    ],
  },
  {
    ...common, id: 'snowmanKing', name: '눈사람 대장', hp: 4000, radius: 46, xp: 84, gold: 115, shape: 'snowman', scrapColor: '#dcebff', move: 'holdCharge', moveParams: charging,
    lateGuns: [shot({ shape: 'icicle', pattern: 'lance', params: { lines: 3, spreadDeg: 50, length: 5, slow: 0.65 }, interval: 1.6, bulletSpeed: 215 })],
    guns: [
      shot({ shape: 'icicle', pattern: 'ring', params: { count: 14, turnDeg: 13 }, interval: 1.6, bulletSpeed: 135 }),
      shot({ shape: 'icicle', pattern: 'fan', params: { count: 3, spreadDeg: 30 }, burst: { count: 3, gapSec: 0.25 }, interval: 2.1, bulletSpeed: 190 }),
    ],
  },
  {
    ...common, id: 'mothership', name: '외계 모선', hp: 5000, radius: 50, xp: 110, gold: 150, shape: 'mothership', scrapColor: '#9ff0d6',
    lateGuns: [shot({ shape: 'plasma', pattern: 'sweep', params: { count: 3, gapDeg: 24, swingDeg: 48, every: 22 }, interval: 0.17, bulletSpeed: 185 })],
    guns: [
      shot({ shape: 'plasma', pattern: 'ring', params: { count: 5, turnDeg: 11 }, interval: 0.3, bulletSpeed: 145 }),
      shot({ shape: 'plasma', pattern: 'fan', params: { count: 9, spreadDeg: 130 }, interval: 1.4, bulletSpeed: 160 }),
      shot({ shape: 'plasma', pattern: 'ring', params: { count: 3, turnDeg: -17 }, interval: 0.24, bulletSpeed: 155 }),
    ],
  },
];

export const bosses: Record<string, EnemyDef> = Object.fromEntries(list.map((e) => [e.id, e]));
