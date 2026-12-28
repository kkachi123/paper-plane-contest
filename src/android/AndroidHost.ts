import type { AppPlugin } from '@capacitor/app';
import { registerPlugin } from '@capacitor/core';
import type { SplashScreenPlugin } from '@capacitor/splash-screen';
import type { IHost } from '../core/host/IHost.js';

const app = registerPlugin<AppPlugin>('App');
const splash = registerPlugin<SplashScreenPlugin>('SplashScreen');

/** 안드로이드 앱. 뒤로 가기 버튼을 게임에 넘기고, 게임이 준비되면 시작 화면을 걷는다. */
export class AndroidHost implements IHost {
  onBack(press: () => boolean): void {
    void app.addListener('backButton', () => {
      if (!press()) void app.exitApp();
    });
  }

  ready(): void {
    void splash.hide();
  }

  restart(): void {
    location.reload();
  }
}
