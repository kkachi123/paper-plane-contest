/** 씬 이름. 문자열 오타를 막기 위해 한곳에 둔다. */
export const SceneKeys = {
  login: 'login',
  title: 'title',
  play: 'play',
  result: 'result',
  upgrade: 'upgrade',
  closet: 'closet',
  dex: 'dex',
} as const;

/** 꾸미기와 강화소를 오갈 때 건네는 것: 고른 채로 보여 줄 비행기의 id. 비행기와 능력은 한 짝이라 id도 같다. */
export interface PlaneVisit {
  plane: string;
}
