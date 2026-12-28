import { pokeStreak, reactions } from '../../config/reactions.js';
import { poses } from '../character/poses.js';
/** 누른 캐릭터가 저마다 무엇을 하고 있는지 기억한다. 누구를 눌렀는지와 어떻게 그릴지는 부르는 쪽이 정한다. */
export class Reactions {
    constructor(random = Math.random) {
        this.random = random;
        this.active = new Map();
        this.last = new Map();
        this.pokes = [];
        this.clock = 0;
    }
    /** 누른 캐릭터의 반응을 시작하고 돌려준다. 같은 반응은 연달아 나오지 않는다. everyone은 연타했을 때 함께 반응할 캐릭터들. */
    poke(id, set, everyone = [id]) {
        this.pokes = [...this.pokes.filter((t) => this.clock - t < pokeStreak.withinSec), this.clock];
        if (this.pokes.length >= pokeStreak.count) {
            this.pokes = [];
            everyone.forEach((each, i) => this.start(each, pokeStreak.reaction, each === id || i % pokeStreak.speakEvery === 0));
            return pokeStreak.reaction;
        }
        const def = this.pick(reactions[set].filter((d) => d !== this.last.get(set)));
        this.last.set(set, def);
        this.start(id, def);
        return def;
    }
    update(dt) {
        this.clock += dt;
        for (const [id, r] of this.active) {
            r.time += dt;
            if (r.time >= r.def.sec)
                this.active.delete(id);
        }
    }
    of(id) {
        return this.active.get(id);
    }
    /** 반응 중이면 그 자세, 아니면 평소 자세. */
    pose(id, usual) {
        const r = this.active.get(id);
        return r ? poses[r.def.pose](r.time) : usual;
    }
    clear() {
        this.active.clear();
        this.pokes = [];
    }
    start(id, def, speaks = true) {
        this.active.set(id, { def, line: speaks ? this.pick(def.lines) : '', time: 0 });
    }
    pick(list) {
        return list[Math.floor(this.random() * list.length)];
    }
}
