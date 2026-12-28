import { startApp } from '../app.js';
import { openBoard } from '../game/rank/openBoard.js';

/** 누구나 여는 웹 게임의 시작점: 앱과 같은 랭킹을 쓰고, 테스트용 저장은 쓰지 않는다. */
startApp({ trial: false, board: openBoard });
