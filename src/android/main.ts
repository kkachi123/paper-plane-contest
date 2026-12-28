import { startApp } from '../app.js';
import { cloud } from '../config/cloud.js';
import { openCloud } from '../game/cloud/openCloud.js';
import { AndroidGoogleLogin } from './AndroidGoogleLogin.js';
import { AndroidHost } from './AndroidHost.js';

const { google } = cloud.server;
/** 안드로이드 앱의 시작점: 같은 게임을 앱에 잇고 서버를 붙인다. 테스트용 저장은 쓰지 않는다. */
startApp({ host: new AndroidHost(), trial: false, cloud: openCloud, google: google ? new AndroidGoogleLogin(google) : null });
