import { biomes, scenery as cfg } from '../../config/scenery.js';
import { clamp, lerp, seeded } from '../../core/math.js';
export const parse = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
export const css = (c, alpha = 1) => `rgba(${Math.round(c[0])},${Math.round(c[1])},${Math.round(c[2])},${alpha})`;
export const mix = (a, b, t) => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];
export const smooth = (a, b, v) => {
    const t = clamp((v - a) / (b - a), 0, 1);
    return t * t * (3 - 2 * t);
};
const palette = biomes.map((b) => ({
    ground: parse(b.ground), groundAlt: parse(b.groundAlt), shore: parse(b.shore), water: parse(b.water),
}));
/** 거리 → 풍경. 배치와 색을 시드로 정해 같은 거리는 늘 같은 풍경이 된다. */
export class Scenery {
    constructor() {
        this.cells = new Map();
    }
    /** 거리 d의 구간과, 다음 구간으로 섞이는 정도. */
    at(d) {
        const n = biomes.length;
        const raw = Math.max(0, d) / cfg.biomeLength;
        const i = Math.floor(raw);
        const into = (raw - i) * cfg.biomeLength;
        const t = smooth(cfg.biomeLength - cfg.blend, cfg.biomeLength, into);
        return { i: i % n, next: (i + 1) % n, t };
    }
    biome(d) {
        return biomes[this.section(d) % biomes.length];
    }
    /** 출발부터 센 풍경 번호. 풍경 수로 나눈 몫이 바퀴 수가 된다. */
    section(d) {
        const a = this.at(d);
        return Math.floor(Math.max(0, d) / cfg.biomeLength) + (a.t > 0.5 ? 1 : 0);
    }
    /** 지구 한 바퀴 거리(px). */
    get lap() {
        return cfg.biomeLength * biomes.length;
    }
    color(key, d) {
        const a = this.at(d);
        return mix(palette[a.i][key], palette[a.next][key], a.t);
    }
    /** 하늘에 뜬 것들의 그림자 진하기 */
    shadow(d) {
        const a = this.at(d);
        return lerp(biomes[a.i].shadow, biomes[a.next].shadow, a.t);
    }
    /** 거리 d의 날씨. 다음 풍경으로 넘어갈 때는 잦아드는 것과 시작하는 것을 함께 돌려준다. */
    weather(d) {
        const a = this.at(d);
        const into = (Math.max(0, d) % cfg.biomeLength) / (cfg.biomeLength - cfg.blend);
        return [
            ...biomes[a.i].weather.map((w) => ({ kind: w.kind, power: lerp(w.from, w.to, Math.min(1, into)) * (1 - a.t) })),
            ...biomes[a.next].weather.map((w) => ({ kind: w.kind, power: w.from * a.t })),
        ].filter((w) => w.power > 0);
    }
    riverX(d) {
        return cfg.riverMid + Math.sin(d * 0.0031) * 95 + Math.sin(d * 0.0073 + 1) * 34;
    }
    /** 산등성이를 따라 굽이치는 성벽의 가운데. up은 성벽이 시작한 곳에서 잰 거리 */
    wallX(up) {
        return cfg.riverMid + Math.sin(up * 0.0037) * 88 + Math.sin(up * 0.0089) * 26;
    }
    /** from~to 거리 사이에 보이는 볼거리. start는 그 맵이 시작하는 거리(px) */
    landmarks(from, to) {
        const out = [];
        for (let i = Math.max(0, Math.floor(from / cfg.biomeLength)); i * cfg.biomeLength < to; i++) {
            const start = i * cfg.biomeLength;
            for (const def of biomes[i % biomes.length].landmarks ?? [])
                if (start + def.at < to && start + def.at + def.high > from)
                    out.push({ def, start });
        }
        return out;
    }
    /** 볼거리를 가리지 않게 비워 둘 자리인지 */
    taken(d, x) {
        return this.landmarks(d, d + 1).some(({ def, start }) => {
            const up = d - start - def.at;
            if (def.kind === 'wall')
                return Math.abs(x - this.wallX(up)) < cfg.wallHalf + 26;
            return up > -20 && up < def.high && Math.abs(x - def.x) < def.wide / 2 + 16;
        });
    }
    riverWidth(d) {
        const a = this.at(d);
        // 넓어질 때는 천천히 시작해 하구처럼 벌어지게 한다
        return lerp(biomes[a.i].riverWidth, biomes[a.next].riverWidth, a.t ** 2) + Math.sin(d * 0.011) * 7;
    }
    /** from~to 거리 사이의 물체. 먼 것부터 돌려준다. */
    props(from, to) {
        const a = Math.floor(from / cfg.cellH);
        const b = Math.floor(to / cfg.cellH);
        const out = [];
        for (let k = b; k >= a; k--)
            out.push(...this.cell(k));
        for (const k of this.cells.keys())
            if (k < a - 4)
                this.cells.delete(k);
        return out;
    }
    cell(k) {
        const cached = this.cells.get(k);
        if (cached)
            return cached;
        const list = [];
        const def = this.biome((k + 0.5) * cfg.cellH);
        // 소수점 아래는 확률로 하나 더 놓는다
        const count = Math.floor(def.density + seeded(k, 0));
        for (let i = 0; i < count; i++) {
            const r = (j) => seeded(k * 53 + i, j);
            const d = (k + r(1)) * cfg.cellH;
            const kind = this.pick(def.props, r(2));
            const x = lerp(cfg.xMin, cfg.xMax, r(3));
            const size = 0.75 + r(4) * 0.6;
            const wet = Math.abs(x - this.riverX(d)) < this.riverWidth(d) / 2 + 20;
            const likesWater = kind === 'island' || def.riverWidth > 1000;
            if (wet !== likesWater)
                continue;
            if (this.nearStart(d) || this.taken(d, x))
                continue;
            list.push({ kind, x, d, size, seed: Math.floor(r(5) * 1000), tint: def.tint });
        }
        list.sort((p, q) => q.d - p.d);
        this.cells.set(k, list);
        return list;
    }
    /** 출발점(과 한 바퀴 돌아온 자리) 근처인지. 아이들이 서 있어서 비워 둔다. */
    nearStart(d) {
        const into = ((d % this.lap) + this.lap) % this.lap;
        return into < cfg.clearAhead || into > this.lap - cfg.clearBehind;
    }
    pick(weights, roll) {
        const entries = Object.entries(weights);
        let left = roll * entries.reduce((s, e) => s + e[1], 0);
        for (const [kind, w] of entries)
            if ((left -= w) <= 0)
                return kind;
        return entries[0][0];
    }
}
