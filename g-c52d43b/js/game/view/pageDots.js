/** 몇 쪽 가운데 몇 번째인지. 한 쪽뿐이면 그리지 않는다. (x, y)는 가운데. */
export const pageDots = (r, t, pages, page, { x, y, gap, r: radius }) => {
    if (pages < 2)
        return;
    for (let i = 0; i < pages; i++)
        r.circle(x + (i - (pages - 1) / 2) * gap, y, radius, i === page ? t.gold : t.white, t.navy, 2);
};
