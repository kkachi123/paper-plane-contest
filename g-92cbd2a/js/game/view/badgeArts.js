import { look } from '../../config/look.js';
import { disc, inked, poly, starPoints, TAU } from '../stage/sprites.js';
/** 아이콘 그림. 단위는 칸의 절반 = 1, 원점은 칸 한가운데. 새 아이콘은 항목만 추가한다. */
const LINE = 0.09;
const WHITE = '#ffffff';
const RED = '#ff4d63';
const GOLD = '#ffd84d';
const PAPER = '#f4f8ff';
const NAVY = look.ink;
const shape = (...pts) => (k) => pts.forEach(([x, y], i) => (i ? k.lineTo(x, y) : k.moveTo(x, y)));
const closed = (...pts) => (k) => (shape(...pts)(k), k.closePath());
const circle = (x, y, r) => (k) => k.arc(x, y, r, 0, TAU);
const box = (x, y, w, h, r = 0.06) => (k) => k.roundRect(x, y, w, h, r);
const ink = (g, ...pieces) => inked(g, pieces, LINE);
const at = (g, x, y, turn, scale, draw) => {
    g.save();
    g.translate(x, y);
    g.rotate(turn);
    g.scale(scale, scale);
    draw();
    g.restore();
};
const stroke = (g, color, w, path) => {
    g.strokeStyle = color;
    g.lineWidth = w;
    g.lineCap = g.lineJoin = 'round';
    g.beginPath();
    path(g);
    g.stroke();
};
/** 위로 날아가는 탄 */
const bullet = (g, x, y, turn = 0, scale = 1) => at(g, x, y, turn, scale, () => ink(g, [(k) => (k.moveTo(-0.15, 0.3), k.lineTo(-0.15, -0.08), k.quadraticCurveTo(-0.13, -0.36, 0, -0.44), k.quadraticCurveTo(0.13, -0.36, 0.15, -0.08), k.lineTo(0.15, 0.3), k.closePath()), WHITE]));
const plane = (g, x, y, scale) => at(g, x, y, 0, scale, () => {
    ink(g, [closed([0, -0.5], [0.4, 0.4], [0, 0.18], [-0.4, 0.4]), WHITE]);
    poly(g, [[0, -0.5], [0.4, 0.4], [0, 0.18]], '#c9d6ea');
});
const heart = (x, y, s) => (k) => {
    k.moveTo(x, y + s * 0.9);
    k.bezierCurveTo(x - s * 1.6, y - s * 0.2, x - s * 0.6, y - s * 1.3, x, y - s * 0.4);
    k.bezierCurveTo(x + s * 0.6, y - s * 1.3, x + s * 1.6, y - s * 0.2, x, y + s * 0.9);
};
const upArrow = (x, y, s) => [closed([x, y - s], [x + s * 0.85, y], [x + s * 0.36, y], [x + s * 0.36, y + s * 0.8], [x - s * 0.36, y + s * 0.8], [x - s * 0.36, y], [x - s * 0.85, y]), RED];
/** 여섯 갈래 눈 결정 */
const snow = (g, x, y, r, color) => {
    const arms = (k) => {
        for (let i = 0; i < 6; i++) {
            const a = (i * TAU) / 6;
            const to = (len, turn, from = 0) => [x + Math.sin(a) * from + Math.sin(a + turn) * len, y - Math.cos(a) * from - Math.cos(a + turn) * len];
            shape([x, y], to(r, 0))(k);
            shape(to(r * 0.34, 0.8, r * 0.52), to(0, 0, r * 0.52), to(r * 0.34, -0.8, r * 0.52))(k);
        }
    };
    stroke(g, NAVY, 0.28, arms);
    stroke(g, color, 0.12, arms);
};
const bolt = (x, y, s) => [closed([x + 0.16 * s, y - 0.72 * s], [x - 0.42 * s, y + 0.1 * s], [x - 0.04 * s, y + 0.1 * s], [x - 0.18 * s, y + 0.72 * s], [x + 0.44 * s, y - 0.16 * s], [x + 0.06 * s, y - 0.16 * s]), GOLD];
/** 부메랑의 두 날개 */
const wing = (color) => [(k) => (k.moveTo(-0.72, 0.4), k.quadraticCurveTo(-0.44, -0.62, 0, -0.62), k.quadraticCurveTo(0.44, -0.62, 0.72, 0.4), k.quadraticCurveTo(0.62, 0.58, 0.46, 0.42), k.quadraticCurveTo(0.24, -0.16, 0, -0.16), k.quadraticCurveTo(-0.24, -0.16, -0.46, 0.42), k.quadraticCurveTo(-0.62, 0.58, -0.72, 0.4)), color];
export const badgeArts = {
    /** 화력 강화: 활활 타는 불꽃 */
    flame: (g) => {
        ink(g, [(k) => {
                k.moveTo(0.04, -0.72);
                k.bezierCurveTo(0.14, -0.36, 0.62, -0.1, 0.52, 0.32);
                k.bezierCurveTo(0.44, 0.7, -0.44, 0.7, -0.52, 0.3);
                k.bezierCurveTo(-0.56, 0.02, -0.36, -0.08, -0.32, -0.32);
                k.bezierCurveTo(-0.16, -0.24, -0.12, -0.14, -0.1, -0.04);
                k.bezierCurveTo(0.08, -0.22, 0.1, -0.44, 0.04, -0.72);
            }, RED]);
        g.fillStyle = GOLD;
        g.beginPath();
        g.moveTo(0.04, -0.08);
        g.bezierCurveTo(0.12, 0.1, 0.32, 0.2, 0.26, 0.38);
        g.bezierCurveTo(0.2, 0.58, -0.22, 0.58, -0.27, 0.36);
        g.bezierCurveTo(-0.29, 0.18, 0.02, 0.14, 0.04, -0.08);
        g.fill();
    },
    /** 속사: 줄지어 나가는 탄과 바람 줄기 */
    rapid: (g) => {
        for (const x of [-0.5, 0.5])
            for (const y of [-0.3, 0.12])
                stroke(g, WHITE, 0.1, shape([x, y], [x, y + 0.26]));
        bullet(g, 0, 0.52, 0, 0.72);
        bullet(g, 0, 0.02, 0, 0.72);
        bullet(g, 0, -0.48, 0, 0.72);
    },
    /** 뭉치탄: 꼭꼭 뭉친 종이 */
    heavy: (g) => {
        for (const x of [-0.34, 0, 0.34])
            stroke(g, WHITE, 0.1, shape([x, 0.5], [x, 0.74]));
        ink(g, [closed([-0.12, -0.62], [0.34, -0.56], [0.6, -0.2], [0.52, 0.2], [0.18, 0.44], [-0.3, 0.4], [-0.58, 0.08], [-0.5, -0.36]), WHITE]);
        poly(g, [[0.6, -0.2], [0.52, 0.2], [0.18, 0.44], [0.12, 0.02]], '#c9d6ea');
        stroke(g, NAVY, 0.06, (k) => (shape([-0.5, -0.36], [-0.12, -0.2], [0.12, 0.02], [-0.3, 0.4])(k), shape([-0.12, -0.2], [0.34, -0.56])(k), shape([0.12, 0.02], [0.6, -0.2])(k)));
    },
    /** 관통탄: 과녁을 뚫고 지나가는 화살 */
    pierce: (g) => {
        ink(g, [circle(0, 0, 0.46), WHITE]);
        disc(g, 0, 0, 0.32, RED);
        disc(g, 0, 0, 0.16, WHITE);
        ink(g, [closed([0.7, -0.7], [0.62, -0.24], [0.46, -0.36], [-0.5, 0.62], [-0.62, 0.5], [0.36, -0.46], [0.24, -0.62]), GOLD]);
    },
    /** 분열탄: 하나가 셋으로 갈라짐 */
    split: (g) => {
        stroke(g, NAVY, 0.1, (k) => (shape([0, 0.12], [0, -0.3])(k), k.moveTo(0, 0.12), k.lineTo(-0.36, -0.16), k.moveTo(0, 0.12), k.lineTo(0.36, -0.16)));
        bullet(g, 0, 0.42, 0, 0.82);
        bullet(g, -0.48, -0.28, -0.8, 0.56);
        bullet(g, 0.48, -0.28, 0.8, 0.56);
        bullet(g, 0, -0.46, 0, 0.56);
    },
    /** 회전 구체: 비행기 둘레를 도는 구슬 */
    orbit: (g) => {
        stroke(g, WHITE, 0.08, circle(0, 0, 0.6));
        plane(g, 0, 0.02, 0.78);
        for (const a of [-0.6, 1.5, 3.6])
            ink(g, [circle(Math.cos(a) * 0.6, Math.sin(a) * 0.6, 0.15), '#7fdcff']);
    },
    /** 유도 미사일: 조준경을 쫓아가는 미사일 */
    missile: (g) => {
        stroke(g, WHITE, 0.09, (k) => (circle(0.36, -0.36, 0.24)(k), k.moveTo(0.36, -0.74), k.lineTo(0.36, -0.5), k.moveTo(0.74, -0.36), k.lineTo(0.5, -0.36)));
        at(g, -0.14, 0.14, Math.PI / 4, 1.1, () => {
            ink(g, [closed([-0.1, 0.42], [0, 0.72], [0.1, 0.42]), GOLD]);
            ink(g, [closed([-0.18, 0.14], [-0.36, 0.44], [0.36, 0.44], [0.18, 0.14]), RED], [(k) => (k.moveTo(-0.18, 0.42), k.lineTo(-0.18, -0.14), k.quadraticCurveTo(-0.14, -0.44, 0, -0.54), k.quadraticCurveTo(0.14, -0.44, 0.18, -0.14), k.lineTo(0.18, 0.42), k.closePath()), WHITE]);
            poly(g, [[-0.15, -0.24], [0, -0.52], [0.15, -0.24]], RED);
        });
    },
    /** 얼음탄: 눈 결정 */
    ice: (g) => snow(g, 0, 0, 0.62, WHITE),
    /** 번개 */
    lightning: (g) => ink(g, bolt(0, 0, 1)),
    /** 부메랑 */
    boomerang: (g) => at(g, 0, 0, 0.5, 1, () => ink(g, wing('#ffb45c'))),
    /** 회오리 */
    tornado: (g) => {
        for (const [i, w] of [0.62, 0.5, 0.37, 0.25, 0.14].entries())
            ink(g, [(k) => k.ellipse(i % 2 ? 0.08 : -0.06, -0.5 + i * 0.26, w, 0.15, 0, 0, TAU), i % 2 ? '#bff3ea' : WHITE]);
    },
    /** 집중 사격: 과녁 한가운데로 줄지어 꽂히는 탄 */
    focus: (g) => {
        stroke(g, NAVY, 0.2, circle(0, -0.2, 0.44));
        stroke(g, GOLD, 0.11, circle(0, -0.2, 0.44));
        for (const a of [0, 1, 2, 3])
            stroke(g, WHITE, 0.09, shape([Math.cos((a * TAU) / 4) * 0.36, -0.2 + Math.sin((a * TAU) / 4) * 0.36], [Math.cos((a * TAU) / 4) * 0.62, -0.2 + Math.sin((a * TAU) / 4) * 0.62]));
        bullet(g, 0, 0.58, 0, 0.66);
        bullet(g, 0, 0.18, 0, 0.66);
        disc(g, 0, -0.2, 0.13, RED);
    },
    /** 번개 창: 번개를 두른 창 */
    thunderSpear: (g) => {
        at(g, 0, 0, 0.7, 1, () => ink(g, [box(-0.07, -0.3, 0.14, 1.1), '#c98b4a'], [closed([0, -0.86], [0.24, -0.36], [0, -0.22], [-0.24, -0.36]), PAPER]));
        at(g, -0.26, -0.24, -0.1, 0.62, () => ink(g, bolt(0, 0, 1)));
        at(g, 0.4, 0.34, -0.1, 0.5, () => ink(g, bolt(0, 0, 1)));
    },
    /** 눈꽃탄: 갈라지는 눈 결정 */
    snowBurst: (g) => {
        snow(g, 0, 0, 0.46, '#9fe2ff');
        for (let i = 0; i < 6; i++)
            ink(g, [circle(Math.sin((i * TAU) / 6) * 0.68, -Math.cos((i * TAU) / 6) * 0.68, 0.11), WHITE]);
    },
    /** 미사일 편대: 줄지어 나는 구슬 */
    squadron: (g) => {
        for (const [x, y] of [[-0.42, 0.3], [0.42, 0.3], [0, -0.3]]) {
            stroke(g, '#7fdcff', 0.16, shape([x, y + 0.06], [x, y + 0.42]));
            ink(g, [circle(x, y, 0.23), '#7fdcff']);
            disc(g, x - 0.06, y - 0.07, 0.08, WHITE);
        }
    },
    /** 태풍 부메랑: 소용돌이 속의 부메랑 */
    typhoon: (g) => {
        stroke(g, '#bff3ea', 0.11, (k) => (k.arc(0, 0, 0.68, 0.2, 2.6), k.moveTo(-0.68, -0.06), k.arc(0, 0, 0.68, Math.PI + 0.1, Math.PI + 2.5)));
        at(g, 0, 0, 0.5, 0.74, () => ink(g, wing(GOLD)));
    },
    /** 반창고를 붙인 하트 */
    bandage: (g) => {
        ink(g, [heart(0, 0.02, 0.62), RED]);
        at(g, 0.02, 0.02, -0.6, 1, () => {
            ink(g, [box(-0.44, -0.14, 0.88, 0.28, 0.14), '#ffe0b8']);
            g.fillStyle = '#f0b98a';
            g.fillRect(-0.14, -0.12, 0.28, 0.24);
        });
    },
    /** 시작 스킬: 부채처럼 펼친 카드와 별 */
    cards: (g) => {
        for (const [turn, c] of [[-0.42, '#ffb3c0'], [0.42, '#bfe9ff']])
            at(g, 0, 0.5, turn, 1, () => ink(g, [box(-0.27, -0.98, 0.54, 0.8, 0.09), c]));
        ink(g, [box(-0.31, -0.6, 0.62, 0.94, 0.09), PAPER]);
        at(g, 0, -0.13, -Math.PI / 2, 1, () => ink(g, [closed(...starPoints(5, 0.24, 0.12)), GOLD]));
    },
    /** 튼튼함: 하트가 든 방패 */
    sturdy: (g) => {
        ink(g, [(k) => (k.moveTo(0, -0.74), k.quadraticCurveTo(0.34, -0.52, 0.62, -0.52), k.quadraticCurveTo(0.66, 0.34, 0, 0.78), k.quadraticCurveTo(-0.66, 0.34, -0.62, -0.52), k.quadraticCurveTo(-0.34, -0.52, 0, -0.74)), PAPER]);
        ink(g, [heart(0, 0, 0.36), RED]);
    },
    /** 질주: 바람을 가르며 앞으로 쏘아지는 비행기 */
    dash: (g) => {
        at(g, 0.16, -0.16, Math.PI / 4, 1, () => {
            for (const [x, from, to] of [[-0.34, 0.5, 0.86], [0, 0.4, 0.98], [0.34, 0.5, 0.86]]) {
                stroke(g, NAVY, 0.22, shape([x, from], [x, to]));
                stroke(g, WHITE, 0.1, shape([x, from], [x, to]));
            }
            plane(g, 0, -0.06, 1.24);
        });
    },
    /** 폭발탄: 심지에 불이 붙은 둥근 폭탄 */
    bomb: (g) => {
        stroke(g, NAVY, 0.2, (k) => (k.moveTo(0.22, -0.3), k.quadraticCurveTo(0.3, -0.62, 0.54, -0.56)));
        stroke(g, '#ffe0b8', 0.08, (k) => (k.moveTo(0.22, -0.3), k.quadraticCurveTo(0.3, -0.62, 0.54, -0.56)));
        ink(g, [circle(-0.1, 0.16, 0.52), '#4a5a8c']);
        at(g, 0.17, -0.26, 0.55, 1, () => ink(g, [box(-0.17, -0.1, 0.34, 0.2), '#8d9cc7']));
        disc(g, -0.28, -0.02, 0.11, WHITE);
        at(g, 0.56, -0.54, 0.2, 1, () => ink(g, [closed(...starPoints(6, 0.26, 0.13)), GOLD]));
    },
    /** 부활: 불길 속에서 날개를 펴고 솟는 하트 */
    revive: (g) => {
        for (const side of [-1, 1]) {
            g.save();
            g.scale(side, 1);
            ink(g, [closed([0.2, 0.3], [0.44, -0.02], [0.78, -0.44], [0.74, -0.06], [0.66, 0.12], [0.56, 0.3], [0.36, 0.44]), WHITE]);
            g.restore();
        }
        ink(g, [heart(0, 0.2, 0.46), RED]);
        ink(g, upArrow(0, -0.5, 0.26));
    },
    /** 만능: 별이 박힌 왕관 */
    allRound: (g) => {
        ink(g, [closed([-0.56, 0.44], [-0.68, -0.32], [-0.3, 0], [0, -0.56], [0.3, 0], [0.68, -0.32], [0.56, 0.44]), GOLD]);
        ink(g, [circle(-0.68, -0.38, 0.1), WHITE], [circle(0, -0.62, 0.1), WHITE], [circle(0.68, -0.38, 0.1), WHITE]);
        disc(g, 0, 0.18, 0.13, RED);
        for (const x of [-0.32, 0.32])
            disc(g, x, 0.24, 0.08, '#4fb8e8');
    },
    /** 빳빳한 종이: 날이 선 종이와 올라가는 화살표 */
    crispPaper: (g) => {
        ink(g, [closed([-0.52, -0.6], [0.2, -0.6], [0.44, -0.36], [0.44, 0.62], [-0.52, 0.62]), PAPER]);
        poly(g, [[0.2, -0.6], [0.44, -0.36], [0.2, -0.36]], '#bccde4');
        for (const y of [-0.24, 0, 0.24])
            stroke(g, '#a9bcd6', 0.06, shape([-0.36, y], [0.02, y]));
        ink(g, upArrow(0.32, 0.22, 0.42));
    },
    /** 쌩쌩 고무줄: 새총처럼 당긴 고무줄에 걸린 비행기 */
    rubberBand: (g) => {
        stroke(g, '#8a5a2b', 0.17, shape([-0.5, -0.5], [-0.5, 0.02], [0, 0.34], [0.5, 0.02], [0.5, -0.5]));
        stroke(g, '#8a5a2b', 0.19, shape([0, 0.34], [0, 0.7]));
        stroke(g, RED, 0.1, shape([-0.5, -0.42], [0, 0.12], [0.5, -0.42]));
        ink(g, [closed([0, -0.72], [0.28, 0.1], [0, -0.02], [-0.28, 0.1]), PAPER]);
    },
    /** 두꺼운 종이: 겹겹이 쌓은 종이와 하트 */
    thickPaper: (g) => {
        for (const [i, c] of ['#b9cbe6', '#d6e2f3', PAPER].entries()) {
            const y = 0.4 - i * 0.24;
            ink(g, [closed([0, y - 0.32], [0.66, y], [0, y + 0.32], [-0.66, y]), c]);
        }
        ink(g, [heart(0, -0.34, 0.32), RED]);
    },
    /** 클립 자석: 동전을 끌어당기는 말굽자석 */
    magnet: (g) => {
        at(g, 0, -0.14, 0, 1, () => {
            const arch = (k) => (k.moveTo(-0.54, 0.24), k.lineTo(-0.54, -0.06), k.arc(0, -0.06, 0.54, Math.PI, 0), k.lineTo(0.54, 0.24), k.lineTo(0.24, 0.24), k.lineTo(0.24, -0.06), k.arc(0, -0.06, 0.24, 0, Math.PI, true), k.lineTo(-0.24, 0.24), k.closePath());
            ink(g, [arch, RED]);
            g.fillStyle = WHITE;
            for (const x of [-0.54, 0.24])
                g.fillRect(x, 0.04, 0.3, 0.2);
        });
        ink(g, [circle(0, 0.46, 0.22), GOLD]);
        stroke(g, '#e0a100', 0.06, shape([0, 0.38], [0, 0.54]));
    },
    /** 로켓 돌진: 불을 뿜으며 솟는 로켓 */
    boost: (g) => {
        at(g, 0, 0, 0.5, 1, () => {
            ink(g, [closed([-0.22, 0.4], [0, 0.96], [0.22, 0.4]), '#ff9a2e']);
            poly(g, [[-0.1, 0.42], [0, 0.74], [0.1, 0.42]], GOLD);
            ink(g, [closed([-0.24, 0.02], [-0.54, 0.46], [0.54, 0.46], [0.24, 0.02]), '#3d8bff'], [(k) => (k.moveTo(-0.28, 0.44), k.lineTo(-0.28, -0.26), k.quadraticCurveTo(-0.2, -0.66, 0, -0.84), k.quadraticCurveTo(0.2, -0.66, 0.28, -0.26), k.lineTo(0.28, 0.44), k.closePath()), WHITE]);
            ink(g, [circle(0, -0.18, 0.13), '#7fdcff']);
        });
    },
    /** 종이 방패 */
    shield: (g) => {
        const crest = (s) => (k) => (k.moveTo(0, -0.74 * s), k.quadraticCurveTo(0.34 * s, -0.52 * s, 0.62 * s, -0.52 * s), k.quadraticCurveTo(0.66 * s, 0.34 * s, 0, 0.78 * s), k.quadraticCurveTo(-0.66 * s, 0.34 * s, -0.62 * s, -0.52 * s), k.quadraticCurveTo(-0.34 * s, -0.52 * s, 0, -0.74 * s));
        ink(g, [crest(1), '#4fb8e8']);
        g.fillStyle = PAPER;
        g.beginPath();
        crest(0.7)(g);
        g.fill();
        plane(g, 0, -0.02, 0.72);
    },
    /** 폭죽: 사방으로 터지는 불꽃 */
    firework: (g) => {
        const tints = ['#ff8fc7', GOLD, '#4fb8e8', '#7ed08a'];
        for (let i = 0; i < 8; i++) {
            const [c, s] = [Math.cos((i * TAU) / 8), Math.sin((i * TAU) / 8)];
            const path = shape([c * 0.26, s * 0.26], [c * 0.72, s * 0.72]);
            stroke(g, NAVY, 0.3, path);
        }
        for (let i = 0; i < 8; i++) {
            const [c, s] = [Math.cos((i * TAU) / 8), Math.sin((i * TAU) / 8)];
            stroke(g, tints[i % 4], 0.15, shape([c * 0.26, s * 0.26], [c * 0.72, s * 0.72]));
        }
        ink(g, [circle(0, 0, 0.18), WHITE]);
    },
    /** 분신 비행기: 양옆에 붙은 작은 비행기 둘 */
    twins: (g) => {
        plane(g, -0.5, 0.3, 0.66);
        plane(g, 0.5, 0.3, 0.66);
        plane(g, 0, -0.14, 1.1);
    },
    /** 느린 시계 */
    clock: (g) => {
        ink(g, [box(-0.13, -0.86, 0.26, 0.24), '#3fcf9f'], [circle(0, 0.06, 0.66), '#3fcf9f']);
        disc(g, 0, 0.06, 0.48, WHITE);
        stroke(g, NAVY, 0.12, shape([0, -0.26], [0, 0.08], [0.24, 0.22]));
    },
    /** 접기 교본: 종이비행기가 그려진 책 */
    book: (g) => {
        ink(g, [box(-0.56, -0.62, 1.12, 1.24, 0.1), '#2f6fd0']);
        g.fillStyle = WHITE;
        g.fillRect(-0.44, 0.38, 0.92, 0.14);
        g.fillStyle = '#1f4f9c';
        g.fillRect(-0.56, -0.6, 0.18, 1.2);
        plane(g, 0.08, -0.12, 0.74);
    },
    /** 도탄: 적 사이를 꺾이며 튕기는 탄 */
    ricochet: (g) => {
        stroke(g, NAVY, 0.3, shape([-0.62, 0.62], [-0.3, -0.1], [0.2, 0.3], [0.4, -0.34]));
        stroke(g, WHITE, 0.13, shape([-0.62, 0.62], [-0.3, -0.1], [0.2, 0.3], [0.4, -0.34]));
        for (const [x, y] of [[-0.3, -0.16], [0.2, 0.36]])
            ink(g, [circle(x, y, 0.14), GOLD]);
        bullet(g, 0.48, -0.5, 0.3, 0.72);
    },
    /** 우박: 떨어지는 얼음덩이 셋 */
    hail: (g) => {
        for (const [x, y, r] of [[-0.4, 0.1, 0.27], [0.36, 0.4, 0.32], [0.24, -0.38, 0.22]]) {
            stroke(g, WHITE, 0.09, shape([x, y - r - 0.12], [x, y - r - 0.34]));
            ink(g, [closed([x - r * 0.4, y - r], [x + r * 0.7, y - r * 0.8], [x + r, y + r * 0.3], [x + r * 0.2, y + r], [x - r * 0.9, y + r * 0.6], [x - r, y - r * 0.2]), '#d6f1ff']);
            disc(g, x - r * 0.25, y - r * 0.3, r * 0.3, WHITE);
        }
    },
    /** 먹구름: 비를 뿌리는 구름 */
    rainCloud: (g) => {
        for (const [x, y] of [[-0.4, 0.34], [0, 0.46], [0.4, 0.34]]) {
            stroke(g, NAVY, 0.24, shape([x, y], [x - 0.08, y + 0.26]));
            stroke(g, '#bfe8ff', 0.11, shape([x, y], [x - 0.08, y + 0.26]));
        }
        const heap = [[-0.38, -0.06, 0.28], [0.4, -0.06, 0.26], [-0.02, -0.26, 0.36], [0.02, 0.02, 0.26]].map(([x, y, r]) => [circle(x, y, r), '#7f93ad']);
        ink(g, ...heap);
        disc(g, -0.12, -0.36, 0.12, '#b9c6d8');
    },
    /** 종이 칼과 벤 자국 */
    paperBlade: (g) => {
        stroke(g, WHITE, 0.13, (k) => k.arc(0.1, 0.3, 0.86, Math.PI * 1.08, Math.PI * 1.6));
        at(g, 0.12, 0.02, 0.62, 1, () => ink(g, [closed([0, -0.82], [0.17, -0.5], [0.17, 0.3], [-0.17, 0.3], [-0.17, -0.5]), PAPER], [box(-0.32, 0.26, 0.64, 0.16), GOLD], [box(-0.09, 0.42, 0.18, 0.3), '#c98b4a']));
    },
    /** 물풍선과 튀는 물방울 */
    waterBalloon: (g) => {
        ink(g, [closed([0, 0.48], [0.2, 0.78], [-0.2, 0.78]), '#4fc3f0'], [(k) => k.ellipse(0, 0, 0.5, 0.56, 0, 0, TAU), '#4fc3f0']);
        disc(g, -0.17, -0.2, 0.13, WHITE);
        for (const [x, y] of [[-0.68, -0.4], [0.68, -0.4], [0.66, 0.36]])
            ink(g, [circle(x, y, 0.1), '#c9f4ff']);
    },
    /** 종이비행기 대군 */
    paperFleet: (g) => {
        for (const [x, y, s] of [[-0.5, -0.3, 0.56], [0.5, -0.3, 0.56], [-0.42, 0.46, 0.56], [0.42, 0.46, 0.56]])
            plane(g, x, y, s);
        plane(g, 0, -0.06, 1.05);
    },
    /** 천하제일 눈보라: 큰 눈꽃 위의 벼락 */
    blizzard: (g) => {
        snow(g, 0, 0, 0.72, '#bfe8ff');
        at(g, 0.04, 0.02, 0, 0.8, () => ink(g, bolt(0, 0, 1)));
    },
    /** 거대 종이 검: 칸을 가로지르는 큰 칼 */
    greatSword: (g) => {
        at(g, -0.02, 0.02, 0.7, 1.12, () => ink(g, [closed([0, -0.92], [0.22, -0.56], [0.22, 0.34], [-0.22, 0.34], [-0.22, -0.56]), PAPER], [box(-0.42, 0.3, 0.84, 0.18), GOLD], [box(-0.1, 0.48, 0.2, 0.3), '#c98b4a']));
    },
};
