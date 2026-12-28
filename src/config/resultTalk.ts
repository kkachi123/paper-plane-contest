/** 결과 화면에서 주인공이 저절로 하는 말. 감정만 말하고, 수나 이름 같은 정보는 화면 글자가 맡는다. 대사는 줄만 추가하면 된다. */
export type ResultMood = 'outfit' | 'best' | 'tried' | 'topPlace';

export const resultTalk = {
  /** 화면이 열리고 말을 꺼내기까지, 한마디가 떠 있는 시간(초) */
  from: 0.8,
  sec: 4.5,
  /** 새 기록으로 이 순위 안에 들면 이어서 한마디 더 한다 */
  topPlace: 10,
  lines: {
    /** 새 코디나 비행기를 얻었다 */
    outfit: ['오, 나 좀 멋있어지겠는데?'],
    /** 새 기록 */
    best: ['봤지? 이게 나야!', '하늘이 좁다 좁아!'],
    /** 기록을 넘지 못했다 */
    tried: ['바람이 잠깐 봐준 거야!', '다음엔 진짜 간다!'],
    topPlace: ['천하제일이 코앞이다!'],
  } satisfies Record<ResultMood, readonly string[]> as Record<ResultMood, readonly string[]>,
} as const;
