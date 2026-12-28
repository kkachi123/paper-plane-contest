import { versionText } from '../../config/text.js';
import { release } from '../../config/version.js';
import { pointInRect } from '../../core/math.js';
import { CanvasButton } from '../../core/ui/CanvasButton.js';
import { googleIcon, pencilIcon } from '../view/icons.js';
import { LanguageSwitch } from '../view/LanguageSwitch.js';
import { GameWindow } from './GameWindow.js';
import { LinkWindow } from './LinkWindow.js';
import { RankNameWindow } from './RankNameWindow.js';
import { RemoveWindow } from './RemoveWindow.js';
/** 환경설정 창. 줄은 config/settings.ts를 그대로 따른다. */
export class SettingsWindow extends GameWindow {
    constructor(ctx, { language = false } = {}) {
        super(ctx, ctx.text.settings.title);
        /** 로그아웃: 서버에 저장하는 동안 busy, 저장하지 못하면 failed */
        this.leaving = 'idle';
        const { layout, text, settings } = ctx;
        const stepper = () => ({ ...layout().secondaryButton, fontSize: layout().settings.stepper.fontSize });
        this.languages = language ? new LanguageSwitch(ctx, () => this.languageRect()) : null;
        this.languages?.addTo(this.buttons);
        settings.defs.forEach((def, i) => {
            if (def.steps.length === 2) {
                this.buttons.add({ hit: (p) => this.hitSwitch(p, i), render: (r) => this.switch(r, def, i) }, 'switchOn', () => this.flip(def));
                return;
            }
            this.buttons.add(new CanvasButton(() => this.stepRect(i, -1), text.settings.less, stepper), 'step', () => this.shift(def, -1));
            this.buttons.add(new CanvasButton(() => this.stepRect(i, 1), text.settings.more, stepper), 'step', () => this.shift(def, 1));
        });
        if (ctx.members)
            this.addAccount(ctx.members);
        if (ctx.rank)
            this.addNaming(ctx.rank);
        this.buttons.add(new CanvasButton(() => this.closeRect(), text.close, layout().secondaryButton), 'close', () => ctx.windows.close());
    }
    onOpen() {
        super.onOpen();
        if (this.leaving !== 'busy')
            this.leaving = 'idle';
    }
    /** 계정 칸의 별명을 누르면 정하거나 바꾼다. */
    addNaming(club) {
        const { layout, windows } = this.ctx;
        const naming = new RankNameWindow(this.ctx, club, () => windows.close());
        const name = { hit: (p) => p !== null && pointInRect(p, this.accountRect(layout().settings.account.name)), render: () => undefined };
        this.buttons.add(name, 'open', () => (this.leaving === 'busy' ? 'limit' : windows.open(naming)));
    }
    /** 계정 칸: 게스트면 구글 연결, 구글이면 로그아웃. 계정 삭제는 늘 있다. */
    addAccount(members) {
        const { ctx } = this;
        const { layout, text, windows } = ctx;
        const words = text.account;
        const style = () => ({ ...layout().secondaryButton, fontSize: layout().settings.account.fontSize });
        const only = (shows, button) => ({ hit: (p) => shows() && button.hit(p), render: (r, pressed) => shows() && button.render(r, pressed) });
        const { account: L } = layout().settings;
        const faces = { idle: words.logout, busy: words.leaving, failed: words.leaveFailed };
        this.buttons
            .add(only(() => members.canGoogle && !members.isGoogle, new CanvasButton(() => this.accountRect(L.connect), { icon: googleIcon, label: words.connect }, style)), 'open', () => windows.open(new LinkWindow(ctx, members)))
            .add(only(() => members.isGoogle, new CanvasButton(() => this.accountRect(L.logout), () => faces[this.leaving], style)), 'tap', () => this.logout(members))
            .add(new CanvasButton(() => this.accountRect(members.isGoogle ? L.removeWide : members.canGoogle ? L.remove : L.removeOnly), words.remove, style), 'open', () => (this.leaving === 'busy' ? 'limit' : windows.open(new RemoveWindow(ctx, members))));
    }
    logout(members) {
        if (this.leaving === 'busy')
            return 'limit';
        this.leaving = 'busy';
        void members.logout().then((done) => (this.leaving = done ? 'busy' : 'failed'));
    }
    get accountHeight() {
        return this.ctx.members ? this.ctx.layout().settings.account.h : 0;
    }
    /** 계정 칸 안에서 잰 자리를 화면의 자리로 바꾼다. */
    accountRect({ x, y, w, h }) {
        const { footer, account } = this.ctx.layout().settings;
        const p = this.panel();
        return { x: p.x + account.card.x + x, y: p.y + p.h - footer - account.h + account.card.y + y, w, h };
    }
    account(r, members) {
        const { config: { theme: t }, layout, text } = this.ctx;
        const { settings: { account: L }, type } = layout();
        const c = this.accountRect({ x: 0, y: 0, w: L.card.w, h: L.card.h });
        r.roundRect(c.x, c.y, c.w, c.h, L.card.radius, t.sky, t.navy, 2.5);
        const name = members.name || text.account.noName;
        r.text(name, c.x + L.padX, c.y + L.textY, { size: type.body, color: t.navy, maxWidth: L.nameW });
        pencilIcon(r, c.x + L.padX + Math.min(L.nameW, r.measure(name, type.body)) + L.pencil, c.y + L.textY - 6, L.pencil, t.navy);
        const who = members.isGoogle ? text.account.state[members.saveState] : text.account.guest;
        const right = c.x + c.w - L.padX;
        r.text(who, right, c.y + L.textY, { size: type.small, color: t.muted, align: 'right' });
        if (members.isGoogle)
            googleIcon(r, right - r.measure(who, type.small) - L.mark, c.y + L.textY - 5, L.mark, t.navy);
    }
    panel() {
        const L = this.ctx.layout().settings;
        const h = L.row.y + (this.ctx.settings.defs.length + this.first) * L.row.h + this.accountHeight + L.footer;
        return { x: L.panel.x, y: L.panel.y - h / 2, w: L.panel.w, h };
    }
    content(r, p) {
        const { config, layout, settings, text } = this.ctx;
        const t = config.theme;
        const { settings: L, type } = layout();
        if (this.languages) {
            r.text(text.settings.language, p.x + L.row.padX, this.rowY(-1), { size: type.body, color: t.navy, baseline: 'middle' });
            this.languages.render(r);
        }
        settings.defs.forEach((def, i) => {
            r.text(def.label(), p.x + L.row.padX, this.rowY(i), { size: type.body, color: t.navy, baseline: 'middle' });
            if (def.steps.length > 2)
                this.bars(r, def, i);
        });
        if (this.ctx.members)
            this.account(r, this.ctx.members);
        r.text(versionText(text, release), p.x + p.w / 2, p.y + p.h - L.versionGap, { size: type.small, color: t.muted, align: 'center' });
    }
    shift(def, by) {
        const { settings } = this.ctx;
        const before = settings.step(def);
        settings.shift(def, by);
        return settings.step(def) === before ? 'limit' : 'step';
    }
    flip(def) {
        const { settings } = this.ctx;
        const on = settings.step(def) > 0;
        settings.shift(def, on ? -1 : 1);
        return on ? 'switchOff' : 'switchOn';
    }
    /** 언어 줄이 맨 위를 쓰면 나머지는 한 줄씩 밀린다. */
    get first() {
        return this.languages ? 1 : 0;
    }
    languageRect() {
        const { languageW: w, switch: { h } } = this.ctx.layout().settings;
        return { x: this.right - w, y: this.rowY(-1) - h / 2, w, h };
    }
    /** i번째 줄의 가운데 높이. */
    rowY(i) {
        const { row } = this.ctx.layout().settings;
        return this.panel().y + row.y + (this.first + i + 0.5) * row.h;
    }
    get right() {
        const { panel, row } = this.ctx.layout().settings;
        return panel.x + panel.w - row.padX;
    }
    /** 막대 묶음의 너비. 줄마다 칸 수가 달라도 버튼 자리는 같게 가장 긴 줄에 맞춘다. */
    get barsWidth() {
        const { bar } = this.ctx.layout().settings.stepper;
        const most = Math.max(...this.ctx.settings.defs.map((d) => this.barCount(d)));
        return most * (bar.w + bar.gap) - bar.gap;
    }
    /** 첫 칸이 '끔'이면 막대로 세지 않는다. */
    barCount(def) {
        return def.steps[0] === 0 ? def.steps.length - 1 : def.steps.length;
    }
    stepRect(i, side) {
        const { button: s, gap } = this.ctx.layout().settings.stepper;
        const x = side > 0 ? this.right - s : this.right - s * 2 - gap * 2 - this.barsWidth;
        return { x, y: this.rowY(i) - s / 2 - 2, w: s, h: s };
    }
    bars(r, def, i) {
        const { theme: t } = this.ctx.config;
        const { button, bar, gap } = this.ctx.layout().settings.stepper;
        const count = this.barCount(def);
        const filled = this.ctx.settings.step(def) + count - def.steps.length + 1;
        const mid = this.right - button - gap - this.barsWidth / 2;
        const left = mid - (count * (bar.w + bar.gap) - bar.gap) / 2;
        if (filled === 0) {
            r.text(this.ctx.text.settings.off, mid, this.rowY(i) + 1, { size: this.ctx.layout().type.body, color: t.muted, align: 'center', baseline: 'middle' });
            return;
        }
        for (let k = 0; k < count; k++)
            r.roundRect(left + k * (bar.w + bar.gap), this.rowY(i) - bar.h / 2, bar.w, bar.h, 3, k < filled ? t.coral : t.empty, t.navy, 2);
    }
    hitSwitch(p, i) {
        const { row, panel } = this.ctx.layout().settings;
        return p !== null && p.x >= panel.x && p.x <= panel.x + panel.w && Math.abs(p.y - this.rowY(i)) <= row.h / 2;
    }
    switch(r, def, i) {
        const { theme: t } = this.ctx.config;
        const { type, settings: L } = this.ctx.layout();
        const { w, h, knob } = L.switch;
        const on = this.ctx.settings.step(def) > 0;
        const x = this.right - w;
        const y = this.rowY(i);
        r.roundRect(x, y - h / 2, w, h, h / 2, on ? t.coral : t.empty, t.navy, 3);
        r.circle(on ? x + w - h / 2 : x + h / 2, y, knob, t.white, t.navy, 2.5);
        r.text(on ? this.ctx.text.settings.on : this.ctx.text.settings.off, on ? x + (w - h) / 2 + 4 : x + h + (w - h) / 2 - 4, y + 1, { size: type.small, color: on ? t.white : t.navy, align: 'center', baseline: 'middle' });
    }
    closeRect() {
        const { close, footer } = this.ctx.layout().settings;
        const p = this.panel();
        return { x: p.x + (p.w - close.w) / 2, y: p.y + p.h - footer + 6, w: close.w, h: close.h };
    }
}
