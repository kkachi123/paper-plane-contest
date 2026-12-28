import { timer } from '../../config/text.js';
import { poses } from '../character/poses.js';
import { badge } from './badge.js';
import { coinWidth, priceTag } from './goldLabel.js';
import { newDot, tileCard, wornMark } from './tile.js';
import { drawCharacter } from '../stage/CharacterView.js';
import { planeSprite, PlaneView } from '../stage/PlaneView.js';
import { drawBursts } from '../stage/EffectView.js';
import { stamp } from '../stage/sprites.js';
/** 꾸미기 화면의 칸, 설명, 비행기 미리보기를 그린다. */
export class ClosetView {
    constructor(ctx) {
        this.ctx = ctx;
        this.flying = new PlaneView();
    }
    /** 버튼 글자: 가진 것이면 던지기, 아니면 해금. 값이나 조건은 버튼이 아니라 칸과 설명에 적는다. */
    actionText(item) {
        const { closet, text } = this.ctx;
        return closet.owns(item) ? text.start : text.closet.unlock;
    }
    /** 무대 오른쪽에 떠 있는 비행기의 자리. */
    planeAt(time) {
        const { plane: P } = this.ctx.layout().closet;
        return { x: P.x, y: P.y + Math.sin(time * P.bobSpeed) * P.bob };
    }
    /** 날고 있는 모습 그대로 크게 보여 준다. 불꽃과 비행운은 아래 버튼 줄 앞에서 자른다. */
    plane(r, { model, flair }, time, fx) {
        const { closet: { plane: P, tab } } = this.ctx.layout();
        const { x, y } = this.planeAt(time);
        const g = r.ctx;
        g.save();
        g.beginPath();
        g.rect(0, 0, this.ctx.config.world.width, tab.y);
        g.clip();
        g.save();
        g.translate(x, y);
        g.scale(P.zoom, P.zoom);
        this.flying.main(g, { model, flair, x: 0, y: 0, bank: 0, climb: 0, roll: 0, lift: 0, scale: 1, visible: true }, time);
        g.restore();
        g.restore();
        drawBursts(g, fx);
    }
    tile(r, c, item, { picked, worn }) {
        const { closet, hangar, config: { theme: t } } = this.ctx;
        const all = this.ctx.layout();
        const { closet: { tile: L }, type } = all;
        const owned = closet.owns(item);
        tileCard(r, t, c, L.radius, owned, picked);
        const x = c.x + c.w / 2;
        r.withAlpha(owned ? 1 : L.lockedAlpha, () => {
            if (item.slot === 'plane') {
                badge(r, t, item.ability.badge, c.x + L.badge.at, c.y + L.badge.at, L.badge.size);
                stamp(r.ctx, planeSprite(hangar.model(item)), x, c.y + L.planeY, L.planeScale);
            }
            // 머리 모양은 모자나 두건에 가려지지 않게 벗겨서 보여 준다
            else
                this.fitting(r, c, item.slot, item.slot === 'hair' ? { ...closet.outfit(item), hat: undefined, cut: undefined } : closet.outfit(item));
        });
        const y = c.y + c.h - L.nameUp;
        if (!owned && item.unlock.kind === 'gold')
            priceTag(r, t, all, item.unlock.amount, x - coinWidth(r, all, item.unlock.amount, type.small) / 2, y, type.small, t.navy);
        else
            r.text(this.tileText(item), x, y, { size: type.small, color: owned ? t.navy : t.muted, align: 'center', maxWidth: c.w - 10 });
        if (worn)
            wornMark(r, t, c);
        else if (closet.isNew(item))
            newDot(r, t, c);
    }
    /** 칸 안에서 걸쳐 본 주인공. 칸 밖으로 나간 부분은 자른다. */
    fitting(r, c, slot, outfit) {
        const { closet: { fitting, tile: fit }, type } = this.ctx.layout();
        const at = fitting[slot];
        const g = r.ctx;
        g.save();
        g.beginPath();
        g.rect(c.x + 2, c.y + 2, c.w - 4, c.h - fit.nameUp - type.small - 2);
        g.clip();
        drawCharacter(g, { x: c.x + c.w / 2, y: c.y + at.y, size: at.size, pose: { ...poses.ready(0), turn: at.turn ?? 0 }, outfit }, outfit);
        g.restore();
    }
    /** 설명 칸: 이름과 오른쪽 위의 필요한 것(값이나 진행도), 그 아래에 비행기가 열어 주는 능력과 얻는 조건. 어떤 것이든 같은 자리에 같은 모양으로 적는다. */
    info(r, item) {
        const { closet, text: { closet: words }, config: { theme: t } } = this.ctx;
        const all = this.ctx.layout();
        const { closet: { info: L }, type } = all;
        const { unlock: u } = item;
        r.roundRect(L.x, L.y, L.w, L.h, L.radius, t.white, t.navy, 3);
        const locked = !closet.owns(item);
        const lines = [];
        if (item.slot === 'plane')
            lines.push({ mark: item.ability.badge, words: words.opens.replace('{name}', item.ability.name), color: t.ability });
        if (locked && u.kind === 'record') {
            lines.push({ mark: words.lines.goal, words: u.goal, color: t.navy });
            if (u.note)
                lines.push({ mark: '', words: u.note, color: t.muted });
        }
        const rows = L.rowY[lines.length];
        const left = L.x + L.padX;
        const right = L.x + L.w - L.padX;
        const top = L.y + rows[0];
        r.text(item.name, left, top, { size: type.body, color: t.navy });
        if (locked && u.kind === 'gold')
            priceTag(r, t, all, u.amount, right - coinWidth(r, all, u.amount, type.label), top, type.label, t.navy);
        else if (locked)
            r.text(this.progress(item, words.now), right, top, { size: type.label, color: t.navy, align: 'right', maxWidth: right - left - r.measure(item.name, type.body) - L.padX });
        const indent = r.measure(words.lines.goal, type.label) + L.labelGap;
        const size = L.badge[lines.length];
        lines.forEach(({ mark, words: line, color }, i) => {
            const y = L.y + rows[i + 1];
            if (typeof mark === 'string')
                r.text(mark, left, y, { size: type.label, color: t.muted });
            else
                badge(r, t, mark, left, y - type.label * 0.36 - size / 2, size);
            r.text(line, left + indent, y, { size: type.label, color, maxWidth: right - left - indent });
        });
    }
    /** 칸에 적는 글자: 가진 것은 이름, 쌓아서 얻는 것은 진행도, 한 판에 채우는 것은 특수 조건이라는 말. */
    tileText(item) {
        const { closet, text: { closet: words } } = this.ctx;
        if (closet.owns(item) || item.unlock.kind !== 'record')
            return item.name;
        return item.unlock.oneRun ? words.tile.oneRun : this.progress(item, words.tile);
    }
    /** 조건에 얼마나 다가갔는지. forms는 unit마다 적는 모양 */
    progress(item, forms) {
        const now = this.ctx.closet.progress(item);
        if (!now)
            return '';
        const show = (v) => (now.unit === 'time' ? timer(v) : v.toLocaleString('ko-KR'));
        return forms[now.unit].replace('{v}', show(now.value)).replace('{goal}', show(now.goal));
    }
}
