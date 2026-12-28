import { look } from '../../config/look.js';
const L = look.lane;
const color = look.colors.danger;
/** 점점 빨라지는 깜빡임(0~1). 빠르기를 시간에 따라 더해 나가므로 중간에 튀지 않는다. */
const blink = ({ time, sec }) => {
    const turns = L.blink.from * time + ((L.blink.to - L.blink.from) * time * time) / (2 * sec);
    return 0.5 - 0.5 * Math.cos(Math.PI * 2 * turns);
};
/** 돌진해 지나갈 자리. 몸통 폭 그대로의 붉은 띠를 깔고, 화살표가 점점 빠르게 흘러간다. */
export const drawChargeLane = (g, e, w) => {
    const dx = w.to.x - e.x;
    const dy = w.to.y - e.y;
    const len = Math.hypot(dx, dy);
    const r = e.radius;
    g.save();
    g.translate(e.x, e.y);
    g.rotate(Math.atan2(dy, dx));
    g.beginPath();
    g.arc(0, 0, r, Math.PI / 2, Math.PI * 1.5);
    g.arc(len, 0, r, -Math.PI / 2, Math.PI / 2);
    g.closePath();
    g.fillStyle = g.strokeStyle = color;
    g.globalAlpha = L.alpha + L.blink.alpha * blink(w);
    g.fill();
    g.globalAlpha = L.edgeAlpha;
    g.lineWidth = L.edge;
    g.stroke();
    g.clip();
    arrows(g, r * L.arrow.size, len + r, w);
    g.restore();
};
const arrows = (g, k, end, { time, sec }) => {
    const { gap, thick, speed, boost, alpha } = L.arrow;
    const tip = k * 0.7;
    g.globalAlpha = alpha;
    g.beginPath();
    for (let x = ((speed * time + (boost * time * time) / sec) % gap) - gap; x < end; x += gap) {
        g.moveTo(x, -k);
        g.lineTo(x + thick, -k);
        g.lineTo(x + thick + tip, 0);
        g.lineTo(x + thick, k);
        g.lineTo(x, k);
        g.lineTo(x + tip, 0);
        g.closePath();
    }
    g.fill();
};
