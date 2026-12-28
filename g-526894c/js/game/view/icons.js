import { theme } from '../../config/theme.js';
/** 일시정지: 막대 두 개. */
export const pauseIcon = (r, x, y, size, color) => {
    const w = size * 0.3;
    const h = size;
    for (const s of [-1, 1])
        r.roundRect(x + s * size * 0.32 - w / 2, y - h / 2, w, h, w / 3, color);
};
const TEETH = 8;
/** 환경설정: 톱니바퀴. */
export const gearIcon = (r, x, y, size, color) => {
    const c = r.ctx;
    c.fillStyle = color;
    c.beginPath();
    for (let i = 0; i < TEETH; i++) {
        const at = (i / TEETH) * Math.PI * 2;
        const point = (turn, reach) => c.lineTo(x + Math.cos(at + turn) * size * reach, y + Math.sin(at + turn) * size * reach);
        point(-0.3, 0.46);
        point(-0.17, 0.64);
        point(0.17, 0.64);
        point(0.3, 0.46);
    }
    c.closePath();
    c.moveTo(x + size * 0.21, y);
    c.arc(x, y, size * 0.21, 0, Math.PI * 2, true);
    c.fill('evenodd');
};
/** 랭킹: 트로피. */
export const trophyIcon = (r, x, y, size, color) => {
    const c = r.ctx;
    c.save();
    c.translate(x, y);
    c.scale(size, size);
    c.fillStyle = c.strokeStyle = color;
    c.lineWidth = 0.13;
    c.lineCap = 'round';
    c.beginPath();
    c.moveTo(-0.36, -0.55);
    c.lineTo(0.36, -0.55);
    c.quadraticCurveTo(0.36, 0.12, 0, 0.16);
    c.quadraticCurveTo(-0.36, 0.12, -0.36, -0.55);
    c.fill();
    for (const side of [-1, 1]) {
        c.beginPath();
        c.moveTo(0.34 * side, -0.42);
        c.quadraticCurveTo(0.68 * side, -0.42, 0.56 * side, -0.16);
        c.quadraticCurveTo(0.46 * side, 0.02, 0.24 * side, 0.02);
        c.stroke();
    }
    c.fillRect(-0.08, 0.1, 0.16, 0.26);
    c.beginPath();
    c.roundRect(-0.3, 0.34, 0.6, 0.2, 0.06);
    c.fill();
    c.restore();
};
/** 구글의 G. 색과 모양을 바꾸지 않는 것이 구글의 규칙이라 color를 쓰지 않는다. 48칸짜리 그림이다. */
const GOOGLE = [
    ['#EA4335', 'M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z'],
    ['#4285F4', 'M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z'],
    ['#FBBC05', 'M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z'],
    ['#34A853', 'M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z'],
];
export const googleIcon = (r, x, y, size) => {
    const c = r.ctx;
    c.save();
    c.translate(x - size / 2, y - size / 2);
    c.scale(size / 48, size / 48);
    for (const [fill, d] of GOOGLE) {
        c.fillStyle = fill;
        c.fill(new Path2D(d));
    }
    c.restore();
};
/** 연필: 고쳐 쓸 수 있다는 표시. 비스듬히 기운 26칸짜리 그림이다. */
export const pencilIcon = (r, x, y, size, color) => {
    const c = r.ctx;
    c.save();
    c.translate(x, y);
    c.scale(size / 26, size / 26);
    c.rotate(Math.PI / 4);
    c.lineWidth = 2.4;
    c.lineJoin = 'round';
    c.strokeStyle = color;
    const part = (fill, points) => {
        c.beginPath();
        for (const [px, py] of points)
            c.lineTo(px, py);
        c.closePath();
        c.fillStyle = fill;
        c.fill();
        c.stroke();
    };
    part(theme.gold, [[-4, -9], [4, -9], [4, 6], [-4, 6]]);
    part(theme.coral, [[-4, -13], [4, -13], [4, -9], [-4, -9]]);
    part(theme.white, [[-4, 6], [4, 6], [0, 13]]);
    c.restore();
};
