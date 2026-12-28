/** 서버에서 계정이 사라졌다. */
export class AccountGone extends Error {
}
/** 로그인한 지 오래되어 다시 로그인해야 한다. */
export class LoginTooOld extends Error {
}
