import { request, Unreachable } from '../../core/net/request.js';
const HOST = 'https://firestore.googleapis.com/v1/';
const encode = (fields) => Object.fromEntries(Object.entries(fields).map(([k, v]) => [k, typeof v === 'number' ? { integerValue: String(Math.round(v)) } : { stringValue: v }]));
const decode = ({ fields }) => Object.fromEntries(Object.entries(fields).map(([k, v]) => [k, v.integerValue !== undefined ? Number(v.integerValue) : (v.stringValue ?? v.timestampValue ?? '')]));
/** Firebase의 Firestore와 말하는 법. 무엇을 어느 칸에 두는지는 쓰는 쪽이 안다. */
export class Firestore {
    constructor(server, account, waitSec) {
        this.server = server;
        this.account = account;
        this.waitSec = waitSec;
        this.root = `projects/${server.project}/databases/(default)/documents`;
    }
    /** 모두 되거나 모두 안 된다. 서버가 거절하면 그 답을 돌려준다. */
    async commit(writes) {
        const { token } = await this.account.enter();
        const reply = await request(`${HOST}${this.root}:commit?key=${this.server.key}`, this.waitSec, { body: { writes: writes.map((w) => this.write(w)) }, token });
        if (reply.status >= 500 || reply.status === 429)
            throw new Unreachable(JSON.stringify(reply.body));
        return reply;
    }
    /** 한 칸을 읽는다. 없으면 null */
    async find(folder, id, pass) {
        const { status, body } = await request(`${HOST}${this.root}/${folder}/${encodeURIComponent(id)}?key=${this.server.key}`, this.waitSec, { token: pass?.token });
        if (status === 200)
            return decode(body);
        if (status === 404)
            return null;
        throw new Unreachable(JSON.stringify(body));
    }
    async list(query) {
        const rows = (await this.ask(':runQuery', { structuredQuery: query }));
        return rows.flatMap(({ document: d }) => (d ? [{ id: d.name.slice(d.name.lastIndexOf('/') + 1), fields: decode(d) }] : []));
    }
    async count(query) {
        const [{ result }] = (await this.ask(':runAggregationQuery', { structuredAggregationQuery: { structuredQuery: query, aggregations: [{ alias: 'n', count: {} }] } }));
        return Number(result.aggregateFields.n.integerValue);
    }
    async ask(verb, body) {
        const reply = await request(`${HOST}${this.root}${verb}?key=${this.server.key}`, this.waitSec, { body });
        if (reply.status !== 200)
            throw new Unreachable(JSON.stringify(reply.body));
        return reply.body;
    }
    write({ folder, id, fields, how = 'all', stamp }) {
        const name = `${this.root}/${folder}/${id}`;
        if (!fields)
            return { delete: name };
        return {
            update: { name, fields: encode(fields) },
            ...(how === 'some' ? { updateMask: { fieldPaths: Object.keys(fields) }, currentDocument: { exists: true } } : {}),
            ...(how === 'new' ? { currentDocument: { exists: false } } : {}),
            ...(stamp ? { updateTransforms: [{ fieldPath: stamp, setToServerValue: 'REQUEST_TIME' }] } : {}),
        };
    }
}
