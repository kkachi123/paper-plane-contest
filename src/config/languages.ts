import type { Phrases } from '../core/text/Phrasebook.js';
import { phrases as enPhrases } from './en/phrases.js';
import { text as enText } from './en/text.js';
import { text, type TextDef } from './text.js';

/** 언어 하나. 새 언어는 문구(text)와 낱말집(phrases)을 만들고 여기에 항목을 추가한다. 빠진 문구가 있으면 빌드할 때 알려 준다. */
export interface LanguageDef {
  /** 언어 부호. 기기가 알려 주는 언어(ko-KR)의 앞부분과 견준다 */
  id: string;
  /** 고르는 버튼에 적는 이름. 언제나 그 언어로 적는다 */
  name: string;
  /** 버튼과 안내처럼 화면에 적는 문구 */
  text: TextDef;
  /** 몬스터 이름, 스킬 설명, 대사처럼 데이터에 적힌 문구를 옮기는 낱말집. 원래 언어에는 없다 */
  phrases: Phrases | null;
  /** 첫 화면에 적는 제목 두 줄의 글자 크기 */
  title: { top: number; bottom: number };
  /** 책등에 이름을 적는 방법. stack: 한 글자씩 세로로 쌓기, turn: 옆으로 눕혀 적기 */
  spine: 'stack' | 'turn';
}

export const languages: readonly LanguageDef[] = [
  { id: 'ko', name: '한국어', text, phrases: null, title: { top: 56, bottom: 56 }, spine: 'stack' },
  { id: 'en', name: 'English', text: enText, phrases: enPhrases, title: { top: 42, bottom: 56 }, spine: 'turn' },
];

/** 고른 적이 없고 기기의 언어도 목록에 없을 때 */
export const otherLanguage = 'en';
