const KEY = 'rank';
const pick = (list) => list[Math.floor(Math.random() * list.length)];
/** 랭킹에 참가하고, 새 기록을 올리고, 순위를 받아 온다. 서버에 닿지 않아도 게임은 그대로 돌아간다. */
export class RankClub {
    constructor(board, storage, best, 
    /** 지금 보이는 비행기 모형의 id */
    plane, def) {
        this.board = board;
        this.storage = storage;
        this.best = best;
        this.plane = plane;
        this.def = def;
        this.sheet = null;
        /** 서버가 받아 주지 않은 거리. 게임을 다시 켤 때까지 또 보내지 않는다 */
        this.refused = 0;
        /** 하나가 끝나야 다음 것을 보낸다 */
        this.line = Promise.resolve();
    }
    /** 참가하지 않았으면 빈 글자 */
    get name() {
        return this.member?.name ?? '';
    }
    /** 별명을 하나 뽑는다. */
    draw() {
        const { first, second } = this.def.names;
        return `${pick(first)} ${pick(second)} ${String(Math.floor(Math.random() * 100)).padStart(2, '0')}`;
    }
    join(name) {
        return this.next(async () => {
            const entry = this.entry(name);
            const result = await this.board.join(entry);
            if (result === 'joined')
                this.keep({ name, sent: entry.meters });
            return result;
        });
    }
    /** 아직 올리지 못한 최고 기록이 있으면 올리고 그 순위를 돌려준다. 올릴 것이 없거나 닿지 않으면 null */
    report() {
        return this.next(async () => ((await this.push()) ? this.board.placeOf(this.member?.sent ?? 0) : null)).catch(() => null);
    }
    /** 순위표. 닿지 않으면 예외를 던진다. */
    load() {
        return this.next(async () => {
            await this.push();
            const old = this.sheet;
            if (old && Date.now() - old.at < this.def.freshSec * 1000)
                return old.value;
            const meters = this.member?.sent ?? 0;
            const [rows, place] = await Promise.all([this.board.top(this.def.top), meters > 0 ? this.board.placeOf(meters) : 0]);
            const value = { rows, me: { place, meters } };
            this.sheet = { at: Date.now(), value };
            return value;
        });
    }
    /** 계정이 바뀌었다. 그 계정으로 이미 참가했으면 그 별명을 이어 쓴다. */
    recall() {
        return this.next(async () => {
            const mine = await this.board.mine();
            this.keep(mine && { name: mine.name, sent: mine.meters });
        });
    }
    /** 순위표에서 별명과 기록을 지운다. */
    leave() {
        return this.next(async () => {
            if (this.name)
                await this.board.leave(this.name);
            this.keep(null);
        });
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
            this.keep(null);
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
