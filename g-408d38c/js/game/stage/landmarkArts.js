import { scenery as cfg } from '../../config/scenery.js';
import { disc, poly, trace } from './sprites.js';
const strokes = (g, color, width, ...paths) => {
    g.strokeStyle = color;
    g.lineWidth = width;
    g.lineCap = g.lineJoin = 'round';
    g.beginPath();
    for (const path of paths)
        path.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)));
    g.stroke();
};
const box = (g, x, y, w, h, fill) => {
    g.fillStyle = fill;
    g.fillRect(x, y, w, h);
};
/** 햇빛을 받는 왼쪽 면과 그늘진 오른쪽 면. (x, y)는 밑변의 가운데 */
const pyramid = (g, x, y, w, h) => {
    const ridge = [x + w * 0.14, y + h * 0.1];
    poly(g, [[x + w * 0.5, y - h * 0.04], [x + w * 0.95, y + h * 0.12], ridge], 'rgba(120,70,30,.22)');
    poly(g, [[x, y - h], ridge, [x - w / 2, y]], '#fbdc9a');
    poly(g, [[x, y - h], [x + w / 2, y], ridge], '#cf9349');
    for (let i = 1; i < 6; i++) {
        const t = i / 6;
        strokes(g, 'rgba(160,104,48,.4)', 1.4, [[x - (w / 2) * t, y - h * (1 - t)], [x + w * 0.14 * t, y - h * (1 - t) + h * 0.1 * t], [x + (w / 2) * t, y - h * (1 - t)]]);
    }
    poly(g, [[x, y - h], [x + w * 0.035, y - h * 0.735], [x - w * 0.13, y - h * 0.74]], '#fff3cf');
};
/** 원점은 그림 아래 끝의 가운데. */
const still = {
    pyramids: (g) => {
        pyramid(g, 78, -72, 150, 104);
        pyramid(g, -52, -34, 208, 150);
        pyramid(g, 92, -8, 104, 70);
    },
    eiffel: (g) => {
        const dark = '#8a5f56';
        const mid = '#a97668';
        g.fillStyle = 'rgba(110,60,70,.16)';
        g.beginPath();
        g.ellipse(12, 0, 92, 14, 0, 0, Math.PI * 2);
        g.fill();
        // 네 다리가 휘어 오르며 하나로 모인다
        for (const s of [-1, 1]) {
            g.fillStyle = mid;
            g.beginPath();
            g.moveTo(s * 80, 0);
            g.quadraticCurveTo(s * 34, -92, s * 9, -292);
            g.lineTo(0, -292);
            g.quadraticCurveTo(s * 8, -120, s * 44, 0);
            g.fill();
        }
        g.strokeStyle = dark;
        g.lineWidth = 6;
        g.beginPath();
        g.arc(0, -8, 45, Math.PI * 1.06, Math.PI * 1.94);
        g.stroke();
        const half = (up) => 80 * (1 - up / 300) ** 2.1 + 5;
        for (let up = 84; up < 280; up += 20) {
            const [a, b] = [half(up), half(up + 20)];
            strokes(g, dark, 2, [[-a, -up], [b, -up - 20]], [[a, -up], [-b, -up - 20]]);
        }
        for (const s of [-1, 1])
            for (let up = 8; up < 60; up += 17)
                strokes(g, dark, 1.8, [[s * (half(up) + 1), -up], [s * (half(up + 17) - 24), -up - 17]], [[s * (half(up) - 28), -up], [s * half(up + 17), -up - 17]]);
        box(g, -50, -74, 100, 12, dark);
        box(g, -53, -78, 106, 5, '#d8a993');
        box(g, -28, -142, 56, 9, dark);
        box(g, -30, -145, 60, 4, '#d8a993');
        box(g, -11, -296, 22, 8, dark);
        strokes(g, dark, 3, [[0, -296], [0, -326]]);
        disc(g, 0, -300, 7, '#ffe9a6');
    },
    arch: (g) => {
        g.fillStyle = 'rgba(110,60,70,.16)';
        g.fillRect(-74, -8, 164, 16);
        box(g, -78, -112, 156, 112, '#f3e2cf');
        box(g, 60, -112, 18, 112, '#d3b7a2');
        box(g, -84, -124, 168, 16, '#fbeee0');
        box(g, -84, -110, 168, 4, '#cfae98');
        box(g, -78, -74, 156, 4, '#cfae98');
        g.fillStyle = '#b98f86';
        g.beginPath();
        g.moveTo(-25, 0);
        g.lineTo(-25, -50);
        g.arc(0, -50, 25, Math.PI, 0);
        g.lineTo(25, 0);
        g.fill();
        for (const s of [-1, 1])
            box(g, s * 51 - 12, -58, 24, 36, '#e0c7b2');
        for (let i = -3; i <= 3; i++)
            box(g, i * 21 - 6, -100, 12, 14, '#dfc4ae');
    },
    /** 성벽 위의 망루: 두 겹 기와지붕 */
    gate: (g) => {
        const roof = (y, half, h) => {
            poly(g, [[-half - 14, y - 6], [-half, y], [half, y], [half + 14, y - 6], [half * 0.72, y - h], [-half * 0.72, y - h]], '#5d7468');
            strokes(g, '#7f978a', 2, ...Array.from({ length: 9 }, (_, i) => [[(i - 4) * half * 0.22, y - 3], [(i - 4) * half * 0.165, y - h + 2]]));
            strokes(g, '#e9c46a', 4, [[-half * 0.72, y - h], [half * 0.72, y - h]]);
        };
        g.fillStyle = 'rgba(50,70,50,.18)';
        g.fillRect(-104, -6, 220, 16);
        box(g, -108, -70, 216, 70, '#c9bda3');
        for (let i = 0; i < 4; i++)
            strokes(g, '#aa9c80', 1.4, [[-106, -58 + i * 16], [106, -58 + i * 16]]);
        for (let i = 0; i < 10; i++)
            box(g, -108 + i * 22.4, -82, 14, 13, '#d9ceb6');
        g.fillStyle = '#6d6152';
        g.beginPath();
        g.moveTo(-23, 0);
        g.lineTo(-23, -28);
        g.arc(0, -28, 23, Math.PI, 0);
        g.lineTo(23, 0);
        g.fill();
        box(g, -62, -110, 124, 30, '#c8584c');
        for (let i = 0; i < 5; i++)
            box(g, -52 + i * 23, -106, 12, 24, '#f3dfb4');
        roof(-106, 74, 22);
        box(g, -40, -142, 80, 16, '#c8584c');
        roof(-138, 50, 24);
        for (const s of [-1, 1]) {
            disc(g, s * 80, -92, 8, '#e8574a');
            box(g, s * 80 - 4, -102, 8, 3, '#e9c46a');
            box(g, s * 80 - 4, -85, 8, 3, '#e9c46a');
        }
    },
    /** 바닷가의 오페라하우스: 조개껍데기 지붕이 겹겹이 */
    opera: (g) => {
        g.fillStyle = 'rgba(120,70,50,.18)';
        g.fillRect(-112, -8, 240, 18);
        box(g, -118, -26, 236, 26, '#d9a98a');
        for (let i = 0; i < 3; i++)
            box(g, -118, -20 + i * 7, 236, 2, '#c08e70');
        /** 뒤로 젖혀진 지붕 하나. 앞면은 그늘진 유리, 등은 흰 타일 */
        const shell = (x, w, h, dir) => {
            const tip = [x + dir * w, -26 - h];
            g.lineWidth = 2.2;
            g.lineJoin = 'round';
            g.strokeStyle = '#8fa3bd';
            g.fillStyle = '#6f87a8';
            g.beginPath();
            g.moveTo(...tip);
            g.quadraticCurveTo(x + dir * w * 1.12, -26 - h * 0.4, x + dir * w * 0.86, -26);
            g.lineTo(x + dir * w * 0.4, -26);
            g.fill();
            g.stroke();
            g.fillStyle = '#ffffff';
            g.beginPath();
            g.moveTo(x, -26);
            g.quadraticCurveTo(x + dir * w * 0.12, -26 - h * 0.82, ...tip);
            g.quadraticCurveTo(x + dir * w * 0.72, -26 - h * 0.5, x + dir * w * 0.62, -26);
            g.closePath();
            g.fill();
            g.stroke();
            strokes(g, '#d3deea', 1.6, [[x + dir * w * 0.28, -29], [x + dir * w * 0.62, -26 - h * 0.7]]);
        };
        for (const [x, w, h] of [[-36, 66, 118], [-72, 54, 84], [-106, 46, 54]])
            shell(x, w, h, 1);
        for (const [x, w, h] of [[112, 48, 74], [116, 30, 40]])
            shell(x, w, h, -1);
    },
    /** 사막 한가운데의 거대한 붉은 바위 */
    redMesa: (g) => {
        g.fillStyle = 'rgba(120,50,30,.2)';
        g.beginPath();
        g.ellipse(14, 0, 168, 16, 0, 0, Math.PI * 2);
        g.fill();
        poly(g, [[-160, 0], [-146, -40], [-112, -74], [-60, -88], [10, -94], [78, -84], [126, -58], [152, -22], [160, 0]], '#c9603c');
        poly(g, [[-146, -40], [-112, -74], [-60, -88], [10, -94], [78, -84], [126, -58], [96, -64], [20, -74], [-56, -68], [-108, -52]], '#e88a5e');
        for (let i = 0; i < 11; i++)
            strokes(g, 'rgba(140,56,34,.45)', 2.4, [[-126 + i * 25, -58 - Math.sin((i / 10) * Math.PI) * 14], [-134 + i * 26.5, -8]]);
    },
    /** 층층이 좁아지는 고층 빌딩 */
    skyscraper: (g) => {
        g.fillStyle = 'rgba(50,56,96,.2)';
        g.fillRect(-58, -10, 146, 20);
        const block = (half, low, high) => {
            box(g, -half, -high, half * 2, high - low, '#7f88b4');
            box(g, half * 0.42, -high, half * 0.58, high - low, '#6670a0');
            box(g, -half - 3, -high - 4, half * 2 + 6, 5, '#a9b2d6');
            const n = Math.round((half * 2 - 6) / 13);
            const gap = (half * 2) / n;
            for (let y = low + 8; y < high - 12; y += 17)
                for (let i = 0; i < n; i++)
                    box(g, -half + gap * (i + 0.5) - 3, -y - 10, 6, 9, (i * 7 + y * 3) % 5 < 3 ? '#ffe39a' : '#4f5988');
        };
        block(68, 0, 84);
        block(50, 84, 172);
        block(33, 172, 240);
        block(17, 240, 272);
        poly(g, [[-15, -274], [15, -274], [5, -302], [-5, -302]], '#a9b2d6');
        strokes(g, '#e7ebfa', 3, [[0, -300], [0, -328]]);
        disc(g, 0, -328, 4, '#ff6d7e');
    },
    /** 강을 가로지르는 돌기둥 현수교 */
    bridge: (g) => {
        box(g, -220, -34, 440, 8, 'rgba(50,56,96,.2)');
        const TOWER = 92;
        const cable = (x) => (Math.abs(x) < TOWER ? 52 + 88 * (x / TOWER) ** 2 : 140 - (Math.abs(x) - TOWER) * 0.72);
        const at = (from, to) => Array.from({ length: 13 }, (_, i) => [from + ((to - from) * i) / 12, -cable(from + ((to - from) * i) / 12)]);
        for (let x = -204; x <= 204; x += 17)
            if (cable(x) > 58)
                strokes(g, 'rgba(231,235,250,.75)', 1.3, [[x, -cable(x)], [x, -52]]);
        for (const s of [-1, 1]) {
            const x = s * TOWER;
            box(g, x - 21, -146, 42, 146, '#b98f7c');
            box(g, x + 9, -146, 12, 146, '#9f7767');
            box(g, x - 25, -152, 50, 9, '#d5b09c');
            for (const w of [-1, 1]) {
                g.fillStyle = '#6f7aa6';
                g.beginPath();
                g.moveTo(x + w * 9 - 6, -62);
                g.lineTo(x + w * 9 - 6, -112);
                g.quadraticCurveTo(x + w * 9 - 5, -124, x + w * 9, -130);
                g.quadraticCurveTo(x + w * 9 + 5, -124, x + w * 9 + 6, -112);
                g.lineTo(x + w * 9 + 6, -62);
                g.fill();
            }
        }
        strokes(g, '#e7ebfa', 3, at(-TOWER, TOWER), at(-220, -TOWER), at(TOWER, 220));
        box(g, -220, -56, 440, 14, '#8a6d72');
        box(g, -220, -58, 440, 4, '#e0c3b4');
        for (let x = -210; x < 215; x += 28)
            box(g, x, -50, 14, 2, '#ffe39a');
    },
    /** 산 위에 솟은 전망 탑 */
    hillTower: (g) => {
        g.fillStyle = 'rgba(60,90,70,.2)';
        g.beginPath();
        g.ellipse(10, -2, 116, 15, 0, 0, Math.PI * 2);
        g.fill();
        poly(g, [[-112, 0], [-84, -36], [-48, -62], [-10, -78], [22, -76], [60, -54], [92, -28], [112, 0]], '#6fa078');
        poly(g, [[-112, 0], [-84, -36], [-48, -62], [-10, -78], [22, -76], [-6, -44], [-30, 0]], '#8bb98c');
        for (let i = 0; i < 9; i++)
            disc(g, -82 + i * 20.5, -12 - ((i * 37) % 28), 9, i % 3 ? '#7fb082' : '#e2a064');
        box(g, -26, -92, 52, 18, '#e7ecf4');
        box(g, -30, -96, 60, 6, '#c3ccdc');
        box(g, -9, -218, 18, 126, '#f4f7fb');
        box(g, 3, -218, 6, 126, '#c9d2e0');
        poly(g, [[-13, -216], [13, -216], [30, -234], [-30, -234]], '#c3ccdc');
        box(g, -32, -252, 64, 18, '#5b6c96');
        for (let i = 0; i < 6; i++)
            box(g, -29 + i * 10, -249, 7, 12, '#ffe39a');
        box(g, -34, -258, 68, 7, '#f4f7fb');
        box(g, -21, -270, 42, 12, '#dbe2ee');
        strokes(g, '#e8746a', 5, [[0, -270], [0, -298]]);
        strokes(g, '#ffffff', 3, [[0, -298], [0, -326]]);
        disc(g, 0, -326, 3.6, '#ff6d7e');
    },
    /** 돌단 위의 큰 한옥: 처마가 들린 두 겹 기와지붕 */
    palace: (g) => {
        const roof = (y, half, h) => {
            g.fillStyle = '#4c5a74';
            g.beginPath();
            g.moveTo(-half - 20, y - 13);
            g.quadraticCurveTo(-half * 0.6, y + 2, 0, y + 1);
            g.quadraticCurveTo(half * 0.6, y + 2, half + 20, y - 13);
            g.quadraticCurveTo(half * 0.86, y - h * 0.6, half * 0.7, y - h);
            g.lineTo(-half * 0.7, y - h);
            g.quadraticCurveTo(-half * 0.86, y - h * 0.6, -half - 20, y - 13);
            g.fill();
            strokes(g, '#6f7f9d', 2, ...Array.from({ length: 13 }, (_, i) => [[(i - 6) * half * 0.155, y - 3], [(i - 6) * half * 0.112, y - h + 3]]));
            strokes(g, '#e6ebf4', 4, [[-half * 0.7, y - h], [half * 0.7, y - h]]);
            strokes(g, '#5fae93', 4, [[-half * 0.9, y + 3], [half * 0.9, y + 3]]);
        };
        g.fillStyle = 'rgba(60,80,70,.2)';
        g.fillRect(-122, -8, 262, 18);
        box(g, -128, -22, 256, 22, '#d5d3c8');
        box(g, -128, -13, 256, 2, '#b3b1a4');
        box(g, -30, -22, 60, 26, '#e9e7dc');
        for (let i = 0; i < 3; i++)
            box(g, -30, -15 + i * 7, 60, 2, '#b3b1a4');
        box(g, -106, -64, 212, 42, '#f0e2c4');
        for (let i = 0; i < 7; i++) {
            box(g, -108 + i * 34.6, -64, 8, 42, '#b8483e');
            if (i < 6)
                box(g, -96 + i * 34.6, -56, 18, 28, '#5f9a86');
        }
        roof(-62, 112, 32);
        box(g, -64, -116, 128, 24, '#b8483e');
        for (let i = 0; i < 6; i++)
            box(g, -56 + i * 20, -112, 12, 16, '#f0e2c4');
        roof(-112, 74, 32);
    },
};
/** 성벽을 잇는 점, 흉벽, 망루 사이의 거리(px) */
const WALL = { step: 20, tooth: 14, tower: 640 };
/** 산등성이를 따라 맵 끝까지 이어지는 성벽. 위에서 비스듬히 본 모습 */
const wall = (g, { at: from }, { y, low, top, wallX }) => {
    const a = Math.max(from, Math.floor(low / WALL.step) * WALL.step - WALL.step);
    const b = Math.min(cfg.biomeLength, top + WALL.step * 2);
    if (a >= b)
        return;
    const w = cfg.wallHalf;
    const edge = (side, shift = 0) => {
        const out = [];
        for (let d = a; d <= b; d += WALL.step)
            out.push([wallX(d) + side, y(d) + shift]);
        return out;
    };
    const band = (l, r, fill) => {
        g.fillStyle = fill;
        trace(g, [...l, ...r.reverse()]);
        g.fill();
    };
    band(edge(-w + 4, 10), edge(w + 16, 10), 'rgba(50,80,50,.2)');
    band(edge(-w), edge(w + 7), '#9c8f76');
    band(edge(-w), edge(w), '#e2d7bd');
    for (let d = Math.ceil(a / 40) * 40; d < b; d += 40)
        strokes(g, 'rgba(150,134,104,.5)', 1.4, [[wallX(d) - w + 6, y(d)], [wallX(d) + w - 6, y(d)]]);
    for (let d = Math.ceil(a / WALL.tooth) * WALL.tooth; d < b; d += WALL.tooth) {
        if ((d / WALL.tooth) % 2 === 0)
            continue;
        for (const s of [-1, 1])
            box(g, wallX(d) + s * w - 4, y(d) - 8, 8, 11, '#b9ab8d');
    }
    for (let d = from + WALL.tower; d < cfg.biomeLength - cfg.blend; d += WALL.tower) {
        if (d < a - 100 || d > b + 100)
            continue;
        const [x, at] = [wallX(d), y(d)];
        box(g, x - 34, at - 34, 80, 62, 'rgba(50,80,50,.2)');
        box(g, x - 38, at - 44, 76, 66, '#c3b698');
        box(g, x - 38, at + 4, 76, 18, '#9c8f76');
        for (let i = 0; i < 3; i++)
            box(g, x - 25 + i * 21, at + 8, 9, 10, '#6d6152');
        for (let i = 0; i < 5; i++)
            box(g, x - 38 + i * 16.5, at - 52, 10, 10, '#d9ceb6');
        poly(g, [[x - 31, at - 6], [x + 31, at - 6], [x + 22, at - 34], [x - 22, at - 34]], '#5d7468');
        strokes(g, '#e9c46a', 3, [[x - 22, at - 34], [x + 22, at - 34]]);
    }
};
export const drawLandmark = (g, def, sight) => {
    if (def.kind === 'wall')
        return wall(g, def, sight);
    g.save();
    g.translate(def.x, sight.y(def.at));
    still[def.kind](g);
    g.restore();
};
