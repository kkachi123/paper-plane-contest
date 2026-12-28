/** 빨강은 적의 공격에만 쓰므로 쓰지 않는다 */
const flair = (scale, color, core, trail) => ({ flame: { scale, color, core }, trail });
/** 기세: 맞지 않고 나는 동안 계속 차올라 초속이 오르고, 맞으면 뚝 떨어진다. 화면에는 초속으로만 보인다. */
export const momentum = {
    topSpeed: 100,
    stages: [
        { at: 0.3, color: '#5cc8ff', flair: flair(1.7, '#38b6ff', '#e6f8ff', { width: 1.8, long: 1.4, color: '#8fdcff' }) },
        { at: 0.6, color: '#ffc62e', flair: flair(2.7, '#ffb514', '#fff6c8', { width: 3, long: 2, color: '#ffd65c' }) },
        { at: 0.9, color: '#a873ff', flair: flair(3.9, '#9450ff', '#f3e6ff', { width: 4.4, long: 2.8, color: '#bb8cff' }) },
    ],
    hold: 0.1,
    rise: { perSec: 0.035, perKill: 0.004 },
    hitLoss: 0.5,
    noticeLoss: 0.06,
    easeSec: 0.25,
    xpMul: { slow: 1, fast: 1.5 },
    wind: 1,
    sayEverySec: 12,
};
