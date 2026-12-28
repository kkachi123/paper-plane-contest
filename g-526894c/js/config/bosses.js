import { shot } from './enemies.js';
import { world } from './world.js';
export const boss = {
    warnSec: 1.6,
    brake: 1.4,
    hpScale: 1,
    ladder: [
        { hp: 1100, xp: 20, gold: 25 },
        { hp: 1700, xp: 32, gold: 40 },
        { hp: 2200, xp: 46, gold: 60 },
        { hp: 2900, xp: 64, gold: 85 },
        { hp: 3800, xp: 84, gold: 115 },
        { hp: 5200, xp: 110, gold: 150 },
        { hp: 6800, xp: 20, gold: 25 },
        { hp: 8400, xp: 32, gold: 40 },
        { hp: 10200, xp: 46, gold: 60 },
        { hp: 12500, xp: 64, gold: 85 },
        { hp: 14500, xp: 84, gold: 115 },
        { hp: 16500, xp: 110, gold: 150 },
    ],
    beyond: { every: 6, hpMul: 2.5 },
    together: [
        { x: 0.7, lift: 45, swayMul: 0.4, fireRateMul: 0.75 },
        { x: 0.3, lift: -15, swayMul: 0.4, fireRateMul: 0.75 },
    ],
};
const { width } = world;
const common = {
    // 체력과 보상은 몇 번째로 만나는지로 정한다(boss.ladder)
    hp: 1,
    xp: 0,
    gold: 0,
    speed: 130,
    contactDamage: 1,
    move: 'hold',
    moveParams: { stopY: 178, sway: 80, swayFrequency: 0.13 },
    holds: true,
    tier: 'boss',
    switchSec: 4.2,
    rage: { below: 0.4, rate: 1.45 },
};
/** 경고 후 돌진을 섞는 보스의 움직임 */
const charging = { stopY: 170, sway: 90, swayFrequency: 0.16, chargeEverySec: 4.5, windupSec: 1, chargeSpeed: 420, returnSpeed: 230, bottomMargin: 60 };
/** 풍경 끝을 막아서는 보스. 공격(guns)을 switchSec마다 돌아가며 쓰고, 둘째 단계(config/heat)부터는 새 공격(lateGuns)을 먼저 쓴다. */
const list = [
    {
        ...common, id: 'vaultBoss', name: '뜀틀 대장', radius: 40, shape: 'vault', scrapColor: '#eab066', move: 'holdCharge', moveParams: charging,
        lateGuns: [shot({ shape: 'beanbag', pattern: 'curtain', params: { count: 11, gap: 4, step: 3, width }, interval: 1.5, bulletSpeed: 150 })],
        guns: [
            shot({ shape: 'beanbag', pattern: 'fan', params: { count: 3, spreadDeg: 40 }, interval: 1.5, bulletSpeed: 160 }),
            shot({ shape: 'beanbag', pattern: 'fan', params: { count: 1, spreadDeg: 0 }, burst: { count: 4, gapSec: 0.16 }, interval: 2, bulletSpeed: 200 }),
        ],
    },
    {
        ...common, id: 'pharaohCat', name: '파라오 고양이', radius: 42, shape: 'pharaohCat', scrapColor: '#f2b93b', moveParams: { stopY: 172, sway: 85, swayFrequency: 0.15 },
        lateGuns: [shot({ shape: 'sandBall', pattern: 'bloom', params: { count: 20, turnDeg: 17, slow: 0.65 }, flight: { kind: 'swirl', params: { turnDeg: -75, straightSec: 1.8 } }, interval: 1.2, bulletSpeed: 175 })],
        guns: [
            shot({ shape: 'sandBall', pattern: 'ring', params: { count: 9, turnDeg: 14 }, flight: { kind: 'swirl', params: { turnDeg: 80, straightSec: 1.6 } }, interval: 1.35, bulletSpeed: 140 }),
            shot({ shape: 'bandage', pattern: 'fan', params: { count: 3, spreadDeg: 36 }, burst: { count: 2, gapSec: 0.3 }, interval: 2, bulletSpeed: 165 }),
        ],
    },
    {
        ...common, id: 'queenBee', name: '여왕벌', radius: 40, shape: 'bee', scrapColor: '#ffc93c', moveParams: { stopY: 175, sway: 95, swayFrequency: 0.18 },
        lateGuns: [shot({ shape: 'sting', pattern: 'bloom', params: { count: 16, turnDeg: 11, slow: 0.6 }, interval: 1.5, bulletSpeed: 170 })],
        guns: [
            shot({ shape: 'sting', pattern: 'ring', params: { count: 10, turnDeg: 18 }, interval: 1.5, bulletSpeed: 130 }),
            shot({ shape: 'sting', pattern: 'fan', params: { count: 5, spreadDeg: 70 }, interval: 1.4, bulletSpeed: 160 }),
        ],
    },
    {
        ...common, id: 'bulldogBaker', name: '불도그 제빵사', radius: 43, shape: 'bulldogBaker', scrapColor: '#e8b36a', move: 'holdCharge', moveParams: charging,
        lateGuns: [shot({ shape: 'croissant', pattern: 'fan', params: { count: 7, spreadDeg: 120 }, flight: { kind: 'comeback', params: { turnSec: 1.7 } }, interval: 1.7, bulletSpeed: 430 })],
        guns: [
            shot({ shape: 'croissant', pattern: 'fan', params: { count: 4, spreadDeg: 78 }, flight: { kind: 'comeback', params: { turnSec: 1.8 } }, interval: 1.9, bulletSpeed: 390 }),
            shot({ shape: 'coffeeDrop', pattern: 'fan', params: { count: 5, spreadDeg: 80 }, burst: { count: 2, gapSec: 0.3 }, interval: 2, bulletSpeed: 160 }),
        ],
    },
    {
        ...common, id: 'owlKing', name: '밤샘 부엉이', radius: 42, shape: 'owl', scrapColor: '#a98258', move: 'holdCharge', moveParams: charging,
        lateGuns: [shot({ shape: 'moon', pattern: 'pincer', params: { count: 2, spreadDeg: 16, inset: 14, width }, burst: { count: 3, gapSec: 0.3 }, interval: 1.9, bulletSpeed: 165 })],
        guns: [
            shot({ shape: 'moon', pattern: 'fan', params: { count: 2, spreadDeg: 24 }, burst: { count: 4, gapSec: 0.2 }, interval: 2, bulletSpeed: 185 }),
            shot({ shape: 'moon', pattern: 'fan', params: { count: 7, spreadDeg: 110 }, interval: 1.6, bulletSpeed: 145 }),
        ],
    },
    {
        ...common, id: 'pandaMaster', name: '판다 사부', radius: 45, shape: 'pandaMaster', scrapColor: '#3a4158', moveParams: { stopY: 172, sway: 90, swayFrequency: 0.14 },
        lateGuns: [shot({ shape: 'rocketCracker', pattern: 'fan', params: { count: 3, spreadDeg: 74 }, flight: { kind: 'firework', params: { fuseSec: 1, count: 9, speed: 0.75 }, shape: 'spark' }, interval: 1.7, bulletSpeed: 235 })],
        guns: [
            shot({ shape: 'rocketCracker', pattern: 'fan', params: { count: 2, spreadDeg: 60 }, flight: { kind: 'firework', params: { fuseSec: 1, count: 8, speed: 0.7 }, shape: 'spark' }, interval: 1.8, bulletSpeed: 215 }),
            shot({ shape: 'bambooLeaf', pattern: 'fan', params: { count: 3, spreadDeg: 30 }, burst: { count: 4, gapSec: 0.22 }, interval: 2.2, bulletSpeed: 175 }),
        ],
    },
    {
        ...common, id: 'octopus', name: '왕문어', radius: 46, shape: 'octopus', scrapColor: '#e8705f',
        lateGuns: [shot({ shape: 'inkDrop', pattern: 'twin', params: { count: 3, turnDeg: 13 }, interval: 0.4, bulletSpeed: 135 })],
        guns: [
            shot({ shape: 'inkDrop', pattern: 'ring', params: { count: 4, turnDeg: 13 }, interval: 0.32, bulletSpeed: 135 }),
            shot({ shape: 'inkDrop', pattern: 'fan', params: { count: 5, spreadDeg: 60 }, burst: { count: 2, gapSec: 0.35 }, interval: 2, bulletSpeed: 165 }),
        ],
    },
    {
        ...common, id: 'kangarooBoxer', name: '캥거루 복서', radius: 45, shape: 'kangarooBoxer', scrapColor: '#c98a56', move: 'holdCharge', moveParams: charging,
        lateGuns: [shot({ shape: 'glove', pattern: 'fan', params: { count: 5, spreadDeg: 150 }, flight: { kind: 'bounce', params: { times: 1, width } }, interval: 1.15, bulletSpeed: 215 })],
        guns: [
            shot({ shape: 'glove', pattern: 'fan', params: { count: 2, spreadDeg: 90 }, flight: { kind: 'bounce', params: { times: 1, width } }, burst: { count: 3, gapSec: 0.22 }, interval: 1.9, bulletSpeed: 215 }),
            shot({ shape: 'redRock', pattern: 'fan', params: { count: 6, spreadDeg: 84 }, burst: { count: 2, gapSec: 0.35 }, interval: 2, bulletSpeed: 165 }),
        ],
    },
    {
        ...common, id: 'snowmanKing', name: '눈사람 대장', radius: 46, shape: 'snowman', scrapColor: '#dcebff', move: 'holdCharge', moveParams: charging,
        lateGuns: [shot({ shape: 'icicle', pattern: 'lance', params: { lines: 3, spreadDeg: 50, length: 5, slow: 0.65 }, interval: 1.6, bulletSpeed: 215 })],
        guns: [
            shot({ shape: 'icicle', pattern: 'ring', params: { count: 14, turnDeg: 13 }, interval: 1.6, bulletSpeed: 135 }),
            shot({ shape: 'icicle', pattern: 'fan', params: { count: 3, spreadDeg: 30 }, burst: { count: 3, gapSec: 0.25 }, interval: 2.1, bulletSpeed: 190 }),
        ],
    },
    {
        ...common, id: 'raccoonBoss', name: '너구리 대장', radius: 45, shape: 'raccoonBoss', scrapColor: '#8f9ab0', moveParams: { stopY: 172, sway: 95, swayFrequency: 0.16 },
        lateGuns: [shot({ shape: 'trafficLight', pattern: 'ring', params: { count: 14, turnDeg: 13 }, flight: { kind: 'stopGo', params: { goSec: 0.7, waitSec: 0.6, boost: 1.5 } }, interval: 1.4, bulletSpeed: 185 })],
        guns: [
            shot({ shape: 'trafficLight', pattern: 'fan', params: { count: 7, spreadDeg: 120 }, flight: { kind: 'stopGo', params: { goSec: 0.7, waitSec: 0.6, boost: 1.5 } }, burst: { count: 2, gapSec: 0.4 }, interval: 2.1, bulletSpeed: 185 }),
            shot({ shape: 'canLid', pattern: 'fan', params: { count: 3, spreadDeg: 34 }, burst: { count: 4, gapSec: 0.2 }, interval: 2.1, bulletSpeed: 190 }),
        ],
    },
    {
        ...common, id: 'mothership', name: '외계 모선', radius: 50, shape: 'mothership', scrapColor: '#9ff0d6',
        lateGuns: [shot({ shape: 'plasma', pattern: 'sweep', params: { count: 3, gapDeg: 24, swingDeg: 48, every: 22 }, interval: 0.17, bulletSpeed: 185 })],
        guns: [
            shot({ shape: 'plasma', pattern: 'ring', params: { count: 5, turnDeg: 11 }, interval: 0.3, bulletSpeed: 145 }),
            shot({ shape: 'plasma', pattern: 'fan', params: { count: 9, spreadDeg: 130 }, interval: 1.4, bulletSpeed: 160 }),
            shot({ shape: 'plasma', pattern: 'ring', params: { count: 3, turnDeg: -17 }, interval: 0.24, bulletSpeed: 155 }),
        ],
    },
    {
        ...common, id: 'haetae', name: '해태', radius: 48, shape: 'haetae', scrapColor: '#4fa3b5', move: 'holdCharge', moveParams: charging,
        lateGuns: [shot({ shape: 'spiritFire', pattern: 'fan', params: { count: 5, spreadDeg: 130 }, flight: { kind: 'chase', params: { turnDeg: 70, chaseSec: 1 } }, interval: 1.1, bulletSpeed: 180 })],
        guns: [
            shot({ shape: 'spiritFire', pattern: 'fan', params: { count: 3, spreadDeg: 110 }, flight: { kind: 'chase', params: { turnDeg: 70, chaseSec: 1 } }, burst: { count: 2, gapSec: 0.4 }, interval: 1.9, bulletSpeed: 180 }),
            shot({ shape: 'roofTile', pattern: 'ring', params: { count: 6, turnDeg: 11 }, interval: 0.42, bulletSpeed: 150 }),
        ],
    },
];
export const bosses = Object.fromEntries(list.map((e) => [e.id, e]));
