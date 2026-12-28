/** 순위표에 올리는 기록. */
export interface RankEntry {
  name: string;
  meters: number;
  /** 그 거리를 나는 데 걸린 시간(초) */
  sec: number;
  /** 비행기 모형의 id */
  plane: string;
}

/** 순위표의 한 줄. */
export interface RankRow {
  name: string;
  meters: number;
  plane: string;
  mine: boolean;
}

/** taken: 이미 있는 이름이다 */
export type JoinResult = 'joined' | 'taken';
/** refused: 서버가 기록을 받아 주지 않았다. gone: 순위표에 내 자리가 없어졌다 */
export type SubmitResult = 'kept' | 'refused' | 'gone';

/** 순위표의 계약. 게임은 이것만 알고, 어느 서버인지는 모른다. 닿지 않으면 모두 예외를 던진다. */
export interface IRankBoard {
  join(entry: RankEntry): Promise<JoinResult>;
  /** 이미 참가한 사람의 새 기록 */
  submit(entry: RankEntry): Promise<SubmitResult>;
  /** 멀리 간 순서로 count명 */
  top(count: number): Promise<RankRow[]>;
  /** 이 거리의 순위. 나보다 멀리 간 사람의 수 + 1 */
  placeOf(meters: number): Promise<number>;
  /** 이 계정이 이미 올려 둔 것. 없으면 null */
  mine(): Promise<Pick<RankRow, 'name' | 'meters'> | null>;
  /** 이름과 기록을 서버에서 지운다 */
  leave(name: string): Promise<void>;
}
