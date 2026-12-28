import { look } from './look.js';
export const hit = {
    enemyFlashSec: 0.08,
    playerBlinkSec: 0.12,
    playerBlinkAlpha: 0.4,
    bossChill: 0.5,
    bossEntrySec: 1.5,
};
export const fx = {
    kill: {
        normal: { scraps: 8, rings: 1, puffs: 4, stars: 0, shake: 0 },
        elite: { scraps: 24, rings: 2, puffs: 8, stars: 6, shake: 1 },
        boss: { scraps: 70, rings: 4, puffs: 14, stars: 12, shake: 1.8 },
    },
    bossBlast: { pops: 7, gapSec: 0.12, spread: 58, white: 0.75 },
    confetti: { count: 60, colors: ['#ff5d73', '#ffcf3f', '#4fb8e8', '#7ed08a', '#c79bf0', '#ffffff'], size: 9, sec: 2.6 },
    bossWarn: { edge: 0.8, times: 3, gapSec: 0.5 },
    bossArriveShake: 0.9,
    hurt: { scraps: 10, edge: 1 },
    evolve: { glow: 95, swirl: 10, swirlSec: 1.1, rings: 3, stars: 12, white: 0.6, shake: 0.6 },
    dash: { ring: 74, streaks: 12 },
    shield: 46,
    blast: { puffs: 12, stars: 8, shake: 1.5, white: 0.25 },
    gust: { rings: 4, streaks: 18, color: '#a5f3d6', shake: 0.4 },
    dashWave: { rings: 3, streaks: 22, color: '#8cc8ff', shake: 1.1 },
    /** 아이템을 잡음: 고리와 별. 방패가 막음: 막이 깨지는 조각 */
    item: { ring: 78, stars: 8, streaks: 14 },
    guard: { rings: 3, streaks: 20, color: '#4fb8e8', shake: 0.8, reach: 110 },
    /** 불사조가 다시 일어남: 물결과 흩날리는 깃털 */
    revive: { rings: 5, streaks: 0, color: '#ffb02e', shake: 1.4, reach: 260, feathers: 44, featherColors: ['#ffd23f', '#ff9a3c', '#e25fb8', '#ffffff'] },
    splashes: {
        ice: { color: '#3a9bee', light: '#d6f1ff', drops: 7, dropSize: 6, dropKind: 'scrap', sec: 0.34 },
        water: { color: '#27b3e6', light: '#c9f4ff', drops: 12, dropSize: 4, dropKind: 'spark', sec: 0.4 },
        rain: { color: '#1f9fe0', light: '#ffffff', drops: 6, dropSize: 5, dropKind: 'spark', sec: 0.32, over: true },
    },
    ultimate: { white: 0.45, shake: 1.2, ring: 170, color: '#ffd23f' },
    /** 눈보라: 비스듬히 몰아치는 눈 줄기와 군데군데 피는 눈꽃 */
    blizzard: { gapSec: 0.05, flakes: 2, flakeSize: 46, streaks: 5, speed: 900, color: '#ffffff' },
    zap: { width: 4.2, sec: 0.34, glow: 15, color: '#ffe14d', edge: '#6a4df0', sparks: 6, sparkSpeed: 190, sparkSec: 0.32 },
    aim: { gap: 7, width: 3.5, sec: 0.16, color: '#ffffff', full: '#ffd23f' },
    frost: { size: 46, sec: 0.55, color: '#3a9bee', mist: 5 },
    /** 로켓 돌진 동안 화면을 스치는 줄기: 간격(초), 한 번에 나오는 수, 빠르기(px/s), 길이 */
    /** 기세가 오르면 단계 색 고리와 바람, 꺾이면 꺼진 불꽃에서 나는 연기 */
    momentum: { ring: 58, ringPerStage: 18, streaks: 8, streaksPerStage: 5, smoke: 9, smokeSize: 9, smokeColor: '#8894a6', smokeSec: 0.6 },
    surge: { gapSec: 0.04, streaks: 2, speed: 1500, size: 11, sec: 0.5, colors: ['#ffffff', '#ffd98a'] },
    /** 폭죽: 터지는 횟수와 간격, 불꽃 줄기 수, 퍼지는 크기 */
    firework: { pops: 7, gapSec: 0.07, streaks: 18, reach: 120, white: 0.35, shake: 1.2, colors: ['#ff8fc7', '#ffcf3f', '#4fb8e8', '#7ed08a', '#c79bf0'] },
    coinFly: { scatterSec: 0.3, pull: 26, reach: 16 },
    edgeFade: 1.7,
    whiteFade: 2.4,
    goldPopFade: 6,
    /** 쏠 때 비행기 앞의 섬광 */
    muzzle: { glow: 22, flare: 15, sec: 0.08, ahead: 20 },
    /** 맞을 때: 번짐, 고리, 탄이 온 쪽으로 튀는 불꽃. 한꺼번에 max개까지만 보여 적을 덮지 않는다 */
    hit: { max: 4, glow: 24, glowSec: 0.12, ring: 19, ringSec: 0.2, streaks: 6, streakSpeed: 210, streakSize: 4, streakSec: 0.24, spread: 2.2 },
    /** 화면에 이만큼 쌓이면 명중 불꽃을 줄인다(느려지는 것을 막는다) */
    busy: 220,
    spark: '#ffb02e',
    smoke: '#5b6474',
    paper: '#ffffff',
    coin: '#ffcf3f',
    maxCoins: 9,
    shakeFade: 3,
    hitShake: 0.8,
};
/** 보기 편하게 조절하는 값. */
export const stage = {
    veil: 0.3,
    dangerScale: 1.5,
};
/** 구르듯 도는 탄이 1px 날아가는 동안 도는 각도 */
const SPIN = 0.045;
const hostile = (art, light, spin = 0) => ({ color: look.colors.danger, light, size: 1, tail: 58, art, spin });
/** 탄 모양 목록. 무기와 스킬은 id로 고른다. 빨강은 적의 탄에만 쓴다. */
export const shots = {
    paperShot: { color: '#ff8a00', light: '#ffe08a', size: 1, tail: 42, fades: true },
    pierceShot: { color: '#0aa38c', light: '#b6f7e6', size: 1, tail: 50, fades: true },
    spear: { color: '#0a9aa3', light: '#d9fffb', size: 1.1, tail: 60, figure: 'spear', fades: true },
    focusShot: { color: '#e08a00', light: '#fff6c8', size: 1.1, tail: 58, fades: true },
    shard: { color: '#ffb300', light: '#fff0b0', size: 0.72, tail: 28, fades: true },
    bomb: { color: '#ff7a1a', light: '#ffe9a8', size: 2.5, tail: 96 },
    missile: { color: '#7a4be0', light: '#dccbff', size: 1.05, tail: 44, figure: 'missile' },
    iceShot: { color: '#2f8fe8', light: '#d6f1ff', size: 0.95, tail: 38, figure: 'crystal', fades: true },
    snowShot: { color: '#2f8fe8', light: '#d6f1ff', size: 1.15, tail: 42, figure: 'crystal', fades: true },
    flake: { color: '#3a9bee', light: '#ffffff', size: 1, tail: 0, figure: 'flake', spin: 0.03, fades: true },
    boomerang: { color: '#f07a12', light: '#ffe08a', size: 1.2, tail: 84, figure: 'blade', spin: 0.045 },
    tornado: { color: '#17a596', light: '#dffaf4', size: 1, tail: 0, figure: 'tornado' },
    orbShot: { color: '#1f9ae8', light: '#d9f5ff', size: 1.1, tail: 60, figure: 'orb' },
    typhoon: { color: '#4a66ea', light: '#d3dcff', size: 1.7, tail: 160, figure: 'gale', spin: 0.035 },
    hailstone: { color: '#2f8fe8', light: '#d6f1ff', size: 1, tail: 46, figure: 'hail' },
    rainCloud: { color: '#5b7390', light: '#a8e0ff', size: 1, tail: 0, figure: 'cloud' },
    slash: { color: '#7a4be0', light: '#efe6ff', size: 1, tail: 0, figure: 'slash' },
    waterBalloon: { color: '#27b3e6', light: '#d9f8ff', size: 1, tail: 30, figure: 'balloon' },
    fleetPlane: { color: '#ff8a00', light: '#ffffff', size: 1, tail: 70, figure: 'fleet' },
    greatSword: { color: '#7a4be0', light: '#ffffff', size: 1, tail: 0, figure: 'sword' },
    // 적의 탄: 머리 그림(art)과 꼬리 심의 색만 다르고, 빨간 테두리와 꼬리는 모두 같다
    beanbag: hostile('beanbag', '#ffd1d8', SPIN),
    seed: hostile('seed', '#ffffff'),
    sting: hostile('sting', '#ffd766'),
    acorn: hostile('acorn', '#f2c48a', SPIN),
    moon: hostile('moon', '#fff0a8', SPIN),
    spike: hostile('spike', '#ffe59a'),
    inkDrop: hostile('inkDrop', '#b9a9f0'),
    snowball: hostile('snowball', '#ffffff', SPIN),
    icicle: hostile('icicle', '#bfe8ff'),
    nut: hostile('nut', '#d5deea', SPIN),
    bandage: hostile('bandage', '#fff6e0', SPIN),
    sandBall: hostile('sandBall', '#ffe3a8', SPIN),
    coffeeDrop: hostile('coffeeDrop', '#d9b08c'),
    croissant: hostile('croissant', '#ffd99a', SPIN),
    spark: hostile('spark', '#fff0a0', SPIN),
    rocketCracker: hostile('rocketCracker', '#ffd24a'),
    bambooLeaf: hostile('bambooLeaf', '#c8efb0'),
    eucalyptus: hostile('eucalyptus', '#c4ecd2'),
    glove: hostile('glove', '#ffb0a6'),
    redRock: hostile('redRock', '#f2b08e', SPIN),
    mustard: hostile('mustard', '#ffe58a'),
    trafficLight: hostile('trafficLight', '#c5cfe2'),
    canLid: hostile('canLid', '#dbe4f0', SPIN),
    riceCake: hostile('riceCake', '#ffc9b4'),
    spiritFire: hostile('spiritFire', '#b8ecff'),
    roofTile: hostile('roofTile', '#c3cde0', SPIN),
    plasma: hostile('plasma', '#a6f5d6', SPIN),
};
