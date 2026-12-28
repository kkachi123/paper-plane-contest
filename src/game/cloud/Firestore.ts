import type { ServerDef } from '../../config/cloud.js';
import { request, Unreachable, type Reply } from '../../core/net/request.js';
import type { IAccount, Pass } from './ICloud.js';

const HOST = 'https://firestore.googleapis.com/v1/';

/** 한 칸에 적힌 것. 때는 글자로 온다 */
export type Fields = Record<string, string | number>;

interface Doc {
  name: string;
  fields: Record<string, { stringValue?: string; integerValue?: string; timestampValue?: string }>;
}

/** Firestore에 적는 일 하나 */
export interface Write {
  folder: string;
  id: string;
  /** 없으면 지운다 */
  fields?: Fields;
  /** new: 없을 때만 만든다. some: 적은 것만 고친다. all: 통째로 바꾼다 */
  how?: 'new' | 'some' | 'all';
  /** 서버의 시각을 적을 자리 */
  stamp?: string;
}

const encode = (fields: Fields): object => Object.fromEntries(Object.entries(fields).map(([k, v]) => [k, typeof v === 'number' ? { integerValue: String(Math.round(v)) } : { stringValue: v }]));
const decode = ({ fields }: Doc): Fields => Object.fromEntries(Object.entries(fields).map(([k, v]) => [k, v.integerValue !== undefined ? Number(v.integerValue) : (v.stringValue ?? v.timestampValue ?? '')]));

/** Firebase의 Firestore와 말하는 법. 무엇을 어느 칸에 두는지는 쓰는 쪽이 안다. */
export class Firestore {
  private readonly root: string;

  constructor(
    private readonly server: ServerDef,
    private readonly account: Pick<IAccount, 'enter'>,
    private readonly waitSec: number,
  ) {
    this.root = `projects/${server.project}/databases/(default)/documents`;
  }

  /** 모두 되거나 모두 안 된다. 서버가 거절하면 그 답을 돌려준다. */
  async commit(writes: readonly Write[]): Promise<Reply> {
    const { token } = await this.account.enter();
    const reply = await request(`${HOST}${this.root}:commit?key=${this.server.key}`, this.waitSec, { body: { writes: writes.map((w) => this.write(w)) }, token });
    if (reply.status >= 500 || reply.status === 429) throw new Unreachable(JSON.stringify(reply.body));
    return reply;
  }

  /** 한 칸을 읽는다. 없으면 null */
  async find(folder: string, id: string, pass?: Pass): Promise<Fields | null> {
    const { status, body } = await request(`${HOST}${this.root}/${folder}/${encodeURIComponent(id)}?key=${this.server.key}`, this.waitSec, { token: pass?.token });
    if (status === 200) return decode(body as Doc);
    if (status === 404) return null;
    throw new Unreachable(JSON.stringify(body));
  }

  async list(query: object): Promise<{ id: string; fields: Fields }[]> {
    const rows = (await this.ask(':runQuery', { structuredQuery: query })) as { document?: Doc }[];
    return rows.flatMap(({ document: d }) => (d ? [{ id: d.name.slice(d.name.lastIndexOf('/') + 1), fields: decode(d) }] : []));
  }

  async count(query: object): Promise<number> {
    const [{ result }] = (await this.ask(':runAggregationQuery', { structuredAggregationQuery: { structuredQuery: query, aggregations: [{ alias: 'n', count: {} }] } })) as [{ result: { aggregateFields: { n: { integerValue: string } } } }];
    return Number(result.aggregateFields.n.integerValue);
  }

  private async ask(verb: string, body: unknown): Promise<unknown> {
    const reply = await request(`${HOST}${this.root}${verb}?key=${this.server.key}`, this.waitSec, { body });
    if (reply.status !== 200) throw new Unreachable(JSON.stringify(reply.body));
    return reply.body;
  }

  private write({ folder, id, fields, how = 'all', stamp }: Write): object {
    const name = `${this.root}/${folder}/${id}`;
    if (!fields) return { delete: name };
    return {
      update: { name, fields: encode(fields) },
      ...(how === 'some' ? { updateMask: { fieldPaths: Object.keys(fields) }, currentDocument: { exists: true } } : {}),
      ...(how === 'new' ? { currentDocument: { exists: false } } : {}),
      ...(stamp ? { updateTransforms: [{ fieldPath: stamp, setToServerValue: 'REQUEST_TIME' }] } : {}),
    };
  }
}
