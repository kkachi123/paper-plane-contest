import { Unreachable } from '../../core/net/request.js';
import type { Firestore } from '../cloud/Firestore.js';
import { AccountGone, type IAccount } from '../cloud/ICloud.js';
import type { IRankBoard, JoinResult, RankEntry, RankRow, RankSelf, RenameResult, SubmitResult } from './IRankBoard.js';

const RANKS = 'ranks';
const NAMES = 'names';
const REPORTS = 'reports';
/** 올린 때를 적는 자리 */
const AT = 'at';
/** 별명을 바꾼 때를 적는 자리 */
const NAMED = 'named';

/** 이름 칸의 번호. 대소문자만 다른 이름은 같은 이름으로 본다 */
const slot = (name: string): string => name.toLowerCase();

/**
 * Firestore에 둔 순위표. 사람마다 ranks/{계정 번호} 한 칸, 이름마다 names/{이름} 한 칸을 쓴다.
 * 이름 칸은 겹치는 이름을 막는 데만 쓴다. 무엇을 받아 줄지는 서버 규칙(server/firestore.rules)이 정한다.
 */
export class FirestoreBoard implements IRankBoard {
  constructor(
    private readonly store: Firestore,
    private readonly account: IAccount,
  ) {}

  async join({ name, meters, sec, plane }: RankEntry): Promise<JoinResult> {
    if (await this.isTaken(name)) return 'taken';
    const { id } = await this.account.enter();
    const reply = await this.store.commit([
      { folder: NAMES, id: slot(name), how: 'new', fields: { uid: id } },
      { folder: RANKS, id, how: 'new', fields: { name, meters, sec, plane }, stamp: AT },
    ]);
    if (reply.status === 200) return 'joined';
    // 묻는 사이에 다른 사람이 먼저 가져갔을 수 있다
    if (await this.isTaken(name)) return 'taken';
    throw new Unreachable(JSON.stringify(reply.body));
  }

  async submit({ meters, sec, plane }: RankEntry): Promise<SubmitResult> {
    try {
      const { id } = await this.account.enter();
      const reply = await this.store.commit([{ folder: RANKS, id, how: 'some', fields: { meters, sec, plane }, stamp: AT }]);
      if (reply.status === 200) return 'kept';
      return (await this.store.find(RANKS, id)) ? 'refused' : 'gone';
    } catch (e) {
      if (!(e instanceof AccountGone)) throw e;
      this.account.forget();
      return 'gone';
    }
  }

  async mine(): Promise<RankSelf | null> {
    const got = this.account.id ? await this.store.find(RANKS, this.account.id) : null;
    return got && { name: String(got.name), meters: Number(got.meters), renamed: got[NAMED] ? Date.parse(String(got[NAMED])) : 0 };
  }

  /** 새 이름 잡기와 옛 이름 비우기는 함께 되거나 함께 안 된다. */
  async rename(from: string, to: string): Promise<RenameResult> {
    const moves = slot(from) !== slot(to);
    if (moves && (await this.isTaken(to))) return 'taken';
    const { id } = await this.account.enter();
    const reply = await this.store.commit([
      ...(moves ? [{ folder: NAMES, id: slot(to), how: 'new', fields: { uid: id } } as const, { folder: NAMES, id: slot(from) }] : []),
      { folder: RANKS, id, how: 'some', fields: { name: to }, stamp: NAMED },
    ]);
    if (reply.status === 200) return 'renamed';
    if (moves && (await this.isTaken(to))) return 'taken';
    const self = await this.mine();
    if (!self) return 'gone';
    if (self.renamed > 0) return 'early';
    throw new Unreachable(JSON.stringify(reply.body));
  }

  async flag({ id: target, name }: Pick<RankRow, 'id' | 'name'>): Promise<void> {
    const { id } = await this.account.enter();
    const reply = await this.store.commit([{ folder: REPORTS, id: `${target}_${id}`, fields: { name, target }, stamp: AT }]);
    // 그새 이름을 바꿨거나 사라졌으면 서버가 받지 않는다. 더 알릴 것이 없다
    if (reply.status !== 200 && (await this.store.find(RANKS, target))?.name === name) throw new Unreachable(JSON.stringify(reply.body));
  }

  async top(count: number): Promise<RankRow[]> {
    const rows = await this.store.list({ ...this.farther(0), orderBy: [{ field: { fieldPath: 'meters' }, direction: 'DESCENDING' }], limit: count });
    return rows.map(({ id, fields: f }) => ({ id, name: String(f.name), meters: Number(f.meters), plane: String(f.plane), mine: id === this.account.id }));
  }

  async placeOf(meters: number): Promise<number> {
    return (await this.store.count(this.farther(meters))) + 1;
  }

  async leave(name: string): Promise<void> {
    const { id } = await this.account.enter();
    const reply = await this.store.commit([
      { folder: RANKS, id },
      { folder: NAMES, id: slot(name) },
    ]);
    if (reply.status !== 200) throw new Unreachable(JSON.stringify(reply.body));
  }

  private async isTaken(name: string): Promise<boolean> {
    return (await this.store.find(NAMES, slot(name))) !== null;
  }

  private farther(meters: number): object {
    return { from: [{ collectionId: RANKS }], where: { fieldFilter: { field: { fieldPath: 'meters' }, op: 'GREATER_THAN', value: { integerValue: String(Math.round(meters)) } } } };
  }
}
