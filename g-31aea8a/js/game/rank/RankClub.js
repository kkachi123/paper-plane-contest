import { NameRule } from './NameRule.js';
const KEY = 'rank';
/** 이름을 가린 사람들의 계정 번호 */
const HIDDEN = 'rankHidden';
const DAY = 86400000;
/** 랭킹에 참가하고, 새 기록을 올리고, 순위를 받아 온다. 서버에 닿지 않아도 게임은 그대로 돌아간다. */
export class RankClub {
    constructor(board, storage, best, 
    /** 지금 보이는 비행기 모형의 id */
    plane, def, 
    /** 별명을 뽑을 언어 */
    language) {
        this.board = board;
        this.storage = storage;
        this.best = best;
        this.plane = plane;
        this.def = def;
        /** 쓰던 별명이 순위표에서 사라졌다. 다시 참가하면 풀린다 */
        this.lost = false;
        this.sheet = null;
        /** 서버가 받아 주지 않은 거리. 게임을 다시 켤 때까지 또 보내지 않는다 */
        this.refused = 0;
        /** 하나가 끝나야 다음 것을 보낸다 */
        this.line = Promise.resolve();
        this.names = new NameRule(def.names, language);
    }
    /** 참가하지 않았으면 빈 글자 */
    get name() {
        return this.member?.name ?? '';
    }
    /** 별명을 바꾸고 기다리는 날 */
    get renameDays() {
        return this.def.renameDays;
    }
    /** 별명을 또 바꿀 수 있을 때까지 남은 날. 지금 바꿀 수 있으면 0 */
    get renameWait() {
        const since = Date.now() - (this.member?.renamed ?? 0);
        return Math.max(0, Math.ceil(this.def.renameDays - since / DAY));
    }
    join(name) {
        return this.next(async () => {
            const entry = this.entry(name);
            const result = await this.board.join(entry);
            if (result === 'joined') {
                this.keep({ name, sent: entry.meters });
                this.lost = false;
            }
            return result;
        });
    }
    /** 기록은 그대로 두고 별명만 바꾼다. */
    rename(name) {
        return this.next(async () => {
            const result = await this.board.rename(this.name, name);
            const { member } = this;
            if (result === 'renamed' && member)
                this.keep({ ...member, name, renamed: Date.now() });
            else if (result === 'early') {
                // 다른 기기에서 바꾼 때를 받아 온다. 기다릴 날이 없는데 거절했으면 까닭을 모른다
                await this.recognize();
                if (this.renameWait === 0)
                    throw new Error('rename refused');
            }
            else if (result === 'gone')
                this.drop();
            return result;
        });
    }
    /** 이 사람의 이름이 나쁘다고 알리고, 내 순위표에서 가린다. */
    flag(row) {
        return this.next(async () => {
            await this.board.flag(row);
            if (!this.isHidden(row))
                this.storage.set(HIDDEN, [...this.hidden, row.id]);
        });
    }
    isHidden({ id }) {
        return this.hidden.includes(id);
    }
    /** 아직 올리지 못한 최고 기록이 있으면 올리고 그 순위를 돌려준다. 올릴 것이 없거나 닿지 않으면 null */
    report() {
        return this.next(async () => ((await this.push()) ? this.board.placeOf(this.member?.sent ?? 0) : null)).catch(() => null);
    }
    /** 순위표. 닿지 않으면 예외를 던진다. 서버에 내 자리가 없어졌으면 별명도 비운다. */
    load() {
        return this.next(async () => {
            await this.push();
            const old = this.sheet;
            if (old && Date.now() - old.at < this.def.freshSec * 1000)
                return old.value;
            const meters = this.member?.sent ?? 0;
            const [rows, place] = await Promise.all([this.board.top(this.def.top), meters > 0 ? this.board.placeOf(meters) : 0, this.member && this.recognize()]);
            const value = { rows, me: { place, meters } };
            this.sheet = { at: Date.now(), value };
            return value;
        });
    }
    /** 계정이 바뀌었다. 그 계정으로 이미 참가했으면 그 별명을 이어 쓴다. */
    recall() {
        return this.next(() => this.recognize());
    }
    /** 순위표에서 별명과 기록을 지운다. */
    leave() {
        return this.next(async () => {
            if (this.name)
                await this.board.leave(this.name);
            this.keep(null);
        });
    }
    /** 서버에 적힌 내 별명과 거리로 맞춘다. */
    async recognize() {
        const mine = await this.board.mine();
        if (mine)
            this.keep({ name: mine.name, sent: mine.meters, renamed: mine.renamed });
        else
            this.drop();
    }
    drop() {
        if (this.name)
            this.lost = true;
        this.keep(null);
    }
    get hidden() {
        return this.storage.get(HIDDEN, []);
    }
    async push() {
        const { member } = this;
        const meters = this.best.value;
        if (!member || meters <= member.sent || meters === this.refused)
            return false;
        const result = await this.board.submit(this.entry(member.name));
        if (result === 'kept')
            this.keep({ ...member, sent: meters });
        else if (result === 'gone')
            this.drop();
        else
            this.refused = meters;
        return result === 'kept';
    }
    entry(name) {
        const { fastest, freeMeters } = this.def.check;
        const meters = this.best.value;
        // 시간을 적기 전에 세운 기록은 그 거리를 갈 수 있는 가장 짧은 시간으로 본다
        return { name, meters, plane: this.plane(), sec: Math.max(Math.ceil(this.best.sec), Math.ceil((meters - freeMeters) / fastest), 0) };
    }
    get member() {
        return this.storage.get(KEY, null);
    }
    keep(member) {
        this.sheet = null;
        if (member)
            this.storage.set(KEY, member);
        else
            this.storage.remove(KEY);
    }
    next(job) {
        const run = this.line.then(job);
        this.line = run.catch(() => undefined);
        return run;
    }
}
