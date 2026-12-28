import { startApp } from '../app.js';
import { cloud } from '../config/cloud.js';
import { openCloud } from '../game/cloud/openCloud.js';
import { WebGoogleLogin } from './WebGoogleLogin.js';

const { google } = cloud.server;
/** 누구나 여는 웹 게임의 시작점: 앱과 같은 서버를 쓰고, 테스트용 저장은 쓰지 않는다. */
startApp({ trial: false, cloud: openCloud, google: google ? new WebGoogleLogin(google) : null });
