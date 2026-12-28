import { request, Unreachable } from '../../core/net/request.js';
import { AccountGone } from './GuestAccount.js';
const HOST = 'https://firestore.googleapis.com/v1/';
const RANKS = 'ranks';
const NAMES = 'names';
const str = (s) => ({ stringValue: s });
const int = (n) => ({ integerValue: String(Math.round(n)) });
/**
 * Firebase의 Firestore에 둔 순위표. 사람마다 ranks/{계정 번호} 한 칸, 이름마다 names/{이름} 한 칸을 쓴다.
 * 이름 칸은 겹치는 이름을 막는 데만 쓴다. 무엇을 받아 줄지는 서버 규칙(server/firestore.rules)이 정한다.
 */
export class FirestoreBoard {
    constructor(server, account, waitSec) {
        this.server = server;
        this.account = account;
        this.waitSec = waitSec;
        this.now = { fieldPath: 'at', setToServerValue: 'REQUEST_TIME' };
        this.root = `projects/${server.project}/databases/(default)/documents`;
    }
    async join({ name, meters, sec, plane }) {
        if (await this.exists(NAMES, name))
            return 'taken';
        const { id } = await this.account.enter();
        const reply = await this.commit([
            { update: { name: this.path(NAMES, name), fields: { uid: str(id) } }, currentDocument: { exists: false } },
            { update: { name: this.path(RANKS, id), fields: { name: str(name), meters: int(meters), sec: int(sec), plane: str(plane) } }, currentDocument: { exists: false }, updateTransforms: [this.now] },
        ]);
        if (reply.status === 200)
            return 'joined';
        // 묻는 사이에 다른 사람이 먼저 가져갔을 수 있다
        if (await this.exists(NAMES, name))
            return 'taken';
        throw new Unreachable(JSON.stringify(reply.body));
    }
    async submit({ meters, sec, plane }) {
        try {
            const { id } = await this.account.enter();
            const reply = await this.commit([
                { update: { name: this.path(RANKS, id), fields: { meters: int(meters), sec: int(sec), plane: str(plane) } }, updateMask: { fieldPaths: ['meters', 'sec', 'plane'] }, currentDocument: { exists: true }, updateTransforms: [this.now] },
            ]);
            if (reply.status === 200)
                return 'kept';
            if (reply.status >= 500 || reply.status === 429)
                throw new Unreachable(JSON.stringify(reply.body));
            return (await this.exists(RANKS, id)) ? 'refused' : 'gone';
        }
        catch (e) {
            if (!(e instanceof AccountGone))
                throw e;
            this.account.forget();
            return 'gone';
        }
    }
    async top(count) {
        const rows = (await this.ask(':runQuery', { structuredQuery: { ...this.farther(0), orderBy: [{ field: { fieldPath: 'meters' }, direction: 'DESCENDING' }], limit: count } }));
        const mine = this.path(RANKS, this.account.id);
        return rows.flatMap(({ document: d }) => (d ? [{ name: d.fields.name.stringValue, meters: Number(d.fields.meters.integerValue), plane: d.fields.plane.stringValue, mine: d.name === mine }] : []));
    }
    async placeOf(meters) {
        const query = { structuredAggregationQuery: { structuredQuery: this.farther(meters), aggregations: [{ alias: 'n', count: {} }] } };
        const [{ result }] = (await this.ask(':runAggregationQuery', query));
        return Number(result.aggregateFields.n.integerValue) + 1;
    }
    async leave(name) {
        try {
            const { id } = await this.account.enter();
            const reply = await this.commit([{ delete: this.path(RANKS, id) }, { delete: this.path(NAMES, name) }]);
            if (reply.status !== 200)
                throw new Unreachable(JSON.stringify(reply.body));
            await this.account.remove();
        }
        catch (e) {
            // 계정이 이미 없으면 지울 권한도 없다. 기기에서만 잊는다
            if (!(e instanceof AccountGone))
                throw e;
            this.account.forget();
        }
    }
    farther(meters) {
        return { from: [{ collectionId: RANKS }], where: { fieldFilter: { field: { fieldPath: 'meters' }, op: 'GREATER_THAN', value: int(meters) } } };
    }
    path(folder, id) {
        return `${this.root}/${folder}/${id}`;
    }
    async commit(writes) {
        const { token } = await this.account.enter();
        return request(`${HOST}${this.root}:commit?key=${this.server.key}`, this.waitSec, { body: { writes }, token });
    }
    async ask(verb, body) {
        const reply = await request(`${HOST}${this.root}${verb}?key=${this.server.key}`, this.waitSec, { body });
        if (reply.status !== 200)
            throw new Unreachable(JSON.stringify(reply.body));
        return reply.body;
    }
    async exists(folder, id) {
        const { status, body } = await request(`${HOST}${this.root}/${folder}/${encodeURIComponent(id)}?key=${this.server.key}`, this.waitSec);
        if (status === 200)
            return true;
        if (status === 404)
            return false;
        throw new Unreachable(JSON.stringify(body));
    }
}
