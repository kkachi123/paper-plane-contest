import { Unreachable } from '../../core/net/request.js';
import { AccountGone } from '../cloud/ICloud.js';
const RANKS = 'ranks';
const NAMES = 'names';
/** 올린 때를 적는 자리 */
const AT = 'at';
/**
 * Firestore에 둔 순위표. 사람마다 ranks/{계정 번호} 한 칸, 이름마다 names/{이름} 한 칸을 쓴다.
 * 이름 칸은 겹치는 이름을 막는 데만 쓴다. 무엇을 받아 줄지는 서버 규칙(server/firestore.rules)이 정한다.
 */
export class FirestoreBoard {
    constructor(store, account) {
        this.store = store;
        this.account = account;
    }
    async join({ name, meters, sec, plane }) {
        if (await this.store.find(NAMES, name))
            return 'taken';
        const { id } = await this.account.enter();
        const reply = await this.store.commit([
            { folder: NAMES, id: name, how: 'new', fields: { uid: id } },
            { folder: RANKS, id, how: 'new', fields: { name, meters, sec, plane }, stamp: AT },
        ]);
        if (reply.status === 200)
            return 'joined';
        // 묻는 사이에 다른 사람이 먼저 가져갔을 수 있다
        if (await this.store.find(NAMES, name))
            return 'taken';
        throw new Unreachable(JSON.stringify(reply.body));
    }
    async submit({ meters, sec, plane }) {
        try {
            const { id } = await this.account.enter();
            const reply = await this.store.commit([{ folder: RANKS, id, how: 'some', fields: { meters, sec, plane }, stamp: AT }]);
            if (reply.status === 200)
                return 'kept';
            return (await this.store.find(RANKS, id)) ? 'refused' : 'gone';
        }
        catch (e) {
            if (!(e instanceof AccountGone))
                throw e;
            this.account.forget();
            return 'gone';
        }
    }
    async mine() {
        const got = this.account.id ? await this.store.find(RANKS, this.account.id) : null;
        return got && { name: String(got.name), meters: Number(got.meters) };
    }
    async top(count) {
        const rows = await this.store.list({ ...this.farther(0), orderBy: [{ field: { fieldPath: 'meters' }, direction: 'DESCENDING' }], limit: count });
        return rows.map(({ id, fields: f }) => ({ name: String(f.name), meters: Number(f.meters), plane: String(f.plane), mine: id === this.account.id }));
    }
    async placeOf(meters) {
        return (await this.store.count(this.farther(meters))) + 1;
    }
    async leave(name) {
        const { id } = await this.account.enter();
        const reply = await this.store.commit([
            { folder: RANKS, id },
            { folder: NAMES, id: name },
        ]);
        if (reply.status !== 200)
            throw new Unreachable(JSON.stringify(reply.body));
    }
    farther(meters) {
        return { from: [{ collectionId: RANKS }], where: { fieldFilter: { field: { fieldPath: 'meters' }, op: 'GREATER_THAN', value: { integerValue: String(Math.round(meters)) } } } };
    }
}
