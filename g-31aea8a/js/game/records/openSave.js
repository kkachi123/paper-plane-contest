const OPENED = 'testOpened';
const RESET = 'resetMark';
/** 처음 보는 표시면 저장을 모두 지우고 표시를 남긴다. 같은 표시로는 한 번만 지운다. */
export const resetSaves = (main, others, { mark }) => {
    if (main.get(RESET, '') === mark)
        return;
    for (const save of [main, ...others])
        save.clear();
    main.set(RESET, mark);
};
/** 테스트용 저장을 처음 열거나 표시가 바뀌었을 때, 비우고 진짜 저장에서 정해진 것만 베껴 온다. 진짜 저장에는 쓰지 않는다. */
export const bringSave = (from, to, { bring, mark }) => {
    if (to.get(OPENED, null) === mark)
        return;
    to.clear();
    for (const key of bring) {
        const value = from.get(key, null);
        if (value !== null)
            to.set(key, value);
    }
    to.set(OPENED, mark);
};
/** 골드를 가득 채우고 옷장에서 정해진 것을 연다. full이면 강화와 능력, 도감도 끝까지 채운다. */
export const fillSave = ({ wallet, closet, upgrades, hangar, dex }, { gold, unlock, full }) => {
    if (wallet.gold < gold)
        wallet.add(gold - wallet.gold);
    closet.openAll(unlock);
    if (!full)
        return;
    upgrades.fill();
    hangar.fill(closet.planes);
    dex.fill();
    closet.markAbilitiesSeen();
};
