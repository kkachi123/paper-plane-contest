/** 응원 대사와 등장 방식. 대사는 줄만 추가하면 된다. 내용은 더 멀리 날라는 응원과 자신만만한 허풍으로 통일한다. */
export type CheerMood = 'cheer' | 'hype' | 'shock';

export interface CheerCue {
  mood: CheerMood;
  lines: string[];
  /** 값이 클수록 먼저. 더 급한 일이 생기면 말을 끊는다 */
  priority: number;
}

export type CheerEvent = 'start' | 'eliteKilled' | 'boss' | 'bossDefeated' | 'hit' | 'lastHp' | 'crash' | 'evolved' | 'biome' | 'lap' | 'streak';

export const cheer = {
  /** 좌하단에서 혼자 외치는 말 */
  idle: ['더 멀리! 더 멀리!', '날아라아아!', '가즈아!', '아직 한참 더 갈 수 있어!', '바람은 우리 편이야!', '우리 비행기가 천하제일!', '이 정도는 몸풀기지!', '하늘 끝까지 가 보자!'],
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
    start: { mood: 'hype', priority: 1, lines: ['간다! 천하제일!', '제일 멀리 가는 건 우리야!'] },
    streak: { mood: 'hype', priority: 1, lines: ['누구도 날 막을 수 없어!', '길을 비켜라!', '우리 앞을 막지 마!'] },
    biome: { mood: 'hype', priority: 2, lines: ['벌써 여기까지 왔어!', '계속 가! 더 멀리!', '여기도 그냥 지나간다!'] },
    hit: { mood: 'shock', priority: 3, lines: ['괜찮아! 더 날 수 있어!', '버텨! 아직 멀었어!', '이 정도론 안 떨어져!'] },
    eliteKilled: { mood: 'hype', priority: 4, lines: ['덩치만 컸네!', '상대가 안 되지!', '봤지? 이게 천하제일!'] },
    evolved: { mood: 'hype', priority: 5, lines: ['이제 더 멀리 난다!', '더 강해졌다! 가자!'] },
    boss: { mood: 'shock', priority: 6, lines: ['길을 막겠다고? 뚫어!', '저것만 넘으면 돼!', '비켜! 우리가 지나간다!'] },
    bossDefeated: { mood: 'hype', priority: 7, lines: ['누구도 우릴 못 막아!', '길 열렸다! 더 멀리!'] },
    lastHp: { mood: 'shock', priority: 5, lines: ['조금만 더! 힘내!', '여기서 떨어질 순 없어!'] },
    crash: { mood: 'shock', priority: 9, lines: ['안 돼! 더 갈 수 있었는데!', '다음엔 더 멀리 간다!'] },
    lap: { mood: 'hype', priority: 6, lines: ['한 바퀴 돌았다! 한 번 더!'] },
  } satisfies Record<CheerEvent, CheerCue>,
} as const;

export type CheerDef = typeof cheer;
