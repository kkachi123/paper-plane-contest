import type { RankServerDef } from '../../config/rank.js';
import { request, Unreachable, type Reply } from '../../core/net/request.js';
import { AccountGone, type GuestAccount } from './GuestAccount.js';
import type { IRankBoard, JoinResult, RankEntry, RankRow, SubmitResult } from './IRankBoard.js';

const HOST = 'https://firestore.googleapis.com/v1/';
const RANKS = 'ranks';
const NAMES = 'names';

type Value = { stringValue: string } | { integerValue: string };
interface Doc {
  name: string;
  fields: { name: { stringValue: string }; meters: { integerValue: string }; plane: { stringValue: string } };
}

const str = (s: string): Value => ({ stringValue: s });
const int = (n: number): Value => ({ integerValue: String(Math.round(n)) });

/**
 * Firebase의 Firestore에 둔 순위표. 사람마다 ranks/{계정 번호} 한 칸, 이름마다 names/{이름} 한 칸을 쓴다.
 * 이름 칸은 겹치는 이름을 막는 데만 쓴다. 무엇을 받아 줄지는 서버 규칙(server/firestore.rules)이 정한다.
 */
export class FirestoreBoard implements IRankBoard {
  private readonly root: string;

  constructor(
    private readonly server: RankServerDef,
    private readonly account: GuestAccount,
    private readonly waitSec: number,
  ) {
    this.root = `projects/${server.project}/databases/(default)/documents`;
  }

  async join({ name, meters, sec, plane }: RankEntry): Promise<JoinResult> {
    if (await this.exists(NAMES, name)) return 'taken';
    const { id } = await this.account.enter();
    const reply = await this.commit([
      { update: { name: this.path(NAMES, name), fields: { uid: str(id) } }, currentDocument: { exists: false } },
      { update: { name: this.path(RANKS, id), fields: { name: str(name), meters: int(meters), sec: int(sec), plane: str(plane) } }, currentDocument: { exists: false }, updateTransforms: [this.now] },
    ]);
    if (reply.status === 200) return 'joined';
    // 묻는 사이에 다른 사람이 먼저 가져갔을 수 있다
    if (await this.exists(NAMES, name)) return 'taken';
    throw new Unreachable(JSON.stringify(reply.body));
  }

  async submit({ meters, sec, plane }: RankEntry): Promise<SubmitResult> {
    try {
      const { id } = await this.account.enter();
      const reply = await this.commit([
        { update: { name: this.path(RANKS, id), fields: { meters: int(meters), sec: int(sec), plane: str(plane) } }, updateMask: { fieldPaths: ['meters', 'sec', 'plane'] }, currentDocument: { exists: true }, updateTransforms: [this.now] },
      ]);
      if (reply.status === 200) return 'kept';
      if (reply.status >= 500 || reply.status === 429) throw new Unreachable(JSON.stringify(reply.body));
      return (await this.exists(RANKS, id)) ? 'refused' : 'gone';
    } catch (e) {
      if (!(e instanceof AccountGone)) throw e;
      this.account.forget();
      return 'gone';
    }
  }

  async top(count: number): Promise<RankRow[]> {
    const rows = (await this.ask(':runQuery', { structuredQuery: { ...this.farther(0), orderBy: [{ field: { fieldPath: 'meters' }, direction: 'DESCENDING' }], limit: count } })) as { document?: Doc }[];
    const mine = this.path(RANKS, this.account.id);
    return rows.flatMap(({ document: d }) => (d ? [{ name: d.fields.name.stringValue, meters: Number(d.fields.meters.integerValue), plane: d.fields.plane.stringValue, mine: d.name === mine }] : []));
  }

  async placeOf(meters: number): Promise<number> {
    const query = { structuredAggregationQuery: { structuredQuery: this.farther(meters), aggregations: [{ alias: 'n', count: {} }] } };
    const [{ result }] = (await this.ask(':runAggregationQuery', query)) as [{ result: { aggregateFields: { n: { integerValue: string } } } }];
    return Number(result.aggregateFields.n.integerValue) + 1;
  }

  async leave(name: string): Promise<void> {
    try {
      const { id } = await this.account.enter();
      const reply = await this.commit([{ delete: this.path(RANKS, id) }, { delete: this.path(NAMES, name) }]);
      if (reply.status !== 200) throw new Unreachable(JSON.stringify(reply.body));
      await this.account.remove();
    } catch (e) {
      // 계정이 이미 없으면 지울 권한도 없다. 기기에서만 잊는다
      if (!(e instanceof AccountGone)) throw e;
      this.account.forget();
    }
  }

  private readonly now = { fieldPath: 'at', setToServerValue: 'REQUEST_TIME' };

  private farther(meters: number): object {
    return { from: [{ collectionId: RANKS }], where: { fieldFilter: { field: { fieldPath: 'meters' }, op: 'GREATER_THAN', value: int(meters) } } };
  }

  private path(folder: string, id: string): string {
    return `${this.root}/${folder}/${id}`;
  }

  private async commit(writes: object[]): Promise<Reply> {
    const { token } = await this.account.enter();
    return request(`${HOST}${this.root}:commit?key=${this.server.key}`, this.waitSec, { body: { writes }, token });
  }

  private async ask(verb: string, body: unknown): Promise<unknown> {
    const reply = await request(`${HOST}${this.root}${verb}?key=${this.server.key}`, this.waitSec, { body });
    if (reply.status !== 200) throw new Unreachable(JSON.stringify(reply.body));
    return reply.body;
  }

  private async exists(folder: string, id: string): Promise<boolean> {
    const { status, body } = await request(`${HOST}${this.root}/${folder}/${encodeURIComponent(id)}?key=${this.server.key}`, this.waitSec);
    if (status === 200) return true;
    if (status === 404) return false;
    throw new Unreachable(JSON.stringify(body));
  }
}
