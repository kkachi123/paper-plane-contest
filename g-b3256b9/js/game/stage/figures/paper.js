import { look } from '../../../config/look.js';
import { seeded } from '../../../core/math.js';
import { fading, stamp } from '../sprites.js';
import { soften, still } from './glow.js';
const S = look.greatSword;
const F = look.fleet;
const face = (g, p) => g.rotate(Math.atan2(p.vy, p.vx) + Math.PI / 2);
/** 종이 칼이 지나간 하얀 초승달. 위쪽이 날이다 */
const arc = (r, { color, light }) => still(`slash:${color}`, r, 1.5, (g) => {
    g.beginPath();
    g.arc(0, 0.55, 1.2, Math.PI * 1.12, Math.PI * 1.88);
    g.quadraticCurveTo(0, -0.62, Math.cos(Math.PI * 1.12) * 1.2, 0.55 + Math.sin(Math.PI * 1.12) * 1.2);
    g.closePath();
    soften(g, color, 0.2);
    const f = g.createLinearGradient(0, -0.7, 0, 0.1);
    for (const [at, c] of [[0, '#ffffff'], [0.4, light], [1, color]])
        f.addColorStop(at, c);
    g.fillStyle = f;
    g.fill();
});
/** 앞으로 나아가며 옅어지는 칼바람 */
export const slash = (g, p, def) => {
    const base = g.globalAlpha;
    const s = arc(Math.round(p.radius), def);
    for (const [back, alpha] of [[16, 0.25], [8, 0.45], [0, 1]]) {
        g.globalAlpha = base * alpha * (1 - p.spent ** 2 * 0.7);
        stamp(g, s, 0, back);
    }
    g.globalAlpha = base;
};
const balloonSprite = (r, { color, light }) => still(`balloon:${color}`, r, 1.7, (g) => {
    g.beginPath();
    g.ellipse(0, 0, 0.95, 1.05, 0, 0, Math.PI * 2);
    soften(g, color, 0.35);
    const f = g.createRadialGradient(-0.35, -0.4, 0.1, 0, 0, 1.1);
    f.addColorStop(0, light);
    f.addColorStop(1, color);
    g.fillStyle = f;
    g.fill();
    g.fillStyle = color;
    g.beginPath();
    for (const [x, y] of [[0, 0.95], [0.3, 1.4], [-0.3, 1.4]])
        g.lineTo(x, y);
    g.closePath();
    g.fill();
});
/** 출렁이며 날아가는 물풍선. 높이 떠오를수록 커 보인다 */
export const balloon = (g, p, def) => {
    const wobble = Math.sin(p.age * 26) * 0.12;
    const lift = 1 + Math.sin(p.spent * Math.PI) * 0.45;
    g.rotate(p.age * 5);
    g.scale(lift * (1 + wobble), lift * (1 - wobble));
    stamp(g, balloonSprite(Math.round(p.radius), def), 0, 0);
};
/** 위로 나는 작은 종이비행기 한 장 */
const paperPlane = (r, tint) => still(`fleet:${tint}`, r, 1.6, (g) => {
    g.beginPath();
    for (const [x, y] of [[0, -1.2], [0.85, 0.9], [0, 0.5], [-0.85, 0.9]])
        g.lineTo(x, y);
    g.closePath();
    soften(g, tint, 0.4);
    for (const [fill, pts] of [['#ffffff', [[0, -1.2], [0, 0.5], [-0.85, 0.9]]], [tint, [[0, -1.2], [0.85, 0.9], [0, 0.5]]]]) {
        g.fillStyle = fill;
        g.beginPath();
        for (const [x, y] of pts)
            g.lineTo(x, y);
        g.closePath();
        g.fill();
    }
});
/** 아이들이 던진 비행기라 색이 저마다 다르다 */
export const fleet = (g, p) => {
    const tint = F.colors[Math.floor(seeded(Math.round(p.spec.x), Math.round(p.spec.y)) * F.colors.length)];
    g.rotate(Math.sin(p.age * 5 + p.spec.x) * 0.1);
    stamp(g, paperPlane(Math.round(p.radius), tint), 0, 0);
};
/** 종이를 접어 만든 긴 칼. 원점은 손잡이이고 위쪽이 칼끝이다 */
const longSword = (g, length, w, { color, light }) => {
    const tip = -length;
    const hilt = -S.hilt;
    g.beginPath();
    for (const [x, y] of [[-w, hilt], [-w * 0.8, tip + w * 2.6], [0, tip], [w * 0.8, tip + w * 2.6], [w, hilt]])
        g.lineTo(x, y);
    g.closePath();
    soften(g, color, w * 0.7);
    g.fillStyle = light;
    g.fill();
    // 접힌 쪽은 그늘지고, 가운데로 접은 줄이 지나간다
    g.fillStyle = S.shade;
    g.beginPath();
    for (const [x, y] of [[0, tip], [w * 0.8, tip + w * 2.6], [w, hilt], [0, hilt]])
        g.lineTo(x, y);
    g.closePath();
    g.fill();
    g.fillStyle = S.guard;
    g.beginPath();
    g.roundRect(-w * 1.9, hilt - 5, w * 3.8, 12, 5);
    g.fill();
};
/** 검이 휩쓴 부채꼴 빛. 화면만 한 그림이라 작게 한 장만 그려 두고 늘려 쓴다. 위쪽이 진하고 시계 반대쪽으로 갈수록 옅다 */
const trail = ({ color }) => still(`swordTrail:${color}`, S.trailRadius, 1, (g) => {
    const f = g.createRadialGradient(0, 0, 0.15, 0, 0, 0.97);
    for (const [at, c] of [[0, fading(color)], [0.6, color], [1, '#ffffff']])
        f.addColorStop(at, c);
    g.fillStyle = f;
    const step = S.lag / S.steps;
    for (let i = 0; i < S.steps; i++) {
        g.globalAlpha = 1 - i / S.steps;
        g.beginPath();
        g.moveTo(0, 0);
        g.arc(0, 0, 0.97, -Math.PI / 2 - step * (i + 1), -Math.PI / 2 - step * i);
        g.closePath();
        g.fill();
    }
});
/** 거대 종이 검: 휩쓴 자리에 부채꼴 빛이 남는다. */
export const sword = (g, p, def) => {
    const base = g.globalAlpha;
    const length = p.spec.reach ?? 0;
    const show = Math.min(1, (1 - p.spent) / S.fade);
    face(g, p);
    g.save();
    // 오른쪽에서 왼쪽으로 벨 때는 뒤집는다
    g.scale(p.spec.vx < 0 ? 1 : -1, 1);
    stamp(g, trail(def), 0, 0, length / S.trailRadius, show * S.trail * Math.min(1, p.spent / S.grow));
    g.restore();
    g.globalAlpha = base * show;
    longSword(g, length, p.radius * 0.6, def);
    g.globalAlpha = base;
};
