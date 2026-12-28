/** 브라우저 진동. 지원하지 않는 기기(아이폰 등)에서는 아무 일도 하지 않는다. */
export class BrowserHaptics {
    constructor(def) {
        this.def = def;
        this.supported = 'vibrate' in navigator;
    }
    buzz(pattern) {
        if (this.def.strength <= 0 || !this.supported)
            return;
        // 짝수 칸이 울림, 홀수 칸이 쉼이다
        navigator.vibrate(pattern.map((ms, i) => (i % 2 ? ms : Math.round(ms * this.def.strength))));
    }
}
