import type { PoseId } from '../game/character/poses.js';
import type { UiMoment } from './feedback.js';

/** 캐릭터를 눌렀을 때의 반응 하나. */
export interface ReactionDef {
  pose: PoseId;
  sec: number;
  /** 소리와 진동 */
  cue: UiMoment;
  lines: readonly string[];
  /** 들고 있던 비행기를 놓친다 */
  throws?: boolean;
}

export type ReactionSet = 'hero' | 'kid' | 'winner';

/** 누를 때마다 목록에서 하나를 고른다. 새 반응은 항목만 추가한다. */
export const reactions: Record<ReactionSet, readonly ReactionDef[]> = {
  /** 첫 화면의 주인공 */
  hero: [
    { pose: 'shock', sec: 1.3, cue: 'pokeYelp', lines: ['깜짝이야!', '누구야!'] },
    { pose: 'tantrum', sec: 1.5, cue: 'pokeGrump', lines: ['집중 깨지잖아!', '지금 폼 잡는 중이야!'] },
    { pose: 'spin', sec: 1.9, cue: 'pokeSpin', lines: ['회전력 추가!', '세상이 돈다…'] },
    { pose: 'topple', sec: 1.8, cue: 'pokeFall', lines: ['일부러 넘어진 거야', '바닥 상태 확인 중'] },
    { pose: 'victory', sec: 1.5, cue: 'pokeBoing', lines: ['사인해 줄까?', '미래의 천하제일!'] },
  ],
  /** 운동장의 아이들 */
  kid: [
    { pose: 'shock', sec: 1.2, cue: 'pokeYelp', lines: ['엄마야!', '으악!', '간지러워!'] },
    { pose: 'topple', sec: 1.8, cue: 'pokeFall', lines: ['꽈당…', '밀지 마!'] },
    { pose: 'early', sec: 2.7, cue: 'pokeThrow', lines: ['앗, 먼저 날아갔다!', '손이 미끄러졌어!'], throws: true },
    { pose: 'spin', sec: 1.9, cue: 'pokeSpin', lines: ['어지러워~', '빙글빙글~'] },
    { pose: 'hype', sec: 1.4, cue: 'pokeBoing', lines: ['나 불렀어?', '내가 1등 할 거야!', '한 번 더!'] },
  ],
  /** 결과 화면의 주인공 */
  winner: [
    { pose: 'hype', sec: 1.4, cue: 'pokeBoing', lines: ['봤어? 봤냐고!', '이게 천하제일!'] },
    { pose: 'spin', sec: 1.9, cue: 'pokeSpin', lines: ['승리의 회전!'] },
    { pose: 'topple', sec: 1.8, cue: 'pokeFall', lines: ['너무 멋있어서 쓰러짐', '잠깐 충전 중'] },
    { pose: 'shock', sec: 1.3, cue: 'pokeYelp', lines: ['아직 신기록 낼 힘 남았어!'] },
  ],
};

/** 짧은 시간 안에 여러 번 누르면 모두가 한꺼번에 반응한다. */
export const pokeStreak = {
  count: 8,
  withinSec: 4,
  /** 다 같이 반응할 때 몇 명마다 한 명이 말하는지. 말풍선이 겹쳐 읽히지 않는 것을 막는다 */
  speakEvery: 6,
  reaction: { pose: 'tantrum', sec: 2, cue: 'pokeGrump', lines: ['그만 눌러!!!'] } satisfies ReactionDef,
} as const;
