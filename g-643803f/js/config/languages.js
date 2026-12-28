import { phrases as enPhrases } from './en/phrases.js';
import { text as enText } from './en/text.js';
import { text } from './text.js';
export const languages = [
    { id: 'ko', name: '한국어', text, phrases: null, title: { top: 56, bottom: 56 }, spine: 'stack' },
    { id: 'en', name: 'English', text: enText, phrases: enPhrases, title: { top: 42, bottom: 56 }, spine: 'turn' },
];
/** 고른 적이 없고 기기의 언어도 목록에 없을 때 */
export const otherLanguage = 'en';
