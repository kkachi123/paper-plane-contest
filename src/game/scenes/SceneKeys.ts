/** 씬 이름. 문자열 오타를 막기 위해 한곳에 둔다. */
export const SceneKeys = {
  title: 'title',
  play: 'play',
  result: 'result',
} as const;

export interface RunResult {
  meters: number;
  /** 결과 화면 배경을 이어 그릴 거리(px) */
  distance: number;
  time: number;
  kills: number;
  level: number;
  /** 마지막 비행기 이름 */
  plane: string;
  skills: { name: string; level: number }[];
}
