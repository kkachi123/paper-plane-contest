import { AccountGone } from './ICloud.js';
const KEY = 'cloud';
/** 내용이 같은지만 알면 되는 짧은 표시(FNV-1a를 두 벌) */
const sumOf = (s) => {
    let a = 0x811c9dc5;
    let b = 0x01000193;
    for (let i = 0; i < s.length; i++) {
        const c = s.charCodeAt(i);
        a = Math.imul(a ^ c, 0x01000193);
        b = Math.imul(b ^ c, 0x85ebca6b);
    }
    return `${s.length}.${(a >>> 0).toString(36)}.${(b >>> 0).toString(36)}`;
};
const wait = (sec) => new Promise((done) => setTimeout(() => done(null), sec * 1000));
/** 구글을 이어 붙인 사람의 저장을 서버와 맞춘다. 기기에 먼저 저장하고 서버에는 뒤따라 올리므로, 닿지 않아도 게임은 그대로 돌아간다. */
export class SaveKeeper {
    constructor(saves, account, box, def, 
    /** 날고 있는 동안에는 올리지 않는다 */
    busy) {
        this.saves = saves;
        this.account = account;
        this.box = box;
        this.def = def;
        this.busy = busy;
        this.state = 'offline';
        /** 서버에 다른 기기의 새 저장이 있다. 고르거나 불러올 때까지 올리지 않는다 */
        this.waiting = null;
        /** 이번에 게임을 켠 뒤로 서버의 저장을 본 적이 있다 */
        this.seen = false;
        this.line = Promise.resolve();
        box.onChange = () => this.later();
    }
    /** 게임을 켤 때, 저장을 읽기 전에 부른다. 서버의 것이 더 새것이면 바꿔 둔다. 바꿨으면 true */
    async open() {
        if (!this.account.isGoogle)
            return false;
        const late = Symbol('late');
        const theirs = await Promise.race([this.saves.read().catch((e) => (this.gone(e), late)), wait(this.def.openSec).then(() => late)]);
        if (typeof theirs === 'symbol')
            return false;
        this.compare(theirs);
        if (!this.waiting || !this.isClean)
            return false;
        this.take(this.waiting);
        return true;
    }
    /** 아직 올리지 않은 것이 없다. */
    get isClean() {
        return sumOf(this.box.pack()) === this.mark.sum;
    }
    /** 지금 바로 맞춘다. 서버와 같아졌으면 true */
    flush() {
        clearTimeout(this.timer);
        const run = this.line.then(() => this.sync());
        this.line = run;
        return run;
    }
    /** 서버의 것으로 바꾼다. 게임을 다시 열어야 한다. */
    take(theirs) {
        this.waiting = null;
        this.box.unpack(theirs.data);
        this.mark = { rev: theirs.rev, sum: sumOf(this.box.pack()) };
    }
    /** 이 기기의 것을 쓴다. 서버에 있던 것(없으면 null)은 덮어쓴다. */
    overwrite(theirs) {
        this.waiting = null;
        this.mark = { rev: theirs?.rev ?? 0, sum: '' };
        this.seen = true;
        return this.flush();
    }
    later() {
        clearTimeout(this.timer);
        if (this.account.isGoogle)
            this.timer = setTimeout(() => (this.busy() ? this.later() : void this.flush()), this.def.quietSec * 1000);
    }
    async sync() {
        if (!this.account.isGoogle)
            return false;
        try {
            if (!this.seen)
                this.compare(await this.saves.read());
            // 다른 기기가 막 올렸으면 한 번 더 견주어 본다
            for (let tries = 0; tries < 2; tries++) {
                if (this.waiting || !this.seen)
                    return false;
                const data = this.box.pack();
                const sum = sumOf(data);
                const { mark } = this;
                if (sum === mark.sum)
                    return this.settle('kept');
                this.state = 'sending';
                this.mark = { ...mark, sent: sum };
                const rev = mark.rev + 1;
                if ((await this.saves.write({ rev, form: this.def.form, data })) === 'kept') {
                    this.mark = { rev, sum };
                    return this.settle('kept');
                }
                this.compare(await this.saves.read());
            }
            return this.settle('offline');
        }
        catch (e) {
            // 올렸는데 답만 못 받았을 수 있다. 다음에는 서버의 것부터 본다
            this.seen = false;
            this.gone(e);
            return this.settle('offline');
        }
    }
    /** 서버의 것과 견준다. 다른 기기가 올린 새것이면 waiting에 둔다. */
    compare(theirs) {
        const { mark } = this;
        if (theirs && theirs.form > this.def.form) {
            this.state = 'old';
            this.seen = false;
            return;
        }
        this.seen = true;
        if (!theirs) {
            this.mark = { rev: 0, sum: '' };
            return;
        }
        if (theirs.rev === mark.rev)
            return;
        const sum = sumOf(theirs.data);
        if (sum === mark.sent || sum === sumOf(this.box.pack()))
            this.mark = { rev: theirs.rev, sum };
        else
            this.waiting = theirs;
    }
    settle(state) {
        if (this.state !== 'old')
            this.state = state;
        return state === 'kept';
    }
    /** 다른 기기에서 계정을 지웠으면, 이 기기는 게스트로 이어 간다. */
    gone(e) {
        if (e instanceof AccountGone)
            this.account.forget();
    }
    get mark() {
        return this.box.get(KEY, { rev: 0, sum: '' });
    }
    set mark(mark) {
        this.box.set(KEY, mark);
    }
}
