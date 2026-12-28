import type { ProgressSummary } from '../openProgress.js';
import { AccountGone, LoginTooOld, type CloudCopy, type GoogleKey, type ICloud, type Session } from '../cloud/ICloud.js';
import type { SaveBox } from '../cloud/SaveBox.js';
import type { KeepState, SaveKeeper } from '../cloud/SaveKeeper.js';
import type { RankClub } from '../rank/RankClub.js';
import type { GoogleErrand, IGoogleLogin } from './IGoogleLogin.js';

const STARTED = 'started';

export type SaveSide = 'device' | 'cloud';

/** 이어 갈 저장을 고를 때 견주어 보여 주는 한쪽 */
export interface SaveChoice {
  summary: ProgressSummary;
  /** 마지막으로 바뀐 때(ms). 모르면 0 */
  at: number;
}

/** pick: 양쪽에 저장이 있어 골라야 한다(choices). done: 끝났다 */
export type ConnectResult = 'done' | 'pick';

interface Deps {
  cloud: ICloud;
  keeper: SaveKeeper;
  box: SaveBox;
  club: RankClub;
  /** null이면 구글 로그인을 쓸 수 없다 */
  google: IGoogleLogin | null;
  /** 저장소나 묶어 둔 저장의 요약 */
  look: (data?: string) => ProgressSummary;
  /** 게임을 처음부터 다시 연다 */
  restart: () => void;
}

/** 이 기기에서 누구로 하고 있는지를 맡는다: 게스트로 시작하기, 구글 이어 붙이기, 로그아웃, 계정 지우기. */
export class Membership {
  /** 고르기를 기다리는 구글 계정과 그 저장. session이 없으면 이미 이 기기의 계정이다 */
  private pending: { theirs: CloudCopy; session?: Session } | null = null;

  constructor(private readonly deps: Deps) {
    const { cloud, look, box } = deps;
    const now = look();
    // 로그인 화면이 생기기 전부터 하던 사람은 그대로 이어 간다
    if (!this.started && (cloud.account.id || now.runs > 0 || now.gold > 0)) box.set(STARTED, true);
  }

  /** 로그인 화면을 지났다. 구글 로그인을 쓸 수 없는 곳이면 고를 것이 없으니 늘 지난 것으로 본다 */
  get started(): boolean {
    return !this.canGoogle || this.deps.box.get<boolean>(STARTED, false);
  }

  get isGoogle(): boolean {
    return this.deps.cloud.account.isGoogle;
  }

  get canGoogle(): boolean {
    return this.deps.google !== null;
  }

  get name(): string {
    return this.deps.club.name;
  }

  get saveState(): KeepState {
    return this.deps.keeper.state;
  }

  startAsGuest(): void {
    this.deps.box.set(STARTED, true);
  }

  /** 구글 로그인 창을 연다. 그만두었으면 null */
  ask(errand: GoogleErrand): Promise<GoogleKey | null> {
    return this.deps.google?.ask(errand) ?? Promise.resolve(null);
  }

  /** 지금 계정에 구글을 이어 붙이거나, 그 구글의 계정으로 옮긴다. */
  async connect(key: GoogleKey): Promise<ConnectResult> {
    const { account, saves } = this.deps.cloud;
    if (account.id && !account.isGoogle && (await this.tryLink(key))) {
      this.startAsGuest();
      await this.deps.keeper.overwrite(null);
      return 'done';
    }
    const session = await account.open(key);
    const theirs = await saves.read(session);
    if (theirs && this.deps.look().runs > 0 && theirs.data !== this.deps.box.pack()) {
      this.pending = { theirs, session };
      return 'pick';
    }
    await this.move(session, theirs, theirs ? 'cloud' : 'device');
    return 'done';
  }

  /** 고를 두 저장 */
  get choices(): Record<SaveSide, SaveChoice> | null {
    const { pending } = this;
    const { look, box } = this.deps;
    return pending && { device: { summary: look(), at: box.touchedAt }, cloud: { summary: look(pending.theirs.data), at: pending.theirs.at } };
  }

  async choose(side: SaveSide): Promise<void> {
    const { pending } = this;
    if (!pending) return;
    const { theirs, session } = pending;
    if (session) await this.move(session, theirs, side);
    else if (side === 'cloud') this.load(theirs);
    else await this.deps.keeper.overwrite(theirs);
    this.pending = null;
  }

  /** 고르지 않고 그만둔다. */
  cancel(): void {
    this.pending = null;
  }

  /** 다른 기기에서 이어 한 저장이 서버에 있는지 본다. 이 기기에서 한 것이 없으면 바로 불러오고, 있으면 골라야 하므로 true */
  meetsOther(): boolean {
    const { keeper } = this.deps;
    if (!keeper.waiting) return false;
    if (keeper.isClean) {
      this.load(keeper.waiting);
      return false;
    }
    this.pending = { theirs: keeper.waiting };
    return true;
  }

  /** 서버에 저장한 다음 이 기기를 비운다. 저장하지 못했으면 false */
  async logout(): Promise<boolean> {
    if (!(await this.deps.keeper.flush())) return false;
    this.deps.google?.forget();
    this.leaveDevice();
    return true;
  }

  /** 서버와 기기에서 모두 지운다. 구글로 다시 로그인해야 하면 'ask'. key는 다시 로그인해서 받은 열쇠 */
  async remove(key?: GoogleKey): Promise<'done' | 'ask' | 'other'> {
    const { cloud: { account, saves }, club, google } = this.deps;
    if (key) {
      const session = await account.open(key);
      if (session.id !== account.id) return 'other';
      account.adopt(session);
    } else if (account.isGoogle && !account.isFresh) return 'ask';
    try {
      if (account.isGoogle) await saves.remove();
      if (account.id) {
        await club.leave();
        await account.remove();
      }
    } catch (e) {
      if (e instanceof LoginTooOld && account.isGoogle) return 'ask';
      // 게스트의 계정에는 번호만 남아 있다. 이미 없는 계정이면 더 지울 것이 없다
      if (!(e instanceof LoginTooOld || e instanceof AccountGone)) throw e;
    }
    google?.forget();
    this.leaveDevice();
    return 'done';
  }

  private async tryLink(key: GoogleKey): Promise<boolean> {
    try {
      return await this.deps.cloud.account.link(key);
    } catch (e) {
      if (!(e instanceof AccountGone)) throw e;
      this.deps.cloud.account.forget();
      return false;
    }
  }

  /** 다른 계정으로 옮긴다. 순위표에 한 사람이 두 줄로 남지 않게, 게스트로 올린 것은 지운다. */
  private async move(session: Session, theirs: CloudCopy | null, side: SaveSide): Promise<void> {
    const { cloud: { account }, club, keeper } = this.deps;
    const guestName = club.name;
    if (account.id) await this.dropGuest();
    account.adopt(session);
    this.startAsGuest();
    if (side === 'cloud' && theirs) {
      keeper.take(theirs);
      await this.rejoin(guestName, false);
      this.reopen();
      return;
    }
    await this.rejoin(guestName, theirs !== null);
    await keeper.overwrite(theirs);
  }

  private async dropGuest(): Promise<void> {
    const { cloud: { account }, club } = this.deps;
    try {
      await club.leave();
      await account.remove();
    } catch (e) {
      if (!(e instanceof LoginTooOld || e instanceof AccountGone)) throw e;
      account.forget();
    }
  }

  /** 새 계정의 별명을 이어 쓰고, 없으면 게스트 때의 별명으로 참가한다. fresh면 이 기기의 기록으로 다시 올린다. */
  private async rejoin(guestName: string, fresh: boolean): Promise<void> {
    const { club } = this.deps;
    try {
      await club.recall();
      const { name } = club;
      if (name && fresh) await club.leave();
      if (!club.name && (name || guestName)) await club.join(name || guestName);
    } catch {
      /* 순위표에 닿지 않았다. 트로피에서 다시 정할 수 있다 */
    }
  }

  private load(theirs: CloudCopy): void {
    this.deps.keeper.take(theirs);
    this.reopen();
  }

  private leaveDevice(): void {
    this.deps.box.wipe();
    this.reopen();
  }

  private reopen(): void {
    this.deps.box.close();
    this.deps.restart();
  }
}
