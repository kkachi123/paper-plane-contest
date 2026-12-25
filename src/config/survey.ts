/** 설문 문항. kind가 score면 1~5점, choice면 고르기, memo면 자유 입력. */
export interface SurveyQuestion {
  id: string;
  kind: 'score' | 'choice' | 'memo';
  label: string;
  ask: string;
  choices?: string[];
}

const scores = ['1', '2', '3', '4', '5'];

export const survey: SurveyQuestion[] = [
  { id: 'control', kind: 'score', label: '조작감', ask: '원하는 대로 움직여졌나요?', choices: scores },
  { id: 'choice', kind: 'score', label: '고르는 재미', ask: '스킬을 고를 때 고민되고 설렜나요?', choices: scores },
  { id: 'again', kind: 'score', label: '한 판 더', ask: '떨어졌을 때 바로 다시 하고 싶었나요?', choices: scores },
  { id: 'unique', kind: 'score', label: '차별점', ask: '비슷한 게임 대신 이걸 할 이유가 있나요?', choices: scores },
  { id: 'left', kind: 'choice', label: '남은 마음', ask: '끝낼 때 더 하고 싶은 마음이 남았나요?', choices: ['예', '아니오, 지루해서 그만둠'] },
  { id: 'memo', kind: 'memo', label: '한 줄 메모', ask: '남기고 싶은 말(선택)' },
];

/** 판정에 쓰는 기준값. */
export const reportRules = {
  /** 이 시간 안에 다시 시작하면 바로 재시작으로 센다(초) */
  quickRestartSec: 10,
  /** 이 시간 안에 이어 가면 쉬지 않고 이어서 한 판으로 센다(초) */
  streakSec: 60,
  topCauses: 5,
} as const;
