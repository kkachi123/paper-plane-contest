import { look } from '../../config/look.js';
import { clamp } from '../../core/math.js';
import { flakeSprite } from './figures/ice.js';
import { orbiting } from './figures/orb.js';
import { drawHostileShot, drawShot } from './ShotView.js';
import { disc, halo, oval, poly, stamp, starPoints, TAU } from './sprites.js';
const c = look.colors;
const Z = look.bolt;
/** 불꽃 줄기는 이 시간 동안 날아간 만큼 길다 */
const STREAK_SEC = 0.045;
/** 효과 종류마다 그리는 법. t는 남은 수명(1→0). 새 종류는 여기에 추가한다. */
const kinds = {
    flash: (g, f, t, x, y) => {
        g.globalAlpha = t * 0.7;
        disc(g, x, y, f.size * (1.1 - t * 0.4), '#ffffff');
    },
    glow: (g, f, t, x, y) => {
        g.globalAlpha = 1;
        stamp(g, halo(f.color, look.gather.glow), x, y, (f.size / look.gather.glow) * (0.7 + 0.3 * t), t);
    },
    flare: (g, f, t, x, y) => {
        g.globalAlpha = Math.min(1, t * 2);
        const s = f.size * (0.6 + 0.4 * t);
        g.save();
        g.translate(x, y);
        poly(g, starPoints(4, s, s * 0.22), f.color);
        poly(g, starPoints(4, s * 0.55, s * 0.18), '#ffffff');
        g.restore();
    },
    streak: (g, f, t, x, y) => {
        g.globalAlpha = Math.min(1, t * 2);
        g.strokeStyle = f.color;
        g.lineWidth = f.size * t;
        g.lineCap = 'round';
        g.beginPath();
        g.moveTo(x, y);
        g.lineTo(x - f.vx * STREAK_SEC, y - f.vy * STREAK_SEC);
        g.stroke();
    },
    /** 꺾이며 뻗는 번개. 파르르 떨리는 굵은 줄기가 번쩍인 뒤, 가는 잔상만 남아 사라진다 */
    bolt: (g, f, t, x, y) => {
        const strike = clamp((t - Z.strike) / (1 - Z.strike), 0, 1);
        const seed = f.spin * 9 + Math.floor((strike > 0 ? f.life : 0) * Z.flicker) * 1.7;
        const n = Math.max(2, Math.round(f.size / Z.step));
        const off = (i) => (i <= 0 || i >= n ? 0 : Math.sin(i * 12.99 + seed * 4.1) * Z.swing);
        g.save();
        g.translate(x, y);
        g.rotate(f.angle);
        g.lineCap = g.lineJoin = 'round';
        g.beginPath();
        g.moveTo(0, 0);
        for (let i = 1; i <= n; i++)
            g.lineTo((i / n) * f.size, off(i));
        if (strike > 0) {
            for (let i = 1; i < n; i += Z.twig.every) {
                const [bx, by] = [(i / n) * f.size, off(i)];
                const a = Math.sign(by || 1) * Z.twig.turn;
                const l = Z.twig.length * (0.5 + 0.5 * Math.abs(Math.sin(i * 7 + seed)));
                g.moveTo(bx, by);
                g.lineTo(bx + Math.cos(a) * l * 0.5, by + Math.sin(a) * l * 0.35);
                g.lineTo(bx + Math.cos(a) * l, by + Math.sin(a) * l);
            }
        }
        const thick = f.width * (0.35 + 0.65 * strike);
        const show = Math.min(1, t / Z.strike);
        for (const [w, color, alpha] of [[Z.glow.width, f.edge, Z.glow.alpha * strike], [Z.edge.width, f.edge, Z.edge.alpha * show], [1, f.color, show], [Z.core, '#ffffff', strike]]) {
            g.lineWidth = thick * w;
            g.strokeStyle = color;
            g.globalAlpha = alpha;
            g.stroke();
        }
        g.restore();
    },
    /** 눈꽃 무늬가 퍼졌다가 녹는다 */
    frost: (g, f, t, x, y) => {
        g.save();
        g.globalAlpha = Math.min(1, t * 1.6) * 0.85;
        g.translate(x, y);
        g.rotate(f.spin * 0.1 + (1 - t) * 0.4);
        stamp(g, flakeSprite(Math.round(f.size), f.color, '#ffffff'), 0, 0, 0.35 + 0.65 * (1 - t * t * t));
        g.restore();
    },
    spark: (g, f, t, x, y) => {
        g.globalAlpha = Math.min(1, t * 1.6);
        disc(g, x, y, f.size, f.color);
    },
    /** 뭉게뭉게 부풀었다 사라지는 종이 먼지 */
    puff: (g, f, t, x, y) => {
        g.globalAlpha = 0.8 * t;
        disc(g, x, y, f.size * (1.25 - t * 0.6), f.color);
    },
    star: (g, f, t, x, y) => {
        g.globalAlpha = Math.min(1, t * 2.5);
        g.save();
        g.translate(x, y);
        g.rotate(f.life * f.spin);
        const s = f.size * (0.5 + 0.5 * t);
        poly(g, starPoints(5, s + 2.4, s * 0.5 + 2.4), look.ink);
        poly(g, starPoints(5, s, s * 0.5), f.color);
        g.restore();
    },
    /** 나선으로 감고 돌며 멀어지는 별. size는 끝에 닿는 거리 */
    swirl: (g, f, t, x, y) => {
        const a = f.angle + (1 - t) * 5;
        const r = f.size * (0.35 + 0.65 * (1 - t * t));
        g.globalAlpha = Math.min(1, t * 3);
        g.save();
        g.translate(x + Math.cos(a) * r, y + Math.sin(a) * r);
        g.rotate(a);
        poly(g, starPoints(5, 9.4, 5.4), look.ink);
        poly(g, starPoints(5, 7, 3.5), f.color);
        g.restore();
    },
    /** 비행기를 감싼 보호막. 끝나기 직전에 옅어진다 */
    bubble: (g, f, t, x, y) => {
        const r = f.size * (1 + Math.sin(f.life * 14) * 0.04);
        g.globalAlpha = Math.min(1, t * 5) * 0.28;
        disc(g, x, y, r, f.color);
        g.globalAlpha = Math.min(1, t * 5);
        g.strokeStyle = '#ffffff';
        g.lineWidth = 3;
        g.beginPath();
        g.arc(x, y, r, 0, TAU);
        g.stroke();
    },
    /** 집중 사격의 조준 고리. 맞힐수록 한 바퀴를 채우고, 다 차면 네 귀에 눈금이 선다 */
    aim: (g, f, _t, x, y) => {
        const full = f.angle >= TAU;
        const path = () => {
            g.beginPath();
            g.arc(x, y, f.size, -Math.PI / 2, -Math.PI / 2 + f.angle);
            for (let i = 0; full && i < 4; i++) {
                const [c, s] = [Math.cos((i * TAU) / 4), Math.sin((i * TAU) / 4)];
                g.moveTo(x + c * (f.size - 5), y + s * (f.size - 5));
                g.lineTo(x + c * (f.size + 7), y + s * (f.size + 7));
            }
            g.stroke();
        };
        g.globalAlpha = 1;
        g.lineCap = 'round';
        g.strokeStyle = look.ink;
        g.lineWidth = f.width + 3;
        path();
        g.strokeStyle = f.color;
        g.lineWidth = f.width;
        path();
    },
    coin: (g, f, _t, x, y) => {
        g.globalAlpha = 1;
        const w = f.size * Math.abs(Math.cos(f.life * f.spin));
        oval(g, x, y, w + 1.8, f.size + 1.8, look.ink);
        oval(g, x, y, w, f.size, f.color);
    },
    ring: (g, f, t, x, y) => {
        g.globalAlpha = t;
        g.strokeStyle = f.color;
        g.lineWidth = 5 * t;
        g.beginPath();
        g.arc(x, y, f.size * (1 - t * t), 0, TAU);
        g.stroke();
    },
    scrap: (g, f, t, x, y) => {
        g.save();
        g.globalAlpha = Math.min(1, t * 2);
        g.translate(x, y);
        g.rotate(f.life * f.spin);
        g.scale(1, Math.cos(f.life * f.spin * 1.7));
        g.fillStyle = f.color;
        g.fillRect(-f.size / 2, -f.size / 2, f.size, f.size);
        g.restore();
    },
};
/** 효과 조각들을 그린다. under를 적으면 적 아래나 위에 그릴 것만 고른다. 무대 밖(강화 화면)에서도 쓴다. */
export const drawBursts = (g, list, under) => {
    for (const f of list)
        if (under === undefined || f.under === under)
            kinds[f.kind](g, f, f.life / f.max, f.x + (f.anchor?.x ?? 0), f.y + (f.anchor?.y ?? 0));
    g.globalAlpha = 1;
};
/** 탄, 구체, 처치 효과. 탄은 모두 빛줄기이고, 빨강은 적의 탄에만 쓴다. */
export class EffectView {
    constructor(shots, def) {
        this.shots = shots;
        this.def = def;
    }
    mine(g, projectiles) {
        for (const p of projectiles)
            if (!p.hostile)
                drawShot(g, p, this.shots[p.spec.shape]);
    }
    /** 적이 쏘기 직전 몸 앞으로 모여드는 붉은 기운. */
    gathers(g, enemies) {
        const q = look.gather;
        for (const e of enemies) {
            const u = e.gathering;
            if (u <= 0)
                continue;
            const y = e.y + e.radius * q.drop;
            stamp(g, halo(c.danger, q.glow), e.x, y, 0.4 + u * 0.8, 0.8 * u);
            for (let i = 0; i < q.motes; i++) {
                const a = (i / q.motes) * TAU + u * 1.5;
                const r = q.reach * (1 - ((u * 1.6 + i / q.motes) % 1));
                disc(g, e.x + Math.cos(a) * r, y + Math.sin(a) * r, q.mote, c.danger);
            }
            disc(g, e.x, y, q.core * u + 1.4, '#ffffff');
            disc(g, e.x, y, q.core * u, c.danger);
        }
    }
    /** 적의 탄. 다른 모든 것 위에 그린다. */
    hostile(g, projectiles) {
        for (const p of projectiles)
            if (p.hostile)
                drawHostileShot(g, p, this.shots[p.spec.shape], p.radius * this.def.dangerScale);
    }
    /** 비행기 둘레를 도는 구슬 */
    orbs(g, orbs, plane) {
        for (const o of orbs)
            orbiting(g, o, plane, look.orb.r, this.shots.orbShot);
    }
}
