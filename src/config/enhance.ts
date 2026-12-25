import type { UiMoment } from './feedback.js';
import type { PoseId } from '../game/character/poses.js';
import type { ShowKind } from './types.js';

/** 연출 중의 한 순간: 소리와 함께 불꽃이 튀고, 화면이 울리고, 글자가 튀어나온다. */
export interface BeatDef {
  at: number;
  cue: UiMoment;
  /** 튀는 조각 수와 화면 흔들림 */
  sparks: number;
  shake: number;
  word?: string;
}

/** 구간마다의 강화 연출. 시간은 초. */
export interface ShowDef {
  /** 몸풀기부터 완성까지 */
  sec: number;
  /** 결과가 나오기 전에 숨죽이는 시간. 어려운 구간일수록 길다 */
  holdSec: number;
  beats: readonly BeatDef[];
  /** 그동안 주인공의 자세 */
  pose: PoseId;
  /** 성공했을 때 터지는 별과 색종이 */
  stars: number;
  confetti: boolean;
  failWord: string;
}

export const shows: Record<ShowKind, ShowDef> = {
  /** 종이 접기: 착착 접고 꾹 누른다 */
  fold: {
    sec: 1.25, holdSec: 0.25, pose: 'think', stars: 8, confetti: false, failWord: '구깃…',
    beats: [
      { at: 0.3, cue: 'fold', sparks: 0, shake: 0, word: '착' },
      { at: 0.62, cue: 'fold', sparks: 0, shake: 0, word: '착' },
      { at: 1.08, cue: 'press', sparks: 6, shake: 0.4, word: '꾹!' },
    ],
  },
  /** 종이인데 깡깡: 모루에 올려 망치로 두들긴다 */
  hammer: {
    sec: 1.65, holdSec: 0.45, pose: 'tantrum', stars: 14, confetti: false, failWord: '납작…',
    beats: [
      { at: 0.4, cue: 'clang', sparks: 12, shake: 0.7, word: '깡!' },
      { at: 0.86, cue: 'clang', sparks: 14, shake: 0.9, word: '깡!' },
      { at: 1.36, cue: 'clang', sparks: 22, shake: 1.4, word: '까앙!!' },
      { at: 1.65, cue: 'suspense', sparks: 0, shake: 0 },
    ],
  },
  /** 부품 합체: 종이 장갑과 부스터가 날아와 철컥철컥 붙는다 */
  parts: {
    sec: 2.1, holdSec: 0.7, pose: 'cheer', stars: 22, confetti: true, failWord: '와르르…',
    beats: [
      { at: 0.45, cue: 'clank', sparks: 10, shake: 0.6, word: '철컥!' },
      { at: 0.85, cue: 'clank', sparks: 10, shake: 0.6, word: '철컥!' },
      { at: 1.25, cue: 'clank', sparks: 12, shake: 0.8, word: '철컥!' },
      { at: 1.8, cue: 'clang', sparks: 24, shake: 1.4, word: '합체!!' },
      { at: 2.1, cue: 'suspense', sparks: 0, shake: 0 },
    ],
  },
  /** 최종 합체: 화면을 덮을 만큼 과하게 붙고 이름을 외친다 */
  fusion: {
    sec: 3.3, holdSec: 1.1, pose: 'hype', stars: 40, confetti: true, failWord: '와장창…',
    beats: [
      { at: 0.4, cue: 'clank', sparks: 10, shake: 0.6 },
      { at: 0.7, cue: 'clank', sparks: 10, shake: 0.7 },
      { at: 0.96, cue: 'clank', sparks: 12, shake: 0.8 },
      { at: 1.2, cue: 'clank', sparks: 14, shake: 0.9 },
      { at: 1.6, cue: 'clang', sparks: 18, shake: 1.2, word: '천' },
      { at: 1.95, cue: 'clang', sparks: 18, shake: 1.3, word: '하' },
      { at: 2.3, cue: 'clang', sparks: 20, shake: 1.4, word: '제' },
      { at: 2.65, cue: 'clang', sparks: 30, shake: 1.9, word: '일!!' },
      { at: 3.3, cue: 'suspense', sparks: 0, shake: 0 },
    ],
  },
};

export const enhance = {
  /** 결과가 나온 뒤 버튼이 눌리기 시작할 때까지. 실수로 넘기는 것을 막는다 */
  buttonsSec: 0.35,
  /** 숨죽이는 동안 떨리는 폭(px) */
  tremble: 2.4,
  /** 튀어나온 글자가 떠 있는 시간 */
  wordSec: 0.45,
  spark: { speed: 260, size: 4, sec: 0.35 },
  dim: 0.86,
} as const;
