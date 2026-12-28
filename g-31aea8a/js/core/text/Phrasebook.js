const SLOT = /\{(\d)\}/g;
const literal = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
/** 문구를 낱말집에서 찾아 옮긴다. 자리가 있는 문구가 여럿 맞으면 글자가 더 많이 맞는 것을 쓴다. */
export class Phrasebook {
    constructor(phrases, 
    /** 낱말집의 줄을 쓸 때마다 알린다. 쓰지 않는 줄을 찾는 데 쓴다 */
    onUse = () => { }) {
        this.onUse = onUse;
        this.exact = new Map();
        const patterns = [];
        for (const [from, to] of Object.entries(phrases)) {
            const slots = [...from.matchAll(SLOT)].map((m) => m[1]);
            if (slots.length === 0)
                this.exact.set(from, to);
            else
                patterns.push({ from, shape: new RegExp(`^${from.split(SLOT).map((part, i) => (i % 2 ? '(.+?)' : literal(part))).join('')}$`), slots, to });
        }
        this.patterns = patterns.sort((a, b) => b.from.length - a.from.length);
    }
    /** 옮긴 문구. 낱말집에 없으면 null. 자리에 들어온 말도 낱말집에 있으면 옮긴다 */
    find(from) {
        const same = this.exact.get(from);
        if (same !== undefined) {
            this.onUse(from);
            return same;
        }
        for (const p of this.patterns) {
            const met = p.shape.exec(from);
            if (!met)
                continue;
            this.onUse(p.from);
            return p.to.replace(SLOT, (_, slot) => {
                const inside = met[p.slots.indexOf(slot) + 1];
                return this.find(inside) ?? inside;
            });
        }
        return null;
    }
}
