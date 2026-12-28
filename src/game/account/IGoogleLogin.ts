import type { GoogleKey } from '../cloud/ICloud.js';

/** 왜 로그인하는지: 이어 붙이려고, 계정을 지우려고 */
export type GoogleErrand = 'connect' | 'remove';

/** 구글 로그인 창을 여는 일. 웹은 페이지를 떠났다가 돌아오고, 앱은 창을 띄워 답을 받는다. */
export interface IGoogleLogin {
  /** 그만두었으면 null. 페이지를 떠나는 웹에서는 답이 오지 않는다 */
  ask(errand: GoogleErrand): Promise<GoogleKey | null>;
  /** 떠났다가 돌아온 것이면 그 까닭과 열쇠. 한 번만 준다 */
  returned(): { errand: GoogleErrand; key: GoogleKey } | null;
  /** 다음에 계정을 다시 고르게 한다 */
  forget(): void;
}
