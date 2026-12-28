import { Unreachable } from '../../core/net/request.js';
import type { Firestore } from './Firestore.js';
import type { CloudCopy, IAccount, ICloudSave, Pass } from './ICloud.js';

const SAVES = 'saves';

/** Firestore에 둔 저장. 사람마다 saves/{계정 번호} 한 칸을 쓰고, 주인만 읽고 쓴다. */
export class FirestoreSave implements ICloudSave {
  constructor(
    private readonly store: Firestore,
    private readonly account: IAccount,
  ) {}

  async read(pass?: Pass): Promise<CloudCopy | null> {
    const by = pass ?? (await this.account.enter());
    const got = await this.store.find(SAVES, by.id, by);
    return got && { rev: Number(got.rev), form: Number(got.form), data: String(got.data), at: Date.parse(String(got.at)) };
  }

  async write({ rev, form, data }: Omit<CloudCopy, 'at'>): Promise<'kept' | 'late'> {
    const { id } = await this.account.enter();
    const reply = await this.store.commit([{ folder: SAVES, id, fields: { rev, form, data }, stamp: 'at' }]);
    if (reply.status === 200) return 'kept';
    // 서버 규칙은 바로 다음 번호만 받는다
    if (((await this.read())?.rev ?? 0) !== rev - 1) return 'late';
    throw new Unreachable(JSON.stringify(reply.body));
  }

  async remove(): Promise<void> {
    const { id } = await this.account.enter();
    const reply = await this.store.commit([{ folder: SAVES, id }]);
    if (reply.status !== 200) throw new Unreachable(JSON.stringify(reply.body));
  }
}
