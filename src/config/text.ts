/** 화면에 나오는 문구. 코드에 문자열을 박지 않는다. */
export const text = {
  title: '노트 파일럿',
  version: 'v0.1 프로토타입 (수정 1)',
  howTo: '화면 아무 데나 끌어서 움직이세요',
  howTo2: '사격은 자동이에요',
  start: '시작',
  tuning: '수치 조절',
  diagram: '구조도 보기',
  hp: '체력',
  time: '시간',
  score: '점수',
  gameOver: '게임 오버',
  newBest: '최고 기록!',
  best: '최고',
  kills: '처치',
  survived: '생존',
  retry: '다시 하기',
  toTitle: '처음으로',
  seconds: '초',
  pauseButton: '조절',
  tuningPanel: {
    title: '수치 조절',
    reset: '기본값으로',
    close: '닫기',
    hint: '바꾼 값은 바로 적용되고 이 폰에 저장돼요. 패널이 열려 있는 동안 게임은 멈춰요.',
  },
} as const;

export type TextDef = typeof text;
