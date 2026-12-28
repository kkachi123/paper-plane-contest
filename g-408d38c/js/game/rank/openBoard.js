import { rank } from '../../config/rank.js';
import { FirestoreBoard } from './FirestoreBoard.js';
import { GuestAccount } from './GuestAccount.js';
/** 게임이 함께 쓰는 순위표를 잇는다. 앱이든 웹이든 같은 서버를 본다. 서버 주소를 비워 두었으면 null */
export const openBoard = (storage) => {
    const { server, waitSec } = rank;
    return server.project ? new FirestoreBoard(server, new GuestAccount(server, storage, waitSec), waitSec) : null;
};
