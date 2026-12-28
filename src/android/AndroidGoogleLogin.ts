import { registerPlugin } from '@capacitor/core';
import type { GoogleErrand, IGoogleLogin } from '../game/account/IGoogleLogin.js';
import type { GoogleKey } from '../game/cloud/ICloud.js';

/** android의 GoogleLoginPlugin.java */
const plugin = registerPlugin<{ ask(o: { client: string }): Promise<{ idToken?: string }>; forget(): Promise<void> }>('GoogleLogin');

/** 안드로이드의 구글 로그인: 기기에 있는 구글 계정을 고르는 창을 띄운다. */
export class AndroidGoogleLogin implements IGoogleLogin {
  constructor(private readonly client: string) {}

  async ask(_errand: GoogleErrand): Promise<GoogleKey | null> {
    const { idToken } = await plugin.ask({ client: this.client });
    return idToken ? { kind: 'id_token', value: idToken } : null;
  }

  returned(): null {
    return null;
  }

  forget(): void {
    void plugin.forget();
  }
}
