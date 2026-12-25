/** 화면이 바뀔 때 종이 한 장이 쓸고 지나가는 시간(초)과 생김새. */
export const transition = { cover: 0.22, reveal: 0.28 } as const;

export const curtainLook = {
  /** 종이 끝의 기울기(높이 1px마다 옆으로 밀리는 정도) */
  slant: 0.35,
  line: '#cfe0f0',
  lineGap: 34,
  margin: '#ff9fae',
  /** 접힌 끝자락의 폭과 색 */
  fold: 26,
  foldColor: '#dfe8f2',
} as const;
