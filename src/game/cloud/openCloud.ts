import { cloud } from '../../config/cloud.js';
import type { IStorage } from '../../core/storage/IStorage.js';
import { FirestoreBoard } from '../rank/FirestoreBoard.js';
import { FirebaseAccount } from './FirebaseAccount.js';
import { Firestore } from './Firestore.js';
import { FirestoreSave } from './FirestoreSave.js';
import type { ICloud } from './ICloud.js';

/** 게임이 함께 쓰는 서버를 잇는다. 앱이든 웹이든 같은 서버를 본다. 서버 주소를 비워 두었으면 null */
export const openCloud = (storage: IStorage): ICloud | null => {
  const { server, waitSec, freshLoginSec } = cloud;
  if (!server.project) return null;
  const account = new FirebaseAccount(server, storage, waitSec, freshLoginSec);
  const store = new Firestore(server, account, waitSec);
  return { account, board: new FirestoreBoard(store, account), saves: new FirestoreSave(store, account) };
};
