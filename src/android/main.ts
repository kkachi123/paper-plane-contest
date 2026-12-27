import { startApp } from '../app.js';
import { rank } from '../config/rank.js';
import { FirestoreBoard } from '../game/rank/FirestoreBoard.js';
import { GuestAccount } from '../game/rank/GuestAccount.js';
import { AndroidHost } from './AndroidHost.js';

const { server, waitSec } = rank;

/** 안드로이드 앱의 시작점: 같은 게임을 앱에 잇고 랭킹 서버를 붙인다. 테스트용 저장은 쓰지 않는다. */
startApp({
  host: new AndroidHost(),
  trial: false,
  board: (storage) => (server.project ? new FirestoreBoard(server, new GuestAccount(server, storage, waitSec), waitSec) : null),
});
