import { seeded } from '../../core/math.js';
import { dye, disc, oval, poly, sprite, TAU } from './sprites.js';
const star = (g, r, n, inner, fill, turn = 0) => poly(g, Array.from({ length: n * 2 }, (_, i) => {
    const a = turn + (i / (n * 2)) * TAU;
    const q = i % 2 ? r * inner : r;
    return [Math.cos(a) * q, Math.sin(a) * q];
}), fill);
const canopy = (g, seed, r, tones) => tones.forEach((tone, k) => {
    const s = 1 - k * 0.25;
    for (let i = 0; i < 6; i++) {
        const a = (i / 6) * TAU + seeded(seed, i);
        disc(g, Math.cos(a) * r * 0.5 * s - k * 2.4, Math.sin(a) * r * 0.5 * s - k * 2.8, r * (0.42 + seeded(seed, i + 9) * 0.14) * s, tone);
    }
});
const conifer = (g, seed, tones, points = 9, inner = 0.68) => tones.forEach((t, i) => {
    g.save();
    g.translate(-i * 1.5, -i * 2.2);
    star(g, 17 - i * 4.2, points, inner, t, seed + i * 0.4);
    g.restore();
});
const blossoms = ['#fff3f0', '#ffd84d', '#ff9fb8', '#d3a8ff'];
const planetTones = [['#f2a98c', '#f7c4ac'], ['#8fc9d8', '#b5e0ea'], ['#e6c878', '#f3dfa2']];
const planet = (g, s, r) => {
    const [dark, light] = planetTones[s % planetTones.length];
    disc(g, 0, 0, r, dark);
    disc(g, -r * 0.18, -r * 0.2, r * 0.76, light);
    disc(g, r * 0.3, r * 0.3, r * 0.16, dark);
    disc(g, -r * 0.4, r * 0.1, r * 0.1, dark);
};
/** 풍경 물체 그리기 목록. 새 물체는 여기에 추가한다. */
const props = {
    tree: (g, s) => canopy(g, s, 18, s % 5 === 0 ? ['#c98a56', '#e0a868', '#efc48b'] : ['#6fa765', '#8bc07a', '#a9d592']),
    blossom: (g, s) => canopy(g, s, 16, s % 3 === 0 ? ['#e8c8d8', '#f4dfe9', '#ffffff'] : ['#e79ab4', '#f5b9cc', '#ffd9e4']),
    bush: (g, s) => canopy(g, s, 10, ['#79b070', '#97c985', '#b6dc9d']),
    flower: (g, s) => {
        for (let i = 0; i < 7; i++) {
            const x = (seeded(s, i) - 0.5) * 32;
            const y = (seeded(s, i + 20) - 0.5) * 26;
            disc(g, x, y, 2.6, blossoms[s % blossoms.length]);
            disc(g, x, y, 1, '#e8a35f');
        }
    },
    pine: (g, s) => conifer(g, s, ['#5c9474', '#74aa83', '#8dbf95', '#a9d3a8']),
    snowPine: (g, s) => conifer(g, s, ['#93aacb', '#b9cce4', '#dfe9f5', '#ffffff'], 7, 0.86),
    rock: (g) => {
        poly(g, [[-13, 7], [-11, -4], [-2, -11], [9, -7], [13, 5], [4, 11]], '#9aa5af');
        poly(g, [[-11, -4], [-2, -11], [9, -7], [2, -1]], '#c9d0d6');
        poly(g, [[-13, 7], [-11, -4], [2, -1], [4, 11]], '#b2bbc3');
    },
    peak: (g) => {
        poly(g, [[0, -46], [46, 34], [6, 40]], '#a3b1d2');
        poly(g, [[0, -46], [6, 40], [-46, 32]], '#c6d0e8');
        poly(g, [[0, -46], [20, -11], [9, -4], [3, -12]], '#e8dbe8');
        poly(g, [[0, -46], [3, -12], [-7, 0], [-13, -11], [-24, -5]], '#ffffff');
    },
    island: (g, s) => {
        disc(g, 0, 0, 38, 'rgba(220,246,242,.6)');
        disc(g, 0, 0, 30, '#f5e8c3');
        disc(g, -2, -2, 21, '#a4d190');
        for (let i = 0; i < 3; i++) {
            g.save();
            g.translate((seeded(s, i) - 0.5) * 22, (seeded(s, i + 4) - 0.5) * 22);
            star(g, 12, 7, 0.32, '#6fae78', i);
            star(g, 8, 7, 0.32, '#93c98a', i + 0.3);
            g.restore();
        }
    },
    /** 본부석 천막: 위에서 본 줄무늬 지붕 */
    tent: (g, s) => {
        const color = ['#f29aa5', '#93bfe6', '#a5d3a0'][s % 3];
        g.fillStyle = '#ffffff';
        g.fillRect(-26, -18, 52, 36);
        g.fillStyle = color;
        for (let i = 0; i < 4; i++)
            g.fillRect(-26 + i * 13, -18, 6.5, 36);
        g.fillStyle = 'rgba(255,255,255,.55)';
        g.fillRect(-26, -2, 52, 4);
    },
    cone: (g) => {
        oval(g, 0, 5, 9, 4, '#e88a4a');
        poly(g, [[0, -14], [6, 5], [-6, 5]], '#f5a263');
        poly(g, [[-2.6, -6], [2.6, -6], [4, -1], [-4, -1]], '#ffffff');
    },
    ball: (g) => {
        disc(g, 0, 0, 7, '#ffffff');
        disc(g, 0, 0, 2.4, '#8d99a8');
        for (let i = 0; i < 5; i++)
            disc(g, Math.cos((i / 5) * TAU) * 5.6, Math.sin((i / 5) * TAU) * 5.6, 1.5, '#8d99a8');
    },
    planet: (g, s) => planet(g, s, 22),
    ringPlanet: (g, s) => {
        planet(g, s + 1, 18);
        g.strokeStyle = '#efe4c8';
        g.lineWidth = 4;
        g.beginPath();
        g.ellipse(0, 0, 32, 9, -0.35, 0, Math.PI);
        g.stroke();
    },
    palm: (g, s) => {
        oval(g, 7, 6, 15, 9, 'rgba(120,70,30,.18)');
        for (const [r, tone] of [[21, '#5f9a52'], [15, '#83bb63']]) {
            for (let i = 0; i < 8; i++) {
                const a = (i / 8) * TAU + seeded(s, i) * 0.4;
                const [c, n] = [Math.cos(a), Math.sin(a)];
                poly(g, [[0, 0], [c * r * 0.6 - n * 4.4, n * r * 0.6 + c * 4.4], [c * r, n * r], [c * r * 0.6 + n * 4.4, n * r * 0.6 - c * 4.4]], tone);
            }
        }
        for (const [x, y] of [[-2, 1], [2, 2], [0, -2]])
            disc(g, x, y, 2.4, '#a9703a');
    },
    dune: (g, s) => {
        const w = 26 + (s % 4) * 4;
        oval(g, 0, 0, w, 11, '#e09c50');
        oval(g, -3, -3, w * 0.86, 8, '#f9cf8c');
    },
    pot: (g, s) => {
        oval(g, 3, 9, 10, 4, 'rgba(120,70,30,.2)');
        oval(g, 0, 2, 9, 9.5, '#c4703e');
        g.fillStyle = s % 2 ? '#4f9fb0' : '#f6dfa6';
        g.fillRect(-8.6, 0, 17.2, 3.4);
        g.fillStyle = '#a95a2e';
        g.fillRect(-4.6, -11, 9.2, 5);
    },
    smallPyramid: (g) => {
        poly(g, [[0, -26], [5, 16], [-32, 12]], '#fbdc9a');
        poly(g, [[0, -26], [32, 12], [5, 16]], '#cf9349');
    },
    autumn: (g, s) => canopy(g, s, 16, s % 2 ? ['#d98a4c', '#eba862', '#f6c784'] : ['#c9705a', '#e08f70', '#f1b08e']),
    parasol: (g, s) => {
        const color = ['#e8746a', '#5f9fd0', '#6fb08a'][s % 3];
        oval(g, 4, 5, 18, 16, 'rgba(110,60,70,.16)');
        for (let i = 0; i < 8; i++) {
            const [a, b] = [(i / 8) * TAU, ((i + 1) / 8) * TAU];
            poly(g, [[0, 0], [Math.cos(a) * 17, Math.sin(a) * 17], [Math.cos((a + b) / 2) * 18.5, Math.sin((a + b) / 2) * 18.5], [Math.cos(b) * 17, Math.sin(b) * 17]], i % 2 ? '#fff6ea' : color);
        }
        disc(g, 0, 0, 2.4, '#ffd76a');
    },
    lamp: (g) => {
        disc(g, 0, -15, 13, 'rgba(255,236,160,.45)');
        g.fillStyle = '#59506a';
        g.fillRect(-1.6, -12, 3.2, 28);
        g.fillRect(-5, 14, 10, 3.6);
        disc(g, 0, -15, 5.4, '#fff0b0');
        poly(g, [[-5.5, -19], [5.5, -19], [0, -25]], '#59506a');
    },
    /** 망사르드 지붕을 얹은 집 */
    roof: (g, s) => {
        const w = 25 + (s % 3) * 3;
        g.fillStyle = 'rgba(110,60,70,.16)';
        g.fillRect(-w + 5, -4, w * 2, 32);
        g.fillStyle = ['#fbeadb', '#f6dcc9', '#fdf1e2'][s % 3];
        g.fillRect(-w, -6, w * 2, 30);
        poly(g, [[-w - 2, -6], [w + 2, -6], [w - 5, -25], [-w + 5, -25]], '#7f8bb0');
        poly(g, [[-w + 5, -25], [w - 5, -25], [w - 9, -30], [-w + 9, -30]], '#98a4c6');
        for (let i = -1; i <= 1; i++) {
            g.fillStyle = '#ffe7a8';
            g.fillRect(i * 15 - 3.5, -19, 7, 9);
            g.fillStyle = '#b98f86';
            g.fillRect(i * 15 - 4, 2, 8, 13);
        }
        g.fillStyle = '#c07a64';
        g.fillRect(w - 16, -37, 6, 9);
    },
    bamboo: (g, s) => {
        for (let i = 0; i < 4; i++) {
            const x = (i - 1.5) * 8 + (seeded(s, i) - 0.5) * 4;
            const h = 30 + seeded(s, i + 5) * 16;
            g.fillStyle = i % 2 ? '#7fb35c' : '#93c56c';
            g.fillRect(x - 2.2, 20 - h, 4.4, h);
            g.fillStyle = '#5f9448';
            for (let k = 9; k < h; k += 10)
                g.fillRect(x - 2.6, 20 - k, 5.2, 1.6);
            for (const d of [-1, 1])
                poly(g, [[x, 22 - h], [x + d * 11, 15 - h], [x + d * 13, 21 - h], [x + d * 5, 24 - h]], i % 2 ? '#a5d47c' : '#6fa553');
        }
    },
    lantern: (g) => {
        g.fillStyle = '#7a5a40';
        g.fillRect(-13, -20, 2.6, 40);
        g.fillRect(-13, -20, 16, 2.4);
        disc(g, 2, -6, 13, 'rgba(255,200,120,.35)');
        oval(g, 2, -6, 9, 8, '#e8574a');
        oval(g, 2, -6, 4, 8, '#f58a6e');
        g.fillStyle = '#f0c75e';
        g.fillRect(-2.5, -15.4, 9, 2.4);
        g.fillRect(-2.5, 1, 9, 2.4);
        g.fillRect(1.2, 3, 1.6, 7);
    },
    mountain: (g, s) => {
        const h = 34 + (s % 3) * 5;
        poly(g, [[-44, 26], [-25, -4], [-14, -h + 8], [0, -h], [12, -h + 12], [26, -2], [44, 26], [0, 32]], '#7fa587');
        poly(g, [[-44, 26], [-25, -4], [-14, -h + 8], [0, -h], [-3, -8], [-10, 30]], '#9bbf98');
        poly(g, [[-14, -h + 8], [0, -h], [12, -h + 12], [4, -h + 18], [-4, -h + 14]], '#c4dcb8');
    },
    /** 유칼립투스: 푸르스름한 잎이 성글게 뭉친다 */
    gum: (g, s) => canopy(g, s, 17, s % 4 === 0 ? ['#8a9f62', '#a8ba78', '#c5d398'] : ['#5f9a86', '#7fb59c', '#a4d0b6']),
    redRock: (g, s) => {
        oval(g, 4, 9, 22, 8, 'rgba(120,50,30,.18)');
        const h = 14 + (s % 3) * 5;
        poly(g, [[-21, 9], [-17, -h * 0.6], [-6, -h], [9, -h * 0.85], [19, -h * 0.2], [22, 9]], '#c9603c');
        poly(g, [[-17, -h * 0.6], [-6, -h], [9, -h * 0.85], [3, -h * 0.4], [-9, -h * 0.3]], '#ee9a70');
    },
    tuft: (g, s) => {
        for (let i = 0; i < 7; i++) {
            const a = -Math.PI / 2 + (i - 3) * 0.32;
            poly(g, [[-2.4 + (i - 3), 6], [Math.cos(a) * 15, 6 + Math.sin(a) * (13 + seeded(s, i) * 6)], [2.4 + (i - 3), 6]], i % 2 ? '#d9b95e' : '#b9a24c');
        }
    },
    surfboard: (g, s) => {
        g.rotate(((s % 5) - 2) * 0.24);
        oval(g, 4, 4, 8, 25, 'rgba(120,70,50,.18)');
        oval(g, 0, 0, 8, 25, '#ffffff');
        oval(g, 0, 0, 6, 22, ['#ff8a70', '#5fb8d8', '#ffd05a'][s % 3]);
        g.fillStyle = '#ffffff';
        g.fillRect(-1, -21, 2, 42);
    },
    /** 불 켜진 빌딩 */
    tower: (g, s) => {
        const w = 15 + (s % 4) * 2.5;
        const top = 26 + ((s * 7) % 5) * 5;
        const [front, side] = [['#8089b6', '#666fa0'], ['#9a86b0', '#7d6a98'], ['#7d9ab8', '#617f9f']][s % 3];
        g.fillStyle = 'rgba(50,56,96,.2)';
        g.fillRect(-w + 6, 14, w * 2 + 4, 16);
        g.fillStyle = front;
        g.fillRect(-w, -top, w * 2, top + 26);
        g.fillStyle = side;
        g.fillRect(w * 0.5, -top, w * 0.5, top + 26);
        g.fillStyle = '#c3cae6';
        g.fillRect(-w - 1.5, -top - 3, w * 2 + 3, 4);
        for (let y = -top + 6; y < 20; y += 10) {
            for (let i = 0; i < 3; i++) {
                g.fillStyle = seeded(s * 31 + i, y + 90) < 0.6 ? '#ffe39a' : '#525b8a';
                g.fillRect(-w + 3.5 + (i * (w * 2 - 6)) / 3, y, 5, 5.4);
            }
        }
    },
    /** 옥상의 나무 물탱크 */
    waterTank: (g) => {
        g.strokeStyle = '#5b5470';
        g.lineWidth = 2.4;
        g.beginPath();
        for (const [a, b] of [[-9, -11], [0, 0], [9, 11]])
            (g.moveTo(a, 4), g.lineTo(b, 20));
        g.moveTo(-10, 13);
        g.lineTo(10, 13);
        g.stroke();
        g.fillStyle = '#b07f62';
        g.fillRect(-12, -12, 24, 18);
        g.fillStyle = '#8f6350';
        for (let i = 0; i < 4; i++)
            g.fillRect(-7 + i * 5, -12, 1.4, 18);
        poly(g, [[-15, -11], [15, -11], [0, -24]], '#6b7196');
    },
    hydrant: (g) => {
        oval(g, 3, 11, 9, 3.4, 'rgba(50,56,96,.2)');
        g.fillStyle = '#e8574a';
        g.fillRect(-4.6, -6, 9.2, 17);
        g.fillRect(-8.4, -2, 16.8, 5);
        g.fillRect(-6.4, 8.6, 12.8, 3.4);
        disc(g, 0, -6.4, 5.2, '#f27c6e');
        disc(g, 0, 0.6, 2.2, '#ffd0c6');
    },
    /** 작은 기와집 */
    hanok: (g, s) => {
        const w = 25 + (s % 3) * 3;
        g.fillStyle = 'rgba(60,80,70,.18)';
        g.fillRect(-w + 4, 2, w * 2, 22);
        g.fillStyle = '#f7eedb';
        g.fillRect(-w + 3, -4, w * 2 - 6, 23);
        g.fillStyle = '#a86a48';
        for (let i = 0; i < 4; i++)
            g.fillRect(-w + 3 + (i * (w * 2 - 9)) / 3, -4, 3, 23);
        g.fillRect(-w + 3, 17, w * 2 - 6, 3);
        g.fillStyle = s % 2 ? '#4c5a74' : '#5b6a84';
        g.beginPath();
        g.moveTo(-w - 7, -8);
        g.quadraticCurveTo(0, 6, w + 7, -8);
        g.quadraticCurveTo(w * 0.8, -15, w * 0.66, -26);
        g.lineTo(-w * 0.66, -26);
        g.quadraticCurveTo(-w * 0.8, -15, -w - 7, -8);
        g.fill();
        g.strokeStyle = '#8795b0';
        g.lineWidth = 1.6;
        g.beginPath();
        for (let i = -3; i <= 3; i++)
            (g.moveTo(i * w * 0.27, -4), g.lineTo(i * w * 0.19, -24));
        g.stroke();
        g.fillStyle = '#e6ebf4';
        g.fillRect(-w * 0.68, -28, w * 1.36, 3);
    },
    /** 장독대 */
    jars: (g, s) => {
        for (const [x, y, r] of [[-12, -3, 9], [9, -5, 10.5], [-1, 8, 8 + (s % 2)]]) {
            oval(g, x + 2, y + r * 0.8, r, r * 0.4, 'rgba(60,80,70,.2)');
            oval(g, x, y, r, r * 0.95, '#8a5a44');
            oval(g, x - r * 0.35, y - r * 0.1, r * 0.2, r * 0.45, '#b98468');
            oval(g, x, y - r * 0.72, r * 0.72, r * 0.3, '#6b4334');
            disc(g, x, y - r * 0.9, r * 0.17, '#a87458');
        }
    },
    star: (g, s) => star(g, 5 + (s % 4), 4, 0.36, '#fff6cf', Math.PI / 4),
};
/** 종류마다 그려 두는 가짓수 */
const VARIANTS = 10;
export const propSprite = (kind, seed, tint) => {
    const v = seed % VARIANTS;
    return sprite(`${kind}${v}${tint?.color ?? ''}`, 100, (g) => {
        props[kind](g, v);
        if (tint)
            dye(g, tint.color, tint.amount);
    });
};
