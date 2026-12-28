import { request, Unreachable } from '../../core/net/request.js';
const KEY = 'guest';
const SIGN = 'https://identitytoolkit.googleapis.com/v1/accounts';
const RENEW = 'https://securetoken.googleapis.com/v1/token';
/** 출입증이 끝나기 이만큼(초) 전에 새로 받는다 */
const EARLY_SEC = 60;
/** 서버에서 계정이 사라졌다. */
export class AccountGone extends Error {
}
/** 가입 없이 쓰는 계정. 기기에는 계정의 번호와 다시 들어갈 열쇠만 남는다. 나중에 구글 계정을 이어 붙일 수 있다. */
export class GuestAccount {
    constructor(server, storage, waitSec) {
        this.server = server;
        this.storage = storage;
        this.waitSec = waitSec;
        this.pass = null;
    }
    /** 만든 적이 없으면 빈 글자 */
    get id() {
        return this.saved?.id ?? '';
    }
    /** 서버에 보일 출입증. 계정이 없으면 새로 만든다. */
    async enter() {
        if (this.pass && Date.now() < this.pass.until)
            return this.pass;
        this.pass = this.saved ? await this.renew(this.saved) : await this.create();
        return this.pass;
    }
    /** 서버의 계정을 지우고 기기에서도 잊는다. */
    async remove() {
        if (this.saved)
            await this.ask(`${SIGN}:delete`, { idToken: (await this.enter()).token });
        this.forget();
    }
    forget() {
        this.pass = null;
        this.storage.remove(KEY);
    }
    get saved() {
        return this.storage.get(KEY, null);
    }
    async create() {
        const made = (await this.ask(`${SIGN}:signUp`, { returnSecureToken: true }));
        return this.keep(made.localId, made.idToken, made.refreshToken, made.expiresIn);
    }
    async renew({ refresh }) {
        const got = (await this.ask(RENEW, { grant_type: 'refresh_token', refresh_token: refresh }));
        return this.keep(got.user_id, got.id_token, got.refresh_token, got.expires_in);
    }
    keep(id, token, refresh, sec) {
        this.storage.set(KEY, { id, refresh });
        return { id, token, until: Date.now() + (Number(sec) - EARLY_SEC) * 1000 };
    }
    async ask(url, body) {
        const reply = await request(`${url}?key=${this.server.key}`, this.waitSec, { body });
        if (reply.status === 200)
            return reply.body;
        const why = JSON.stringify(reply.body);
        if (/USER_NOT_FOUND|USER_DISABLED|TOKEN_EXPIRED|INVALID_REFRESH_TOKEN/.test(why))
            throw new AccountGone(why);
        throw new Unreachable(why);
    }
}
