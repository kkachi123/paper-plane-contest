import { biomes, scenery as cfg, type BiomeDef, type PropKind } from '../../config/scenery.js';
import { clamp, lerp, seeded } from '../../core/math.js';

export interface Prop {
  kind: PropKind;
  x: number;
  /** 출발점에서 떨어진 거리(px) */
  d: number;
  size: number;
  seed: number;
}

export interface Cloud {
  x: number;
  /** 화면 아래에서 위로 잰 위치(px) */
  up: number;
  size: number;
  seed: number;
}

export type RGB = readonly [number, number, number];
type ColorKey = 'ground' | 'groundAlt' | 'shore' | 'water' | 'sky';

const parse = (hex: string): RGB => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16)) as unknown as RGB;
export const mix = (a: RGB, b: RGB, t: number): RGB => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];
export const smooth = (a: number, b: number, v: number): number => {
  const t = clamp((v - a) / (b - a), 0, 1);
  return t * t * (3 - 2 * t);
};

const palette = biomes.map((b) => ({
  ground: parse(b.ground), groundAlt: parse(b.groundAlt), shore: parse(b.shore), water: parse(b.water), sky: parse(b.sky),
}));

/** 거리 → 풍경. 배치와 색을 시드로 정해 같은 거리는 늘 같은 풍경이 된다. */
export class Scenery {
  private readonly cells = new Map<number, Prop[]>();

  /** 거리 d의 구간과, 다음 구간으로 섞이는 정도. */
  private at(d: number): { i: number; next: number; t: number } {
    const n = biomes.length;
    const raw = Math.max(0, d) / cfg.biomeLength;
    const i = Math.floor(raw);
    const into = (raw - i) * cfg.biomeLength;
    const t = smooth(cfg.biomeLength - cfg.blend, cfg.biomeLength, into);
    return { i: i % n, next: (i + 1) % n, t };
  }

  biome(d: number): BiomeDef {
    return biomes[this.section(d) % biomes.length];
  }

  /** 출발부터 센 풍경 번호. 풍경 수로 나눈 몫이 바퀴 수가 된다. */
  section(d: number): number {
    const a = this.at(d);
    return Math.floor(Math.max(0, d) / cfg.biomeLength) + (a.t > 0.5 ? 1 : 0);
  }

  /** 지구 한 바퀴 거리(px). */
  get lap(): number {
    return cfg.biomeLength * biomes.length;
  }

  color(key: ColorKey, d: number): RGB {
    const a = this.at(d);
    return mix(palette[a.i][key], palette[a.next][key], a.t);
  }

  hill(d: number): number {
    const a = this.at(d);
    return lerp(biomes[a.i].hill, biomes[a.next].hill, a.t);
  }

  cloudiness(d: number): number {
    const a = this.at(d);
    return lerp(biomes[a.i].cloud, biomes[a.next].cloud, a.t);
  }

  riverX(d: number): number {
    return 180 + Math.sin(d * 0.0031) * 95 + Math.sin(d * 0.0073 + 1) * 34;
  }

  riverWidth(d: number): number {
    const a = this.at(d);
    // 넓어질 때는 천천히 시작해 하구처럼 벌어지게 한다
    return lerp(biomes[a.i].riverWidth, biomes[a.next].riverWidth, a.t ** 2) + Math.sin(d * 0.011) * 7;
  }

  /** from~to 거리 사이의 물체. 먼 것부터 돌려준다. */
  props(from: number, to: number): Prop[] {
    const a = Math.floor(from / cfg.cellH);
    const b = Math.floor(to / cfg.cellH);
    const out: Prop[] = [];
    for (let k = b; k >= a; k--) out.push(...this.cell(k));
    for (const k of this.cells.keys()) if (k < a - 4) this.cells.delete(k);
    return out;
  }

  clouds(distance: number, height: number, ahead = 200): Cloud[] {
    const pos = distance * cfg.cloudSpeedMul;
    const out: Cloud[] = [];
    const h = cfg.cloudCellH;
    for (let k = Math.floor((pos - 200) / h); k <= Math.floor((pos + height + ahead) / h); k++) {
      const side = seeded(k, 1) > 0.5 ? 1 : 0;
      out.push({ x: side ? 300 + seeded(k, 2) * 150 : 60 - seeded(k, 2) * 150, up: k * h + seeded(k, 3) * h - pos, size: 60 + seeded(k, 4) * 50, seed: k });
    }
    return out;
  }

  private cell(k: number): Prop[] {
    const cached = this.cells.get(k);
    if (cached) return cached;
    const list: Prop[] = [];
    const def = this.biome((k + 0.5) * cfg.cellH);
    const count = Math.round(def.density + (seeded(k, 0) - 0.5) * 2);
    for (let i = 0; i < count; i++) {
      const r = (j: number): number => seeded(k * 53 + i, j);
      const d = (k + r(1)) * cfg.cellH;
      const kind = this.pick(def.props, r(2));
      const x = lerp(cfg.xMin, cfg.xMax, r(3));
      const size = 0.75 + r(4) * 0.6;
      const wet = Math.abs(x - this.riverX(d)) < this.riverWidth(d) / 2 + 20;
      const likesWater = kind === 'island' || def.riverWidth > 1000;
      if (wet !== likesWater) continue;
      if (Math.abs(x - 180) < cfg.clearAround && Math.abs(((d + this.lap / 2) % this.lap) - this.lap / 2) < cfg.clearAround * 2.6) continue;
      list.push({ kind, x, d, size, seed: Math.floor(r(5) * 1000) });
    }
    list.sort((p, q) => q.d - p.d);
    this.cells.set(k, list);
    return list;
  }

  private pick(weights: BiomeDef['props'], roll: number): PropKind {
    const entries = Object.entries(weights) as [PropKind, number][];
    let left = roll * entries.reduce((s, e) => s + e[1], 0);
    for (const [kind, w] of entries) if ((left -= w) <= 0) return kind;
    return entries[0][0];
  }
}
