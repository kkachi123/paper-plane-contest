import { bannedWords } from '../../config/bannedWords.js';
const pick = (list) => list[Math.floor(Math.random() * list.length)];
const two = () => String(Math.floor(Math.random() * 100)).padStart(2, '0');
/** 별명의 규칙: 뽑기, 직접 쓴 별명 살피기, 숫자 붙이기. 서버도 같은 규칙으로 한 번 더 본다(scripts/rules.mjs). */
export class NameRule {
    /** language: 별명을 뽑을 언어. 알아보는 일은 모든 언어로 한다 */
    constructor(def, language) {
        this.def = def;
        this.language = language;
        this.joined = this.sets.map(({ first, second }) => new RegExp(`^(${first.join('|')})(${second.join('|')})\\d{2}$`, 'i'));
    }
    get sets() {
        return Object.values(this.def.drawn);
    }
    /** 별명을 하나 뽑는다. */
    draw() {
        const { first, second } = this.def.drawn[this.language()];
        return `${pick(first)} ${pick(second)} ${two()}`;
    }
    /** 게임이 뽑아 준 모양의 별명인지. 직접 쓴 별명에는 띄어쓰기가 없다 */
    isDrawn(name) {
        const [first, second, number, ...rest] = name.split(' ');
        return rest.length === 0 && this.sets.some((s) => s.first.includes(first) && s.second.includes(second)) && /^\d{2}$/.test(number ?? '');
    }
    /** 직접 쓴 별명에서 받을 수 없는 까닭. 괜찮으면 null */
    fault(name) {
        const soon = this.faultSoon(name);
        if (soon)
            return soon;
        if (!/^[가-힣a-zA-Z0-9]*$/.test(name))
            return 'letters';
        if (name.length < this.def.typed.min)
            return 'short';
        // 뽑은 별명에서 띄어쓰기만 뺀 것은 그 사람인 척하는 이름이다
        if (this.joined.some((shape) => shape.test(name)))
            return 'banned';
        const letters = name.toLowerCase().replace(/\d/g, '');
        return bannedWords.some((word) => letters.includes(word)) ? 'banned' : null;
    }
    /** 쓰는 도중에 미리 알려 줄 까닭. 아직 다 쓰지 않은 글자(ㅎ)는 봐준다 */
    faultSoon(name) {
        if (!/^[가-힣ㄱ-ㅎㅏ-ㅣ\u1100-\u11ffa-zA-Z0-9]*$/.test(name))
            return 'letters';
        return name.length > this.def.typed.max ? 'long' : null;
    }
    /** 이미 있는 이름에 숫자를 붙인다. */
    numbered(name) {
        return name.slice(0, this.def.typed.max - 2) + two();
    }
}
