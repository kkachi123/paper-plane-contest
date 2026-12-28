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
