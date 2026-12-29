import { startApp } from '../app.js';
import { openCloud } from '../game/cloud/openCloud.js';

/** itch.io에 올리는 웹 게임의 시작점. itch.io는 게임을 자기 페이지 안의 창에 넣는데 구글은 그런 창에서 로그인을 막으므로, 구글 없이 게스트로만 연다. */
startApp({ trial: false, cloud: openCloud });
