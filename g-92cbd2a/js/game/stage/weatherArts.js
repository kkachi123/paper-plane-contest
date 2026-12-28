import { weather as cfg } from '../../config/weather.js';
import { seeded } from '../../core/math.js';
import { disc, halo, oval, poly, sprite, stamp, TAU } from './sprites.js';
/** 늘려 쓰는 빛 번짐 그림의 반지름 */
const GLOW = 24;
/** 화면 위로 나가면 아래에서 다시 들어오는 자리. margin만큼 화면 밖에서 이어진다. */
const wrap = (v, span, margin) => (((v % (span + margin * 2)) + span + margin * 2) % (span + margin * 2)) - margin;
const fill = (g, s, color, alpha) => {
    g.globalAlpha = alpha;
    g.fillStyle = color;
    g.fillRect(-s.bleed, -s.bleed, s.w + s.bleed * 2, s.h + s.bleed * 2);
};
/** 위아래 빛깔이 다른 얇은 막 */
const wash = (g, s, c) => {
    const f = g.createLinearGradient(0, 0, 0, s.h);
    f.addColorStop(0, c.top);
    f.addColorStop(1, c.bottom);
    g.globalAlpha = c.alpha * s.power;
    g.fillStyle = f;
    g.fillRect(-s.bleed, -s.bleed, s.w + s.bleed * 2, s.h + s.bleed * 2);
};
/** 큰 빛 번짐. 작은 그림을 늘려 써서 가볍다. */
const glowAt = (g, color, r, x, y, alpha) => stamp(g, halo(color, GLOW), x, y, r / GLOW, alpha);
/** 뭉게구름이 땅에 드리운 그림자. */
const cloud = (seed) => sprite(`cloudShadow${seed}`, 260, (g) => {
    for (let i = 0; i < 6; i++)
        oval(g, (i - 2.5) * 34, (seeded(seed, i) - 0.5) * 30, 40 + seeded(seed, i + 8) * 16, 30 + seeded(seed, i + 16) * 16, cfg.cloudShadow.color);
});
/** 하늘거리며 떠가는 얇은 조각들(꽃잎, 낙엽). */
const flutter = (g, s, c) => {
    for (let i = 0; i < c.count; i++) {
        const sway = s.time * (0.6 + seeded(i, 4)) + i;
        const x = wrap(seeded(i, 1) * 400 + s.time * c.wind + Math.sin(sway) * 18, s.w, 12);
        const y = wrap(seeded(i, 2) * 900 + s.distance * c.drift * (0.8 + seeded(i, 3) * 0.4), s.h, 12);
        const r = c.size * (0.7 + seeded(i, 5) * 0.6);
        g.globalAlpha = c.alpha * s.power;
        oval(g, x, y, r, r * (0.35 + 0.35 * Math.abs(Math.cos(sway * 1.7))), c.colors[i % c.colors.length], sway);
    }
};
/** 하늘 그리기 목록. 새 날씨는 여기에 추가한다. */
const skies = {
    cloudShadow: (g, s) => {
        const c = cfg.cloudShadow;
        for (let i = 0; i < c.count; i++) {
            const y = wrap(seeded(i, 1) * 900 + s.distance * c.drift + i * 330, s.h, 160);
            stamp(g, cloud(i), wrap(seeded(i, 2) * 400 + s.time * c.wind, s.w, 160), y, 1 + seeded(i, 3) * 0.5, c.alpha * s.power);
        }
    },
    pollen: (g, s) => flutter(g, s, cfg.pollen),
    leaves: (g, s) => flutter(g, s, cfg.leaves),
    wattle: (g, s) => flutter(g, s, cfg.wattle),
    moonlight: (g, s) => {
        const c = cfg.moonlight;
        glowAt(g, c.color, c.moon, s.w * 0.8, 0, c.moonAlpha * s.power);
        for (let i = 0; i < c.beams; i++) {
            const x = s.w * (0.1 + (i / c.beams) * 1.2) + Math.sin(s.time * 0.25 + i * 2) * 14;
            const wide = c.width * (0.6 + seeded(i, 1) * 0.8);
            const beam = g.createLinearGradient(0, 0, 0, s.h);
            beam.addColorStop(0, c.color);
            beam.addColorStop(1, `${c.color}00`);
            g.globalAlpha = c.alpha * s.power * (0.7 + 0.3 * Math.sin(s.time * 0.5 + i));
            g.fillStyle = beam;
            g.beginPath();
            g.moveTo(x, -s.bleed);
            g.lineTo(x + wide, -s.bleed);
            g.lineTo(x + wide * 1.7 - s.h * c.slant, s.h);
            g.lineTo(x - s.h * c.slant, s.h);
            g.fill();
        }
    },
    firefly: (g, s) => {
        const c = cfg.firefly;
        for (let i = 0; i < c.count; i++) {
            const x = wrap(seeded(i, 1) * 400 + Math.sin(s.time * 0.7 + i * 3) * 22, s.w, 14);
            const y = wrap(seeded(i, 2) * 900 + s.distance * (0.75 + seeded(i, 3) * 0.3) + Math.cos(s.time * 0.9 + i) * 16, s.h, 14);
            const lit = s.power * Math.max(0, Math.sin(s.time * (1.1 + seeded(i, 4)) + i * 2)) ** 0.6;
            stamp(g, halo(c.color, c.glow), x, y, 1, c.alpha * lit);
            g.globalAlpha = lit;
            disc(g, x, y, c.size, c.core);
        }
    },
    gloom: (g, s) => fill(g, s, cfg.gloom.color, cfg.gloom.alpha * s.power),
    rain: (g, s) => {
        const c = cfg.rain;
        const n = c.count * s.power;
        g.globalAlpha = c.alpha * (0.6 + 0.4 * s.power);
        g.strokeStyle = c.color;
        g.lineWidth = c.width;
        g.beginPath();
        for (let i = 0; i < n; i++) {
            const fall = seeded(i, 2) * 1400 + s.time * c.speed * (0.8 + seeded(i, 3) * 0.4);
            const y = wrap(fall, s.h, c.length);
            const lean = c.lean * (0.3 + 0.7 * s.power);
            const x = wrap(seeded(i, 1) * 700 - y * lean, s.w, 20);
            g.moveTo(x, y);
            g.lineTo(x + c.length * lean, y - c.length);
        }
        g.stroke();
        // 물 위에 떨어진 자리의 동그라미
        g.lineWidth = 1.2;
        for (let i = 0; i < n * 0.35; i++) {
            const t = (s.time * 1.6 + seeded(i, 5)) % 1;
            const k = Math.floor(s.time * 1.6 + seeded(i, 5));
            g.globalAlpha = c.alpha * (1 - t);
            g.beginPath();
            g.ellipse(seeded(i * 31 + k, 6) * s.w, seeded(i * 31 + k, 7) * s.h, 2 + t * 9, 1 + t * 5, 0, 0, TAU);
            g.stroke();
        }
    },
    snow: (g, s) => {
        const c = cfg.snow;
        g.globalAlpha = c.alpha;
        for (let i = 0; i < c.count * s.power; i++) {
            const near = seeded(i, 3);
            const y = wrap(seeded(i, 2) * 1400 + s.time * c.speed * (0.6 + near * 0.8) + s.distance * 0.5, s.h, 8);
            const x = wrap(seeded(i, 1) * 700 + Math.sin(s.time * 0.8 + i) * 14 + s.time * c.wind, s.w, 8);
            disc(g, x, y, c.size * (0.5 + near * 0.8), c.color);
        }
    },
    sandstorm: (g, s) => {
        const c = cfg.sandstorm;
        fill(g, s, c.haze, c.hazeAlpha * s.power);
        g.strokeStyle = c.color;
        g.lineWidth = c.width;
        g.lineCap = 'round';
        g.globalAlpha = c.alpha * s.power;
        g.beginPath();
        for (let i = 0; i < c.count; i++) {
            const near = 0.6 + seeded(i, 3) * 0.8;
            const x = wrap(seeded(i, 1) * 900 + s.time * c.speed * near, s.w, c.length);
            const y = wrap(seeded(i, 2) * 900 + s.distance * c.drift, s.h, 20) + Math.sin(s.time * 1.3 + i) * 5;
            g.moveTo(x - c.length * near, y);
            g.quadraticCurveTo(x - (c.length * near) / 2, y - 7, x, y);
        }
        g.stroke();
    },
    dusk: (g, s) => wash(g, s, cfg.dusk),
    dawn: (g, s) => wash(g, s, cfg.dawn),
    cityGlow: (g, s) => {
        const c = cfg.cityGlow;
        for (let i = 0; i < c.count; i++) {
            const y = wrap(seeded(i, 2) * 900 + s.distance, s.h, c.glow);
            const lit = 0.65 + 0.35 * Math.sin(s.time * (0.8 + seeded(i, 3)) + i * 2);
            glowAt(g, c.colors[i % c.colors.length], c.glow * (0.7 + seeded(i, 4) * 0.6), seeded(i, 1) * s.w, y, c.alpha * s.power * lit);
        }
    },
    skyLantern: (g, s) => {
        const c = cfg.skyLantern;
        for (let i = 0; i < c.count; i++) {
            const near = 0.7 + seeded(i, 3) * 0.6;
            const x = wrap(seeded(i, 1) * 400 + Math.sin(s.time * 0.5 + i * 2) * 12, s.w, 20);
            const y = wrap(seeded(i, 2) * 900 + s.distance * c.drift * near - s.time * c.rise, s.h, 24);
            const r = c.size * near;
            stamp(g, halo(c.color, c.glow), x, y, near, c.alpha * s.power);
            g.globalAlpha = s.power;
            poly(g, [[x - r, y - r * 1.1], [x + r, y - r * 1.1], [x + r * 0.7, y + r], [x - r * 0.7, y + r]], c.color);
            oval(g, x, y + r * 0.2, r * 0.45, r * 0.6, c.core);
            oval(g, x, y + r, r * 0.72, r * 0.2, c.frame);
        }
    },
    mist: (g, s) => {
        const c = cfg.mist;
        const puff = halo(c.color, GLOW);
        for (let i = 0; i < c.count; i++) {
            const x = wrap(seeded(i, 1) * 700 + s.time * c.wind * (0.6 + seeded(i, 3)), s.w, c.wide);
            const y = wrap(i * 173 + s.distance * c.drift, s.h, c.high);
            g.globalAlpha = c.alpha * s.power;
            g.drawImage(puff.img, x - c.wide, y - c.high, c.wide * 2, c.high * 2);
        }
    },
    /** 강이 흐르던 자리를 따라 굽이치는 은하수. */
    milkyWay: (g, s) => {
        const c = cfg.milkyWay;
        for (let i = Math.floor((s.distance - c.glow) / c.gap); i <= (s.distance + s.h + c.glow) / c.gap; i++) {
            const d = i * c.gap;
            const x = s.riverX(d) + (seeded(i, 1) - 0.5) * c.spread;
            glowAt(g, c.colors[Math.abs(i) % c.colors.length], c.glow * (0.8 + seeded(i, 2) * 0.5), x, s.distance + s.h - d, c.alpha * s.power);
        }
        for (let i = Math.floor(s.distance / c.dustGap); i <= (s.distance + s.h) / c.dustGap; i++) {
            const d = i * c.dustGap;
            const off = (seeded(i, 3) + seeded(i, 4) - 1) * c.spread * 1.3;
            g.globalAlpha = s.power * (0.4 + seeded(i, 5) * 0.6);
            disc(g, s.riverX(d) + off, s.distance + s.h - d, 0.6 + seeded(i, 6) * 1.1, c.dust);
        }
    },
    twinkle: (g, s) => {
        const c = cfg.twinkle;
        for (let i = 0; i < c.count; i++) {
            const deep = 0.25 + seeded(i, 3) * 0.35;
            g.globalAlpha = s.power * (0.35 + 0.65 * Math.abs(Math.sin(s.time * (0.5 + seeded(i, 4)) + i)));
            disc(g, seeded(i, 1) * s.w, wrap(seeded(i, 2) * 900 + s.distance * deep, s.h, 4), c.size * (0.5 + seeded(i, 5)), c.color);
        }
    },
};
export const drawWeather = (g, kind, sky) => {
    skies[kind](g, sky);
    g.globalAlpha = 1;
};
