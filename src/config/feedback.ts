/** 순간을 느리게 해서 묵직하게 만드는 값. scale은 시간 배율(0에 가까울수록 멈춘 듯하다). */
export interface SlowDef {
  sec: number;
  scale: number;
}

/** 손맛 한 묶음: 소리, 진동(ms), 느려짐. */
export interface FeedbackCue {
  sound?: string;
  buzz?: readonly number[];
  slow?: SlowDef;
}

export type FeedbackMoment = 'launch' | 'hit' | 'kill' | 'eliteKill' | 'bossKill' | 'bossWarn' | 'hurt' | 'crash' | 'levelUp' | 'pick' | 'evolve' | 'arrive';

/** 판에서 벌어지는 순간마다 어떤 손맛을 줄지 정한 표. */
export const feedback: Record<FeedbackMoment, FeedbackCue> = {
  launch: { sound: 'launch', buzz: [25] },
  hit: { sound: 'hit' },
  kill: { sound: 'kill' },
  eliteKill: { sound: 'eliteKill', buzz: [45], slow: { sec: 0.09, scale: 0.08 } },
  bossKill: { sound: 'bossKill', buzz: [90, 50, 160], slow: { sec: 0.7, scale: 0.18 } },
  bossWarn: { sound: 'bossWarn', buzz: [60, 80, 60] },
  hurt: { sound: 'hurt', buzz: [70], slow: { sec: 0.1, scale: 0.1 } },
  crash: { sound: 'crash', buzz: [60, 40, 120] },
  levelUp: { sound: 'levelUp', buzz: [20] },
  pick: { sound: 'pick', buzz: [15] },
  evolve: { sound: 'evolve' },
  arrive: { sound: 'arrive' },
};
