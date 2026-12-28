/** 기기의 뒤로 가기: 열린 창, 지금 화면이 할 일, 처음 화면으로 가기 순서로 하나만 한다. */
export class BackKey {
    constructor(scenes, windows, cues, 
    /** 처음 화면. 다른 곳에서 뒤로 가면 여기로 온다 */
    home, 
    /** 처음 화면처럼 여기서도 게임을 끌 수 있다 */
    doors = []) {
        this.scenes = scenes;
        this.windows = windows;
        this.cues = cues;
        this.home = home;
        this.doors = doors;
        /** 더 할 일이 없어 게임을 꺼도 되면 false */
        this.press = () => {
            if (this.scenes.isCovering || this.windows.back() || this.scenes.back())
                return true;
            if ([this.home, ...this.doors].includes(this.scenes.currentKey))
                return false;
            this.cues.play('tap');
            this.scenes.change(this.home);
            return true;
        };
    }
}
