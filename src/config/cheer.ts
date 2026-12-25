/** 응원 대사와 등장 방식. 대사는 줄만 추가하면 된다. */
export type CheerMood = 'cheer' | 'hype' | 'shock';

export interface CheerCue {
  mood: CheerMood;
  lines: string[];
  /** 값이 클수록 먼저. 더 급한 일이 생기면 말을 끊는다 */
  priority: number;
}

export type CheerEvent = 'start' | 'eliteKilled' | 'hit' | 'lastHp' | 'crash' | 'evolved' | 'biome' | 'lap' | 'streak';

export const cheer = {
  /** 좌하단에서 혼자 외치는 말 */
  idle: ['날아라아아!', '가즈아!', '더 멀리!', '팔 빠져도 좋아!', '바람아 불어라!', '엄마 보고 있어?', '종이 한 장의 기적!', '중력은 기분 탓!'],
  idleEverySec: 5,
  idleShowSec: 1.8,
  /** 좌상단에 튀어나와 머무는 시간 */
  popSec: 2.1,
  /** 나오고 들어가는 빠르기(1초에 몇 번): 자리를 옮길 때, 평소 */
  swapSpeed: 9,
  moveSpeed: 5,
  /** 이만큼 연달아 처치하면 신나한다 */
  streakKills: 15,
  /** 비행기가 이 거리 안으로 오면 가리지 않게 숙인다 */
  duckDistance: 80,
  events: {
    start: { mood: 'hype', priority: 1, lines: ['간다! 천하제일!'] },
    streak: { mood: 'hype', priority: 1, lines: ['싹 다 비켜!', '우리 비행기 지나간다!', '길을 터라!'] },
    biome: { mood: 'hype', priority: 2, lines: ['여기 어디야?!', '벌써 여기까지?!', '계속 가!'] },
    hit: { mood: 'shock', priority: 3, lines: ['으악! 구겨졌어!', '아야! 내가 다 아파!', '펴! 얼른 펴!'] },
    eliteKilled: { mood: 'hype', priority: 4, lines: ['선글라스 벗겼다!', '봤어? 방금 봤어?!', '이게 종이의 힘!'] },
    evolved: { mood: 'hype', priority: 5, lines: ['접은 보람이 있다!', '이게 되네?!', '심사위원 보고 있나!'] },
    lastHp: { mood: 'shock', priority: 5, lines: ['안 돼! 너덜너덜해!', '버텨! 테이프 가져올게!'] },
    crash: { mood: 'shock', priority: 9, lines: ['안 돼애애애!', '내 비행기이이!'] },
    lap: { mood: 'shock', priority: 6, lines: ['어? 저거 난데?'] },
  } satisfies Record<CheerEvent, CheerCue>,
} as const;

export type CheerDef = typeof cheer;
