import { look } from '../../config/look.js';
export const TAU = Math.PI * 2;
/** 선명하게 보이도록 논리 크기보다 크게 그려 둔다 */
const SCALE = 3;
const cache = new Map();
let map = 0;
let stale = [];
const isStale = (k) => k.used < map - look.spriteKeep.maps;
/** 새 맵에 들어섰다. 한동안 쓰지 않은 그림을 지울 목록에 올린다. */
export const enterMap = () => {
    map++;
    stale = [...cache].filter(([, k]) => isStale(k)).map(([key]) => key);
};
/** 지울 그림을 한 프레임에 조금씩 지운다. 지운 그림은 다시 쓸 때 새로 그려진다. */
export const tidySprites = () => {
    for (const key of stale.splice(0, look.spriteKeep.perFrame)) {
        const kept = cache.get(key);
        if (!kept || !isStale(kept))
            continue;
        // 아이폰은 크기를 0으로 줄여야 그림판의 메모리를 바로 돌려준다
        kept.sprite.img.width = kept.sprite.img.height = 0;
        cache.delete(key);
    }
};
/** 따로 둔 그림판에 그린다. 원점은 그림 한가운데. */
const paint = (img, size, draw) => {
    // 크기를 다시 넣으면 쓰던 그림판도 깨끗하게 비워진다
    img.width = img.height = Math.ceil(size * SCALE);
    const g = img.getContext('2d');
    if (!g)
        throw new Error('Canvas 2D is not supported');
    g.scale(SCALE, SCALE);
    g.translate(size / 2, size / 2);
    g.lineJoin = g.lineCap = 'round';
    draw(g);
    return { img, size };
};
/** 한 번 그린 그림을 저장해 두고 다시 쓴다. 지워질 수 있으니 받은 그림을 들고 있지 말고 그릴 때마다 부른다. */
export const sprite = (key, size, draw) => {
    let kept = cache.get(key);
    if (!kept) {
        kept = { sprite: paint(document.createElement('canvas'), size, draw), used: map };
        cache.set(key, kept);
    }
    kept.used = map;
    return kept.sprite;
};
/** 조금씩 달라지는 그림을 정해진 장수까지만 저장한다. 넘치면 가장 오래 쓰지 않은 그림판을 비우고 다시 쓴다. */
export class SpriteRing {
    constructor(limit) {
        this.limit = limit;
        this.kept = new Map();
    }
    get(key, size, draw) {
        const old = this.kept.get(key);
        const s = old ?? paint(this.spare(), size, draw);
        this.kept.delete(key);
        this.kept.set(key, s);
        return s;
    }
    spare() {
        const [oldest] = this.kept;
        if (!oldest || this.kept.size < this.limit)
            return document.createElement('canvas');
        this.kept.delete(oldest[0]);
        return oldest[1].img;
    }
}
export const stamp = (g, s, x, y, scale = 1, alpha = 1, tall = 1) => {
    const size = s.size * scale;
    const high = size * tall;
    const before = g.globalAlpha;
    g.globalAlpha = before * alpha;
    g.drawImage(s.img, x - size / 2, y - high / 2, size, high);
    g.globalAlpha = before;
};
export const disc = (g, x, y, r, fill) => {
    g.fillStyle = fill;
    g.beginPath();
    g.arc(x, y, r, 0, TAU);
    g.fill();
};
export const oval = (g, x, y, rx, ry, fill, turn = 0) => {
    g.fillStyle = fill;
    g.beginPath();
    g.ellipse(x, y, rx, ry, turn, 0, TAU);
    g.fill();
};
export const poly = (g, pts, fill) => {
    g.fillStyle = fill;
    trace(g, pts);
    g.fill();
};
export const trace = (g, pts) => {
    g.beginPath();
    addLoop(g, pts);
};
/** 지금 그리던 길에 닫힌 도형을 하나 더한다. */
export const addLoop = (g, pts) => {
    pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)));
    g.closePath();
};
/** 같은 색의 투명한 끝. 색은 #rrggbb로 적는다. */
export const fading = (color) => `${color}00`;
/** 가운데가 진하고 가장자리로 사라지는 빛 번짐. */
export const halo = (color, r) => sprite(`halo:${color}:${r}`, r * 2, (g) => {
    const f = g.createRadialGradient(0, 0, 0, 0, 0, r);
    f.addColorStop(0, color);
    f.addColorStop(1, fading(color));
    g.fillStyle = f;
    g.fillRect(-r, -r, r * 2, r * 2);
});
/** 뾰족한 별의 꼭짓점. */
export const starPoints = (n, outer, inner) => Array.from({ length: n * 2 }, (_, i) => {
    const a = (i * Math.PI) / n;
    const r = i % 2 ? inner : outer;
    return [Math.cos(a) * r, Math.sin(a) * r];
});
/** 조각들을 한 덩어리로 보고 바깥에만 테두리를 두른다. */
export const inked = (g, pieces, width, ink = look.ink) => {
    g.strokeStyle = ink;
    g.lineWidth = width * 2;
    g.lineJoin = 'round';
    for (const [path] of pieces) {
        g.beginPath();
        path(g);
        g.stroke();
    }
    for (const [path, fill] of pieces) {
        g.fillStyle = fill;
        g.beginPath();
        path(g);
        g.fill();
    }
};
/**
 * 그림이 있는 자리에만 색을 입힌다. amount가 1이면 그 색으로 덮고, 작을수록 원래 색이 남는다.
 * 캔버스의 합성 기능(source-in, source-atop)은 기기에 따라 네모 전체를 칠하므로 쓰지 않고, 점마다 직접 섞는다.
 */
export const dye = (g, color, amount = 1) => {
    const { width, height } = g.canvas;
    const image = g.getImageData(0, 0, width, height);
    const { data } = image;
    const [r, green, b] = [1, 3, 5].map((i) => parseInt(color.slice(i, i + 2), 16) * amount);
    const keep = 1 - amount;
    // 큰 보스는 점이 수십만 개라, 안쪽 반복문 없이 한 번에 섞는다
    for (let i = 0; i < data.length; i += 4) {
        if (data[i + 3] === 0)
            continue;
        data[i] = data[i] * keep + r;
        data[i + 1] = data[i + 1] * keep + green;
        data[i + 2] = data[i + 2] * keep + b;
    }
    g.putImageData(image, 0, 0);
};
/** 그림의 실루엣만 한 색으로 칠한다(그림자, 번쩍임). */
export const silhouette = (key, s, color) => sprite(`flat:${color}:${key}`, s.size, (g) => {
    g.drawImage(s.img, -s.size / 2, -s.size / 2, s.size, s.size);
    dye(g, color);
});
