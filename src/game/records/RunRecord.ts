/** 보스 하나를 이긴 순간의 기록. */
export interface BossRecord {
  /** 던진 뒤 여기까지 걸린 비행 시간(초). 카드를 고르는 동안은 세지 않는다 */
  sec: number;
  /** 던진 뒤 여기까지 맞은 횟수 */
  hits: number;
  /** 이 보스와 싸우는 동안 맞은 횟수 */
  fightHits: number;
}

/** 한 판 동안 이긴 보스들의 기록. n번째 칸이 n + 1번째로 만난 보스다. 한 맵에 둘이 나와도 한 칸이다. */
export interface RunRecord {
  bosses: readonly BossRecord[];
}

export const emptyRecord: RunRecord = { bosses: [] };
