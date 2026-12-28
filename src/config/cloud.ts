/** 서버(Firebase)의 주소. 앱에 들어가는 공개 값이며 비밀이 아니다. 지키는 일은 server/firestore.rules가 한다. */
export interface ServerDef {
  /** 비어 있으면 랭킹과 계정을 끈 채로 연다 */
  project: string;
  key: string;
  /** 구글 로그인 창이 이 게임을 알아보는 번호(웹 클라이언트 ID). 비어 있으면 구글 로그인 없이 연다 */
  google: string;
}

/** 서버와 주고받는 일의 수치. maxLetters는 서버 규칙(server/firestore.rules)에도 들어가므로, 고치면 서버에도 다시 올린다. */
export const cloud = {
  server: { project: 'paper-plane-contest', key: 'AIzaSyCwZVNjJFaZMNctq4pkFBLuvNoljSQn7fM', google: '373185035460-7ipesuc2dnm8utl68dikutmj4sa35arn.apps.googleusercontent.com' } as ServerDef,
  /** 서버의 답을 기다리는 시간(초) */
  waitSec: 8,
  save: {
    /** 저장의 모양이 바뀌어 예전 게임이 읽을 수 없게 되면 1씩 올린다 */
    form: 1,
    /** 게임을 켤 때 서버의 저장을 기다리는 시간(초). 넘으면 먼저 열고 나중에 맞춘다 */
    openSec: 4,
    /** 마지막으로 바뀌고 이만큼(초) 조용하면 올린다. 이어서 사는 것을 한 번에 모은다 */
    quietSec: 8,
    /** 서버가 받아 주는 저장의 길이(글자) */
    maxLetters: 200_000,
    /** 서버에 올리지 않고 기기에만 두는 것 */
    deviceOnly: ['settings', 'language', 'resetMark', 'openRun', 'guest', 'rank', 'started', 'cloud', 'touched', 'tuning', 'playLog'],
    /** 로그아웃하거나 계정을 지워도 기기에 남기는 것 */
    stays: ['settings', 'language', 'resetMark'],
  },
  /** 로그인한 지 이만큼(초) 지났으면 계정을 지우기 전에 다시 로그인하게 한다. 서버가 방금 로그인한 사람만 지우게 해 준다 */
  freshLoginSec: 240,
};

export type SaveDef = (typeof cloud)['save'];
