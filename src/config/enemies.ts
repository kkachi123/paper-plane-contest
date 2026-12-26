import type { EnemyDef, EnemyFireDef, EnemyGunDef } from './types.js';

/** 적의 탄 공통값. 적마다 다른 점만 덧씌운다. */
export const shot = (over: Pick<EnemyGunDef, 'pattern' | 'params' | 'shape'> & Partial<EnemyGunDef>): EnemyGunDef => ({
  interval: 1.8,
  bulletSpeed: 165,
  damage: 1,
  radius: 5,
  warmupSec: 0.9,
  ...over,
});

const rusher = { hp: 20, xp: 1, gold: 1, contactDamage: 1 };
const weaver = { hp: 40, xp: 2, gold: 1, contactDamage: 1 };
const gunner = { hp: 80, speed: 80, xp: 3, gold: 2, contactDamage: 1, move: 'hold', holds: true };

/** 적 목록. 새 적은 항목을 추가하고 config/encounters.ts에서 풍경에 배치한다. */
const list: EnemyDef[] = [
  // 운동장
  { ...rusher, id: 'shuttlecock', name: '셔틀콕', speed: 90, radius: 16, move: 'straightDown', moveParams: {}, shape: 'shuttlecock', scrapColor: '#ffffff' },
  { ...weaver, id: 'dodgeball', name: '피구공', speed: 85, radius: 16, move: 'bounce', moveParams: { sideSpeed: 130 }, shape: 'dodgeball', scrapColor: '#ff8a70' },
  { ...gunner, id: 'gourd', name: '운동회 박', radius: 18, moveParams: { stopY: 150, sway: 18, swayFrequency: 0.25 }, shape: 'gourd', scrapColor: '#ff5d6c', guns: [shot({ shape: 'beanbag', pattern: 'fan', params: { count: 1, spreadDeg: 0 }, interval: 1.7, bulletSpeed: 170 })] },
  // 이집트
  { ...rusher, id: 'scarab', name: '쇠똥구리', speed: 115, radius: 16, move: 'plunge', moveParams: { stopY: 60, waitSec: 0.2, acceleration: 240 }, shape: 'scarab', scrapColor: '#2f9fb0' },
  { ...weaver, id: 'cobra', name: '날개 코브라', speed: 80, radius: 17, move: 'zigzag', moveParams: { amplitude: 75, frequency: 2.1 }, shape: 'cobra', scrapColor: '#5fb36a' },
  { ...gunner, id: 'mummyCat', name: '미라 고양이', radius: 18, moveParams: { stopY: 145, sway: 22, swayFrequency: 0.22 }, shape: 'mummyCat', scrapColor: '#f4ead2', lateGuns: [shot({ shape: 'bandage', pattern: 'fan', params: { count: 4, spreadDeg: 54 }, burst: { count: 2, gapSec: 0.24 }, interval: 2, bulletSpeed: 170 })], guns: [shot({ shape: 'bandage', pattern: 'fan', params: { count: 2, spreadDeg: 20 }, interval: 2.1, bulletSpeed: 155 })] },
  // 들판
  { ...rusher, id: 'ladybug', name: '무당벌레', speed: 95, radius: 15, move: 'chase', moveParams: { sideSpeed: 28 }, shape: 'ladybug', scrapColor: '#ff5a4a' },
  { ...weaver, id: 'bee', name: '꿀벌', speed: 70, radius: 15, move: 'zigzag', moveParams: { amplitude: 48, frequency: 2.4 }, shape: 'bee', scrapColor: '#ffc93c' },
  { ...gunner, id: 'dandelion', name: '민들레', radius: 18, moveParams: { stopY: 140, sway: 26, swayFrequency: 0.2 }, shape: 'dandelion', scrapColor: '#fff3c4', guns: [shot({ shape: 'seed', pattern: 'fan', params: { count: 3, spreadDeg: 44 }, interval: 2.4, bulletSpeed: 135 })] },
  // 파리
  { ...rusher, id: 'baguette', name: '바게트', speed: 120, radius: 16, move: 'plunge', moveParams: { stopY: 80, waitSec: 0.6, acceleration: 380 }, shape: 'baguette', scrapColor: '#e0a254' },
  { ...weaver, id: 'macaron', name: '마카롱', speed: 90, radius: 16, move: 'bounce', moveParams: { sideSpeed: 150 }, shape: 'macaron', scrapColor: '#8fd8c0' },
  { ...gunner, id: 'coffee', name: '커피잔', radius: 18, moveParams: { stopY: 145, sway: 28, swayFrequency: 0.2 }, shape: 'coffee', scrapColor: '#8a5a3a', guns: [shot({ shape: 'coffeeDrop', pattern: 'fan', params: { count: 3, spreadDeg: 34 }, burst: { count: 2, gapSec: 0.22 }, interval: 2.9, bulletSpeed: 145 })] },
  // 숲
  { ...rusher, id: 'pinecone', name: '솔방울', speed: 120, radius: 14, move: 'plunge', moveParams: { stopY: 95, waitSec: 0.7, acceleration: 520 }, shape: 'pinecone', scrapColor: '#a9713f' },
  { ...weaver, id: 'squirrel', name: '날다람쥐', speed: 80, radius: 17, move: 'chase', moveParams: { sideSpeed: 85 }, shape: 'squirrel', scrapColor: '#b98d63' },
  { ...gunner, id: 'owl', name: '부엉이', radius: 19, moveParams: { stopY: 145, sway: 10, swayFrequency: 0.3 }, shape: 'owl', scrapColor: '#a98258', guns: [shot({ shape: 'acorn', pattern: 'fan', params: { count: 1, spreadDeg: 0 }, burst: { count: 3, gapSec: 0.18 }, interval: 2.6, bulletSpeed: 185 })] },
  // 만리장성
  { ...rusher, id: 'dumpling', name: '만두', speed: 110, radius: 16, move: 'chase', moveParams: { sideSpeed: 45 }, shape: 'dumpling', scrapColor: '#fbeed6' },
  { ...weaver, id: 'kite', name: '연', speed: 85, radius: 17, move: 'zigzag', moveParams: { amplitude: 105, frequency: 1.5 }, shape: 'kite', scrapColor: '#ffc93c' },
  { ...gunner, id: 'cracker', name: '폭죽 상자', radius: 18, moveParams: { stopY: 150, sway: 24, swayFrequency: 0.2 }, shape: 'cracker', scrapColor: '#e8483f', guns: [shot({ shape: 'spark', pattern: 'ring', params: { count: 6, turnDeg: 30 }, interval: 2.3, bulletSpeed: 135 })] },
  // 바다
  { ...rusher, id: 'flyingFish', name: '날치', speed: 125, radius: 15, move: 'bounce', moveParams: { sideSpeed: 75 }, shape: 'flyingFish', scrapColor: '#5aa9e6' },
  { ...weaver, id: 'gull', name: '갈매기', speed: 85, radius: 17, move: 'zigzag', moveParams: { amplitude: 95, frequency: 1.7 }, shape: 'gull', scrapColor: '#f4f7fb' },
  { ...gunner, id: 'puffer', name: '복어', radius: 18, moveParams: { stopY: 150, sway: 30, swayFrequency: 0.18 }, shape: 'puffer', scrapColor: '#ffd866', guns: [shot({ shape: 'spike', pattern: 'ring', params: { count: 8, turnDeg: 22 }, interval: 2.7, bulletSpeed: 125 })] },
  // 호주
  { ...rusher, id: 'parrot', name: '앵무새', speed: 125, radius: 16, move: 'plunge', moveParams: { stopY: 110, waitSec: 0.5, acceleration: 560 }, shape: 'parrot', scrapColor: '#3fa45a' },
  { ...weaver, id: 'boomerang', name: '부메랑', speed: 95, radius: 17, move: 'zigzag', moveParams: { amplitude: 120, frequency: 1.5 }, shape: 'boomerang', scrapColor: '#c9793a' },
  { ...gunner, id: 'koala', name: '코알라', radius: 19, moveParams: { stopY: 148, sway: 12, swayFrequency: 0.2 }, shape: 'koala', scrapColor: '#a9b4c9', guns: [shot({ shape: 'eucalyptus', pattern: 'fan', params: { count: 3, spreadDeg: 46 }, burst: { count: 2, gapSec: 0.28 }, interval: 2.5, bulletSpeed: 150 })] },
  // 눈 내리는 설산
  { ...rusher, id: 'snowball', name: '눈덩이', speed: 130, radius: 17, move: 'plunge', moveParams: { stopY: 60, waitSec: 0.2, acceleration: 260 }, shape: 'snowball', scrapColor: '#e6f1ff' },
  { ...weaver, id: 'penguin', name: '펭귄', speed: 105, radius: 16, move: 'bounce', moveParams: { sideSpeed: 175 }, shape: 'penguin', scrapColor: '#3f4d70' },
  { ...gunner, id: 'snowman', name: '눈사람', radius: 19, moveParams: { stopY: 145, sway: 14, swayFrequency: 0.22 }, shape: 'snowman', scrapColor: '#dcebff', guns: [shot({ shape: 'snowball', pattern: 'fan', params: { count: 2, spreadDeg: 26 }, burst: { count: 2, gapSec: 0.3 }, interval: 2.5, bulletSpeed: 160 })] },
  // 뉴욕
  { ...rusher, id: 'taxi', name: '노란 택시', speed: 140, radius: 17, move: 'plunge', moveParams: { stopY: 70, waitSec: 0.35, acceleration: 460 }, shape: 'taxi', scrapColor: '#ffc629' },
  { ...weaver, id: 'donut', name: '도넛', speed: 105, radius: 16, move: 'bounce', moveParams: { sideSpeed: 195 }, shape: 'donut', scrapColor: '#ff9fc0' },
  { ...gunner, id: 'hotdog', name: '핫도그', radius: 18, moveParams: { stopY: 145, sway: 32, swayFrequency: 0.2 }, shape: 'hotdog', scrapColor: '#d4553c', guns: [shot({ shape: 'mustard', pattern: 'fan', params: { count: 2, spreadDeg: 18 }, burst: { count: 4, gapSec: 0.16 }, interval: 2.5, bulletSpeed: 175 })] },
  // 우주
  { ...rusher, id: 'meteor', name: '운석', speed: 150, radius: 16, move: 'plunge', moveParams: { stopY: 50, waitSec: 0.1, acceleration: 420 }, shape: 'meteor', scrapColor: '#8d7fa6' },
  { ...weaver, id: 'ufo', name: '비행접시', speed: 95, radius: 17, move: 'hop', moveParams: { everySec: 0.9, reach: 120, dashSpeed: 420 }, shape: 'ufo', scrapColor: '#9ff0d6' },
  { ...gunner, id: 'satellite', name: '고장 난 위성', radius: 18, moveParams: { stopY: 140, sway: 36, swayFrequency: 0.15 }, shape: 'satellite', scrapColor: '#6f9be0', guns: [shot({ shape: 'nut', pattern: 'ring', params: { count: 3, turnDeg: 23 }, interval: 0.55, bulletSpeed: 130 })] },
  // 서울
  { ...rusher, id: 'fishBread', name: '붕어빵', speed: 145, radius: 16, move: 'bounce', moveParams: { sideSpeed: 95 }, shape: 'fishBread', scrapColor: '#dc9a48' },
  { ...weaver, id: 'magpie', name: '까치', speed: 100, radius: 17, move: 'hop', moveParams: { everySec: 0.8, reach: 130, dashSpeed: 440 }, shape: 'magpie', scrapColor: '#2b3350' },
  { ...gunner, id: 'riceCakeCup', name: '떡볶이', radius: 18, moveParams: { stopY: 148, sway: 26, swayFrequency: 0.2 }, shape: 'riceCakeCup', scrapColor: '#e8483f', guns: [shot({ shape: 'riceCake', pattern: 'fan', params: { count: 4, spreadDeg: 60 }, interval: 1.5, bulletSpeed: 165 })] },
];

export const enemies: Record<string, EnemyDef> = Object.fromEntries(list.map((e) => [e.id, e]));

export const enemyFire: EnemyFireDef = { intervalScale: 1, bulletSpeedScale: 1, chargeSec: 0.45 };
