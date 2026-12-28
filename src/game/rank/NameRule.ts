import { bannedWords } from '../../config/bannedWords.js';
import type { RankDef } from '../../config/rank.js';

/** 별명을 받을 수 없는 까닭. letters: 쓸 수 없는 글자, banned: 쓸 수 없는 말 */
export type NameFault = 'short' | 'long' | 'letters' | 'banned';

const pick = <T>(list: readonly T[]): T => list[Math.floor(Math.random() * list.length)];
const two = (): string => String(Math.floor(Math.random() * 100)).padStart(2, '0');

/** 별명의 규칙: 뽑기, 직접 쓴 별명 살피기, 숫자 붙이기. 서버도 같은 규칙으로 한 번 더 본다(scripts/rules.mjs). */
export class NameRule {
  constructor(readonly def: RankDef['names']) {}

  /** 별명을 하나 뽑는다. */
  draw(): string {
    const { first, second } = this.def;
    return `${pick(first)} ${pick(second)} ${two()}`;
  }

  /** 게임이 뽑아 준 모양의 별명인지. 직접 쓴 별명에는 띄어쓰기가 없다 */
  isDrawn(name: string): boolean {
    const [first, second, number, ...rest] = name.split(' ');
    return rest.length === 0 && this.def.first.includes(first) && this.def.second.includes(second) && /^\d{2}$/.test(number ?? '');
  }

  /** 직접 쓴 별명에서 받을 수 없는 까닭. 괜찮으면 null */
  fault(name: string): NameFault | null {
    const { typed, first, second } = this.def;
    const soon = this.faultSoon(name);
    if (soon) return soon;
    if (!/^[가-힣a-zA-Z0-9]*$/.test(name)) return 'letters';
    if (name.length < typed.min) return 'short';
    // 뽑은 별명에서 띄어쓰기만 뺀 것은 그 사람인 척하는 이름이다
    if (new RegExp(`^(${first.join('|')})(${second.join('|')})\\d{2}$`).test(name)) return 'banned';
    const letters = name.toLowerCase().replace(/\d/g, '');
    return bannedWords.some((word) => letters.includes(word)) ? 'banned' : null;
  }

  /** 쓰는 도중에 미리 알려 줄 까닭. 아직 다 쓰지 않은 글자(ㅎ)는 봐준다 */
  faultSoon(name: string): NameFault | null {
    if (!/^[가-힣ㄱ-ㅎㅏ-ㅣ\u1100-\u11ffa-zA-Z0-9]*$/.test(name)) return 'letters';
    return name.length > this.def.typed.max ? 'long' : null;
  }

  /** 이미 있는 이름에 숫자를 붙인다. */
  numbered(name: string): string {
    return name.slice(0, this.def.typed.max - 2) + two();
  }
}
