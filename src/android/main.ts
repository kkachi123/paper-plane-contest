import { startApp } from '../app.js';
import { AndroidHost } from './AndroidHost.js';

/** 안드로이드 앱의 시작점: 같은 게임을 앱에 잇는다. 테스트용 저장은 쓰지 않는다. */
startApp({ host: new AndroidHost(), trial: false });
