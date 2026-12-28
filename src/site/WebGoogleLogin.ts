import type { GoogleErrand, IGoogleLogin } from '../game/account/IGoogleLogin.js';
import type { GoogleKey } from '../game/cloud/ICloud.js';

const PAGE = 'https://accounts.google.com/o/oauth2/v2/auth';
/** 돌아왔을 때 내가 보낸 것이 맞는지 보려고 적어 두는 표시 */
const KEY = 'note-pilot-login';

/** 웹의 구글 로그인: 구글의 페이지로 갔다가 이 페이지로 돌아온다. 돌아올 주소는 구글에 미리 등록해 두어야 한다. */
export class WebGoogleLogin implements IGoogleLogin {
  constructor(private readonly client: string) {}

  ask(errand: GoogleErrand): Promise<null> {
    const state = Array.from(crypto.getRandomValues(new Uint8Array(16)), (n) => n.toString(16).padStart(2, '0')).join('');
    sessionStorage.setItem(KEY, JSON.stringify({ state, errand }));
    const query = { client_id: this.client, redirect_uri: this.home, response_type: 'token', scope: 'openid email', state, prompt: 'select_account' };
    location.assign(`${PAGE}?${new URLSearchParams(query)}`);
    // 뒤로 가기로 돌아오면 브라우저가 떠나기 전의 화면을 그대로 되살린다. 그만둔 것으로 본다
    return new Promise((stop) => addEventListener('pageshow', (e) => e.persisted && stop(null), { once: true }));
  }

  returned(): { errand: GoogleErrand; key: GoogleKey } | null {
    const got = new URLSearchParams(location.hash.slice(1));
    if (!got.has('state')) return null;
    history.replaceState(null, '', this.home);
    const sent = JSON.parse(sessionStorage.getItem(KEY) ?? 'null') as { state: string; errand: GoogleErrand } | null;
    sessionStorage.removeItem(KEY);
    const value = got.get('access_token');
    return sent && value && got.get('state') === sent.state ? { errand: sent.errand, key: { kind: 'access_token', value } } : null;
  }

  forget(): void {
    /* 갈 때마다 계정을 고르게 하므로 할 일이 없다 */
  }

  private get home(): string {
    return location.origin + location.pathname.replace(/index\.html$/, '');
  }
}
