/** 진동 계약. pattern은 울림과 쉼을 번갈아 적은 시간(ms). */
export interface IHaptics {
  buzz(pattern: readonly number[]): void;
}

export interface HapticsConfig {
  /** 울리는 시간에 곱하는 값. 0이면 끔 */
  strength: number;
}

/** 브라우저 진동. 지원하지 않는 기기(아이폰 등)에서는 아무 일도 하지 않는다. */
export class BrowserHaptics implements IHaptics {
  constructor(private readonly def: HapticsConfig) {}

  buzz(pattern: readonly number[]): void {
    if (this.def.strength <= 0 || !('vibrate' in navigator)) return;
    // 짝수 칸이 울림, 홀수 칸이 쉼이다
    navigator.vibrate(pattern.map((ms, i) => (i % 2 ? ms : Math.round(ms * this.def.strength))));
  }
}
