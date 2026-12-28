import type { ServerDef } from '../../config/cloud.js';
import { request, Unreachable } from '../../core/net/request.js';
import type { IStorage } from '../../core/storage/IStorage.js';
import { AccountGone, LoginTooOld, type GoogleKey, type IAccount, type Pass, type Session } from './ICloud.js';

/** 게스트만 있던 때부터 쓰던 이름 */
const KEY = 'guest';
const SIGN = 'https://identitytoolkit.googleapis.com/v1/accounts';
const RENEW = 'https://securetoken.googleapis.com/v1/token';
/** 출입증이 끝나기 이만큼(초) 전에 새로 받는다 */
const EARLY_SEC = 60;

interface Saved {
  id: string;
  refresh: string;
  /** 구글로 로그인한 때(ms). 게스트면 없다 */
  google?: number;
}

interface SignReply {
  localId: string;
  idToken: string;
  refreshToken: string;
  expiresIn: string;
  errorMessage?: string;
}

const until = (sec: string): number => Date.now() + (Number(sec) - EARLY_SEC) * 1000;
const session = (r: SignReply): Session => ({ id: r.localId, token: r.idToken, refresh: r.refreshToken, until: until(r.expiresIn) });
/** 다른 계정이 이미 쓰는 구글 계정이라는 답 */
const taken = (why: string): boolean => /FEDERATED_USER_ID_ALREADY_LINKED|EMAIL_EXISTS/.test(why);

/** Firebase의 계정. 기기에는 계정의 번호와 다시 들어갈 열쇠만 남는다. */
export class FirebaseAccount implements IAccount {
  private pass: Pass | null = null;

  constructor(
    private readonly server: ServerDef,
    private readonly storage: IStorage,
    private readonly waitSec: number,
    private readonly freshLoginSec: number,
  ) {}

  get id(): string {
    return this.saved?.id ?? '';
  }

  get isGoogle(): boolean {
    return this.saved?.google !== undefined;
  }

  get isFresh(): boolean {
    return Date.now() - (this.saved?.google ?? 0) < this.freshLoginSec * 1000;
  }

  async enter(): Promise<Pass> {
    if (this.pass && Date.now() < this.pass.until) return this.pass;
    const { saved } = this;
    if (saved) return (this.pass = await this.renew(saved));
    const made = session((await this.ask(`${SIGN}:signUp`, { returnSecureToken: true })) as SignReply);
    this.keep(made);
    return made;
  }

  async link(key: GoogleKey): Promise<boolean> {
    const { token } = await this.enter();
    try {
      const reply = await this.idp(key, token);
      if (reply.errorMessage) {
        if (taken(reply.errorMessage)) return false;
        throw new Unreachable(reply.errorMessage);
      }
      this.adopt(session(reply));
      return true;
    } catch (e) {
      if (e instanceof Error && taken(e.message)) return false;
      throw e;
    }
  }

  async open(key: GoogleKey): Promise<Session> {
    return session(await this.idp(key));
  }

  adopt(made: Session): void {
    this.keep(made, Date.now());
  }

  async remove(): Promise<void> {
    if (this.saved) await this.ask(`${SIGN}:delete`, { idToken: (await this.enter()).token });
    this.forget();
  }

  forget(): void {
    this.pass = null;
    this.storage.remove(KEY);
  }

  private get saved(): Saved | null {
    return this.storage.get<Saved | null>(KEY, null);
  }

  private keep(made: Session, google?: number): void {
    this.pass = made;
    this.storage.set<Saved>(KEY, { id: made.id, refresh: made.refresh, google });
  }

  private async renew(saved: Saved): Promise<Pass> {
    const got = (await this.ask(RENEW, { grant_type: 'refresh_token', refresh_token: saved.refresh })) as { user_id: string; id_token: string; refresh_token: string; expires_in: string };
    this.storage.set<Saved>(KEY, { ...saved, refresh: got.refresh_token });
    return { id: got.user_id, token: got.id_token, until: until(got.expires_in) };
  }

  /** 구글의 열쇠를 보인다. 게스트의 출입증을 함께 보이면 그 게스트에 이어 붙인다. */
  private async idp({ kind, value }: GoogleKey, idToken?: string): Promise<SignReply> {
    const postBody = `${kind}=${encodeURIComponent(value)}&providerId=google.com`;
    return (await this.ask(`${SIGN}:signInWithIdp`, { postBody, requestUri: 'http://localhost', returnSecureToken: true, returnIdpCredential: true, idToken })) as SignReply;
  }

  private async ask(url: string, body: unknown): Promise<unknown> {
    const reply = await request(`${url}?key=${this.server.key}`, this.waitSec, { body });
    if (reply.status === 200) return reply.body;
    const why = JSON.stringify(reply.body);
    if (/CREDENTIAL_TOO_OLD/.test(why)) throw new LoginTooOld(why);
    if (/USER_NOT_FOUND|USER_DISABLED|TOKEN_EXPIRED|INVALID_REFRESH_TOKEN/.test(why)) throw new AccountGone(why);
    throw new Unreachable(why);
  }
}
