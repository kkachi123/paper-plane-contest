/** 씬 이름. 문자열 오타를 막기 위해 한곳에 둔다. */
export const SceneKeys = {
  title: 'title',
  play: 'play',
  result: 'result',
} as const;

export interface RunResult {
  score: number;
  time: number;
  kills: number;
  level: number;
  skills: { name: string; level: number }[];
}
