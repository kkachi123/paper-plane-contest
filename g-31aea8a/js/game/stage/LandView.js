import { look } from '../../config/look.js';
import { playground as pg, scenery as cfg } from '../../config/scenery.js';
import { lerp, seeded } from '../../core/math.js';
import { css } from '../scenery/Scenery.js';
import { drawLandmark } from './landmarkArts.js';
import { propSprite } from './propSprites.js';
import { stamp } from './sprites.js';
import { drawWeather } from './weatherArts.js';
/** 땅의 색을 나눠 칠하는 띠 높이와, 물가를 잇는 점 사이의 거리(px) */
const BAND = 40;
const STEP = 12;
/** 흔들릴 때 빈틈이 보이지 않게 더 그리는 폭 */
const BLEED = 20;
/** 위에서 내려다본 땅: 바탕, 물길, 운동장, 나무와 바위. 그 위에 옅은 막을 덮어 적과 탄이 도드라지게 하고, 날씨를 얹는다. 날씨도 적과 탄보다 아래라 무엇도 가리지 않는다. */
export class LandView {
    constructor(w, def) {
        this.w = w;
        this.def = def;
    }
    render(g, s, distance, h, time, rush) {
        /** 거리 → 화면 세로 위치 */
        const y = (d) => distance + h - d;
        const top = distance + h + BLEED;
        const low = distance - BLEED * 2;
        this.ground(g, s, low, top, y);
        this.river(g, s, low, top, y, 13, 'shore');
        this.river(g, s, low, top, y, 0, 'water');
        this.ripples(g, s, low, top, y, time);
        const start = distance - (distance % s.lap);
        for (const at of [start, start + s.lap])
            this.playground(g, (d) => y(d + at), h);
        for (const { def, start: at } of s.landmarks(low, top)) {
            drawLandmark(g, def, { y: (d) => y(d + at), low: low - at, top: top - at, wallX: (d) => s.wallX(d - def.at) });
        }
        // 빠를수록 땅 위의 물체가 세로로 늘어져 흐른다
        const tall = 1 + look.streak * rush;
        for (const p of s.props(distance - 60 * tall, distance + h + 60 * tall))
            stamp(g, propSprite(p.kind, p.seed, p.tint), p.x, y(p.d), p.size, 1, tall);
        this.veil(g, s, distance, h);
        const sky = { time, distance, w: this.w, h, bleed: BLEED, riverX: (d) => s.riverX(d) };
        for (const w of s.weather(distance + h / 2))
            drawWeather(g, w.kind, { ...sky, power: w.power });
    }
    ground(g, s, low, top, y) {
        for (let d = Math.ceil(top / BAND) * BAND; d > low; d -= BAND) {
            g.fillStyle = css(s.color('ground', d));
            g.fillRect(-BLEED, y(d), this.w + BLEED * 2, BAND + 1);
        }
        for (let i = Math.floor((low - 80) / 90); i <= (top + 80) / 90; i++) {
            const d = i * 90;
            g.fillStyle = css(s.color('groundAlt', Math.max(0, d)), 0.6);
            g.beginPath();
            g.ellipse(seeded(i, 1) * this.w, y(d), 60 + seeded(i, 2) * 90, 26 + seeded(i, 3) * 34, seeded(i, 4) - 0.5, 0, Math.PI * 2);
            g.fill();
        }
    }
    river(g, s, low, top, y, grow, key) {
        const half = (d) => Math.max(0, s.riverWidth(d) / 2 + grow);
        const a = Math.floor(low / STEP) * STEP;
        const b = Math.ceil(top / STEP) * STEP;
        let wet = false;
        g.beginPath();
        for (let d = b; d >= a; d -= STEP) {
            wet || (wet = half(d) > 0);
            g.lineTo(s.riverX(d) - half(d), y(d));
        }
        if (!wet)
            return;
        for (let d = a; d <= b; d += STEP)
            g.lineTo(s.riverX(d) + half(d), y(d));
        g.closePath();
        const fill = g.createLinearGradient(0, y(b), 0, y(a));
        for (let i = 0; i <= 4; i++)
            fill.addColorStop(i / 4, css(s.color(key, lerp(b, a, i / 4))));
        g.fillStyle = fill;
        g.fill();
    }
    ripples(g, s, low, top, y, time) {
        g.strokeStyle = 'rgba(255,255,255,.55)';
        g.lineWidth = 1.6;
        g.beginPath();
        for (let i = Math.floor(low / 34); i <= top / 34; i++) {
            const d = i * 34;
            const half = Math.min(s.riverWidth(d) / 2 - 10, 230);
            if (half < 4)
                continue;
            const x = s.riverX(d) + (seeded(i, 7) - 0.5) * 2 * half + Math.sin(time * 1.4 + i) * 4;
            const len = 5 + seeded(i, 8) * 9;
            g.moveTo(x - len, y(d));
            g.quadraticCurveTo(x, y(d) - 3, x + len, y(d));
        }
        g.stroke();
    }
    /** 트랙, 학교, 만국기. y는 출발점에서 잰 거리를 화면 위치로 바꾼다. */
    playground(g, y, h) {
        if (y(cfg.biomeLength) > h + BLEED || y(pg.track.from) < -BLEED)
            return;
        const t = pg.track;
        const lane = (k) => {
            const inset = t.inset - k * t.laneGap;
            g.beginPath();
            g.roundRect(inset, y(t.to) - k * t.laneGap, this.w - inset * 2, t.to - t.from + k * t.laneGap * 2, t.radius + k * t.laneGap);
        };
        g.lineWidth = t.lanes * t.laneGap;
        g.strokeStyle = t.fill;
        lane(t.lanes / 2);
        g.stroke();
        g.strokeStyle = pg.line;
        g.lineWidth = 2;
        for (let k = 0; k <= t.lanes; k++) {
            lane(k);
            g.stroke();
        }
        this.school(g, y(pg.school.at));
        for (const d of pg.bunting)
            this.bunting(g, y(d));
    }
    school(g, base) {
        const c = pg.school;
        const box = (x, y, w, hh, fill) => {
            g.fillStyle = fill;
            g.fillRect(x, base + y, w, hh);
        };
        box(38, -84, 284, 84, c.wall);
        box(30, -96, 300, 14, c.roof);
        box(150, -122, 60, 122, c.wall);
        box(143, -134, 74, 14, c.roof);
        for (let i = 0; i < 4; i++) {
            for (const y of [-70, -36])
                for (const x of [50, 224])
                    box(x + i * 23, y, 15, 20, c.window);
        }
        box(166, -28, 28, 28, c.roof);
        g.fillStyle = c.clock;
        g.strokeStyle = c.roof;
        g.lineWidth = 3;
        g.beginPath();
        g.arc(180, base - 96, 13, 0, Math.PI * 2);
        g.fill();
        g.stroke();
        g.beginPath();
        g.moveTo(180, base - 104);
        g.lineTo(180, base - 96);
        g.lineTo(186, base - 93);
        g.stroke();
    }
    bunting(g, at) {
        const n = 13;
        const sag = (u) => at + Math.sin(u * Math.PI) * 26;
        g.strokeStyle = pg.line;
        g.lineWidth = 1.6;
        g.beginPath();
        for (let i = 0; i <= n; i++)
            g.lineTo((i / n) * this.w, sag(i / n));
        g.stroke();
        for (let i = 0; i < n; i++) {
            const u = (i + 0.5) / n;
            g.fillStyle = pg.buntingColors[i % pg.buntingColors.length];
            g.beginPath();
            g.moveTo(u * this.w - 8, sag(u));
            g.lineTo(u * this.w + 8, sag(u));
            g.lineTo(u * this.w, sag(u) + 17);
            g.fill();
        }
    }
    veil(g, s, distance, h) {
        if (this.def.veil <= 0)
            return;
        const fill = g.createLinearGradient(0, 0, 0, h);
        for (let i = 0; i <= 3; i++)
            fill.addColorStop(i / 3, css(s.color('groundAlt', distance + h * (1 - i / 3)), this.def.veil));
        g.fillStyle = fill;
        g.fillRect(-BLEED, -BLEED, this.w + BLEED * 2, h + BLEED * 2);
    }
}
