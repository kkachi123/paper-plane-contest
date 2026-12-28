import type { IRankBoard } from '../rank/IRankBoard.js';

/** 구글 로그인이 돌려주는 열쇠. 서버가 이것으로 누구인지 확인한다. */
export interface GoogleKey {
  kind: 'id_token' | 'access_token';
  value: string;
}

/** 서버에 보이는 출입증. */
export interface Pass {
  id: string;
  token: string;
  until: number;
}

/** 기기에 두기 전의 계정. adopt해야 이 기기의 계정이 된다. */
export interface Session extends Pass {
  refresh: string;
}

/** 서버에서 계정이 사라졌다. */
export class AccountGone extends Error {}
/** 로그인한 지 오래되어 다시 로그인해야 한다. */
export class LoginTooOld extends Error {}

/** 이 기기의 계정. 게스트로 시작해서 구글을 이어 붙일 수 있다. */
export interface IAccount {
  /** 만든 적이 없으면 빈 글자 */
  readonly id: string;
  readonly isGoogle: boolean;
  /** 로그인한 지 얼마 되지 않아 계정을 지울 수 있다 */
  readonly isFresh: boolean;
  /** 출입증을 받는다. 계정이 없으면 게스트로 만든다 */
  enter(): Promise<Pass>;
  /** 지금 게스트에 구글을 이어 붙인다. 그 구글로 만든 계정이 이미 있으면 false */
  link(key: GoogleKey): Promise<boolean>;
  /** 그 구글의 계정에 들어간다. 없으면 만든다. 기기의 계정은 아직 바꾸지 않는다 */
  open(key: GoogleKey): Promise<Session>;
  adopt(session: Session): void;
  /** 서버의 계정을 지우고 기기에서도 잊는다 */
  remove(): Promise<void>;
  forget(): void;
}

/** 서버에 둔 저장. */
export interface CloudCopy {
  /** 올릴 때마다 1씩 는다. 다른 기기가 먼저 올렸는지 이것으로 안다 */
  rev: number;
  form: number;
  data: string;
  /** 올린 때(ms) */
  at: number;
}

/** 서버의 저장 칸. 사람마다 하나뿐이다. */
export interface ICloudSave {
  /** pass를 주면 그 계정의 것을 읽는다. 올린 적이 없으면 null */
  read(pass?: Pass): Promise<CloudCopy | null>;
  /** late: 다른 기기가 먼저 올렸다 */
  write(copy: Omit<CloudCopy, 'at'>): Promise<'kept' | 'late'>;
  remove(): Promise<void>;
}

/** 게임이 쓰는 서버의 모든 것. */
export interface ICloud {
  account: IAccount;
  board: IRankBoard;
  saves: ICloudSave;
}
