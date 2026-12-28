/** 키보드가 다 내려가서 화면 크기가 돌아올 때까지 기다리는 시간(ms) */
const KEYBOARD_MS = 500;
/**
 * 캔버스 위에 겹쳐 두는 진짜 입력 칸. 휴대폰은 사람이 직접 만진 입력 칸에만 키보드를 띄워 주기 때문이다.
 * 키보드가 올라오면 화면이 줄어드는 기기가 있어, 쓰는 동안에는 상자의 높이를 붙들어 게임이 작아지지 않게 한다.
 */
export class DomTextInput {
    /** frame은 캔버스들을 담는 상자, box는 frame을 담고 화면을 채우는 상자, width는 화면의 논리 너비 */
    constructor(frame, box, width, font) {
        this.frame = frame;
        this.box = box;
        this.width = width;
        this.onFocus = null;
        this.el = document.createElement('input');
        this.release = 0;
        const { el } = this;
        el.type = 'text';
        el.hidden = true;
        el.autocomplete = 'off';
        el.spellcheck = false;
        el.setAttribute('autocapitalize', 'off');
        el.setAttribute('autocorrect', 'off');
        el.enterKeyHint = 'done';
        Object.assign(el.style, { position: 'absolute', margin: '0', padding: '0', border: '0', outline: 'none', background: 'transparent', textAlign: 'center', fontFamily: font, userSelect: 'text', opacity: '0' });
        el.style.setProperty('-webkit-user-select', 'text');
        el.addEventListener('focus', () => this.start());
        el.addEventListener('blur', () => this.stop());
        el.addEventListener('keydown', (e) => {
            if (e.key === 'Enter' && !e.isComposing)
                el.blur();
        });
        // 캔버스의 버튼을 누르는 순간 키보드가 먼저 내려가면 버튼이 움직여 빗나간다. 내리는 때는 게임이 정한다
        frame.addEventListener('mousedown', (e) => {
            if (this.focused && e.target !== el)
                e.preventDefault();
        });
        // 아이폰은 키보드를 띄우며 페이지를 밀어 올린다
        window.visualViewport?.addEventListener('scroll', () => this.focused && window.scrollTo(0, 0));
        frame.append(el);
    }
    get value() {
        return this.el.value;
    }
    set value(text) {
        if (this.el.value !== text)
            this.el.value = text;
    }
    get focused() {
        return document.activeElement === this.el;
    }
    place({ x, y, w, h }, { size, color }) {
        const { el, frame } = this;
        const k = frame.clientWidth / this.width;
        Object.assign(el.style, { left: `${x * k}px`, top: `${y * k}px`, width: `${w * k}px`, height: `${h * k}px`, fontSize: `${size * k}px`, color });
        el.hidden = false;
    }
    blur() {
        if (this.focused)
            this.el.blur();
    }
    hide() {
        this.blur();
        this.el.hidden = true;
    }
    start() {
        window.clearTimeout(this.release);
        this.box.style.height = `${this.box.getBoundingClientRect().height}px`;
        this.box.style.bottom = 'auto';
        this.el.style.opacity = '1';
        this.onFocus?.();
        // 만진 자리에 커서가 놓인 다음에 끝으로 옮긴다
        window.setTimeout(() => this.focused && this.el.setSelectionRange(this.value.length, this.value.length));
    }
    stop() {
        this.el.style.opacity = '0';
        window.scrollTo(0, 0);
        this.release = window.setTimeout(() => {
            this.box.style.height = '';
            this.box.style.bottom = '';
        }, KEYBOARD_MS);
    }
}
