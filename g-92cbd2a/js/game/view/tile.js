/** 고르는 칸의 바탕. 아직 없는 것은 흐린 색이다. */
export const tileCard = (r, t, c, radius, owned, picked) => r.roundRect(c.x, c.y, c.w, c.h, radius, owned ? t.white : t.empty, picked ? t.coral : t.navy, picked ? 5 : 3);
/** 새로 얻은 것이 있다는 점. */
export const newDot = (r, t, c) => r.circle(c.x + c.w - 5, c.y + 5, 6, t.coral, t.navy, 2.5);
/** 지금 쓰고 있다는 표시. */
export const wornMark = (r, t, c) => {
    const x = c.x + c.w - 13;
    const y = c.y + 13;
    r.circle(x, y, 9, t.gold, t.navy, 2.5);
    const g = r.ctx;
    g.strokeStyle = t.navy;
    g.lineWidth = 2.6;
    g.lineCap = g.lineJoin = 'round';
    g.beginPath();
    g.moveTo(x - 4, y);
    g.lineTo(x - 1, y + 3.4);
    g.lineTo(x + 4.2, y - 3.2);
    g.stroke();
};
