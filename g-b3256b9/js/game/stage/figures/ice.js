import { fading, stamp } from '../sprites.js';
import { soften, still } from './glow.js';
/** 얼음 결정의 크기(px) */
const CRYSTAL = 6.5;
const crystalSprite = ({ color, light }) => still(`crystal:${color}`, CRYSTAL, 1.6, (g) => {
    const face = (pts, fill, alpha) => {
        g.globalAlpha = alpha;
        g.fillStyle = fill;
        g.beginPath();
        for (const [x, y] of pts)
            g.lineTo(x, y);
        g.closePath();
        g.fill();
    };
    g.beginPath();
    for (const [x, y] of [[0, -1.25], [0.48, -0.35], [0.3, 0.75], [-0.3, 0.75], [-0.48, -0.35]])
        g.lineTo(x, y);
    g.closePath();
    soften(g, color, 0.42);
    face([[0, -1.25], [0.48, -0.35], [0.3, 0.75], [-0.3, 0.75], [-0.48, -0.35]], light, 0.9);
    face([[0, -1.25], [0.48, -0.35], [0.3, 0.75], [0.04, 0.75], [0.1, -0.3]], color, 0.55);
    face([[0, -1.25], [0.1, -0.3], [0.04, 0.75], [-0.12, 0.75], [-0.16, -0.3]], '#ffffff', 0.95);
});
/** 나는 쪽을 향하는 얼음 결정 */
export const crystal = (g, p, def) => {
    g.rotate(Math.atan2(p.vy, p.vx) + Math.PI / 2);
    stamp(g, crystalSprite(def), 0, 0, def.size);
};
/** 가지 여섯 개짜리 눈꽃. 칸은 1이 가지 길이다 */
export const flakeSprite = (r, color, light) => still(`flake:${color}`, r, 1.5, (g) => {
    const mist = g.createRadialGradient(0, 0, 0, 0, 0, 1.4);
    mist.addColorStop(0, `${color}66`);
    mist.addColorStop(1, fading(color));
    g.fillStyle = mist;
    g.fillRect(-1.5, -1.5, 3, 3);
    g.beginPath();
    for (let i = 0; i < 6; i++) {
        const a = (i * Math.PI) / 3;
        const at = (d, turn = 0) => [Math.cos(a + turn) * d, Math.sin(a + turn) * d];
        g.moveTo(0, 0);
        g.lineTo(...at(1));
        for (const s of [-1, 1]) {
            g.moveTo(...at(0.5));
            g.lineTo(...at(0.82, s * 0.36));
        }
    }
    g.lineCap = 'round';
    for (const [w, c, alpha] of [[0.34, color, 0.4], [0.2, color, 0.75], [0.1, light, 1]]) {
        g.lineWidth = w;
        g.strokeStyle = c;
        g.globalAlpha = alpha;
        g.stroke();
    }
});
/** 돌며 날아가는 눈꽃 */
export const flake = (g, p, def) => {
    g.rotate(p.travelled * (def.spin ?? 0));
    stamp(g, flakeSprite(Math.round(p.radius * 1.5), def.color, def.light), 0, 0);
};
