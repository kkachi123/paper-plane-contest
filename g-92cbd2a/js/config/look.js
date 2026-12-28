/** 2D 무대의 색, 테두리, 그림자. 규칙과 무관한 "보이는 것"만 둔다. */
export const look = {
    maxDpr: 2,
    /** 적, 비행기, 캐릭터를 두르는 테두리 */
    ink: '#1d3557',
    outline: 2.6,
    /** 최근 maps곳 안에서 쓰지 않은 그림을 지운다. 한꺼번에 지우면 끊길 수 있어 한 프레임에 perFrame장씩 지운다 */
    spriteKeep: { maps: 2, perFrame: 4 },
    shakePx: 6,
    /** 맞는 순간 커지는 비율 */
    hitScale: { normal: 1.16, elite: 1.08, boss: 1.03 },
    /** 맞는 순간 하얗게 덮는 진하기. 계속 맞는 큰 적은 옅게 해서 생김새가 보이게 한다 */
    hitFlash: { normal: 1, elite: 0.55, boss: 0.16 },
    /** 언 적을 덮는 색과 진하기. 오래 얼어 있는 큰 적은 옅게 해서 생김새가 보이게 한다 */
    chill: { color: '#8fdcff', alpha: { normal: 0.5, elite: 0.32, boss: 0.18 } },
    /** 스치는 바람 줄기. 세기가 1이면 count만큼 나온다 */
    /** 바람 줄기. follow는 나아간 거리를 따라 흐르는 정도, stretch는 최고 속도에서 더 길어지는 배수 */
    wind: { count: 26, speed: 620, follow: 0.6, length: 70, stretch: 1.8, width: 2.4, alpha: 0.55, color: '#ffffff' },
    /** 최고 속도에서 땅 위의 물체가 세로로 늘어지는 정도(배수) */
    streak: 0.9,
    /** 빛줄기 탄의 생김새(px). 꼬리의 밝은 심은 폭의 비율 */
    shot: { body: { w: 4.4, h: 10 }, core: { w: 2.6, h: 7.4 }, halo: 9, haloAlpha: 0.4, tailWidth: 7, tailCore: 0.4, tailAlpha: 0.42, tailBloom: 0.35 },
    /**
     * 내 스킬은 테두리 없이 비치는 빛으로만 그린다. 짙은 테두리(ink)는 적과 아이템에만 쓴다.
     * far: 나아간 거리(px)가 from에서 to로 갈수록 min까지 옅어진다. side: 옆으로 나는 탄일수록 by만큼 더 옅다.
     */
    mine: { far: { from: 80, to: 360, min: 0.4 }, side: { from: 0.15, to: 0.65, by: 0.5 } },
    /** 회오리: 한 바퀴를 이루는 그림 수, 감긴 바람 띠의 수와 길이(라디안)와 굵기, 빨려 오르는 종잇조각 */
    funnel: { frames: 10, turnPerPx: 0.19, bands: 7, bandArc: 2.6, bandWidth: 0.27, squash: 0.27, scraps: 7, rise: 0.0065, scrapTurn: 0.05, lean: 0.0022, colors: ['#ffffff', '#ffd76a', '#ffffff', '#ffb0c4'] },
    /** 도는 날: 맞는 범위에 견준 크기, 휩쓴 자국이 이어지는 각도(라디안)와 나눠 그리는 마디 수 */
    blade: { size: 1.25, sweep: 2.4, steps: 16 },
    /** 태풍 부메랑을 감고 도는 바람 띠 */
    /** 먹구름의 비: 빗줄기 수(구름 반폭 1px마다), 빠르기, 길이. 나타나고 사라지는 시간. 우박은 1px마다 tumble만큼 구른다 */
    rain: { perPx: 0.5, speed: 520, length: 28, width: 2.6, alpha: 0.95, veil: 0.55, inSec: 0.25, outSec: 0.4, tumble: 0.012 },
    /** 거대 종이 검: 손잡이 길이, 휩쓴 자리가 남는 각도(라디안)와 진하기. 휩쓴 빛은 반지름 trailRadius로 그려 두고 늘리며, 휘두르는 동안의 grow까지 서서히 진해진다 */
    greatSword: { hilt: 34, shade: '#cfc2ee', guard: '#ffcf3f', lag: 1.1, steps: 14, trail: 0.42, trailRadius: 100, grow: 0.35, fade: 0.2 },
    fleet: { colors: ['#ff8a00', '#4fb8e8', '#7ed08a', '#c79bf0', '#ffcf3f'] },
    gale: { bands: 2, arc: 1.3, width: 2, alpha: 0.5 },
    /** 빛 구슬: 둘레를 돌 때의 반지름과, 뒤로 남는 꼬리의 구슬 수, 간격(라디안), 줄어드는 비율 */
    orb: { r: 8, ghosts: 6, gap: 0.15, shrink: 0.86, fade: 0.68 },
    /** 미사일이 지나온 길에 남는 연기 */
    smoke: { from: 2.5, to: 6.5, alpha: 0.34, color: '#ffffff' },
    /** 번개: 꺾이는 간격(px)과 폭, 1초에 모양이 바뀌는 횟수, 잔가지. layers는 굵기 배율, 진하기 */
    bolt: { step: 24, swing: 12, flicker: 22, twig: { every: 3, length: 30, turn: 0.7 }, glow: { width: 3.4, alpha: 0.3 }, edge: { width: 1.7, alpha: 0.85 }, core: 0.7, strike: 0.55 },
    /** 적의 탄. 머리 그림은 몬스터마다 다르고, 흰 띠와 빨간 띠(px)를 똑같이 둘러 위험하다는 것을 알린다. 크기는 탄 반지름의 비율 */
    hostileShot: { art: 1.25, white: 1.3, red: 2.4, halo: 2.7, haloAlpha: 0.75, tailWidth: 2, tailAlpha: 0.8 },
    /** 적이 쏘기 전에 모여드는 붉은 기운 */
    gather: { glow: 24, motes: 6, reach: 26, mote: 2.4, core: 5.5, drop: 0.4 },
    /** 돌진해 지나갈 자리를 알리는 붉은 띠. blink는 1초에 깜빡이는 횟수로, 눈이 부시지 않게 6번을 넘기지 않는다 */
    lane: {
        alpha: 0.2, edge: 2.5, edgeAlpha: 0.9,
        blink: { from: 2, to: 6, alpha: 0.16 },
        arrow: { size: 0.62, gap: 46, thick: 14, speed: 60, boost: 240, alpha: 0.75 },
        /** 출발하기 직전 몸을 떠는 폭(px)과 빠르기 */
        shiver: { px: 2.2, speed: 70 },
    },
    /** 레벨업과 최고 기록 때 주인공 둘레를 도는 종이비행기들. up, rx, ry, glow.size는 머리 반지름의 배수 */
    swarm: {
        model: 'dart', papers: ['#ffffff', '#ffd76a', '#8fd6b0', '#93cdf2', '#ff9fae', '#c9b2f2'],
        up: 1.7, rx: 3.5, ry: 0.95, speed: 1.7, scale: 0.36, depth: 0.28,
        glow: { color: '#ffd76a', size: 4, alpha: 0.4 },
    },
    /** 맞았을 때 붉어지는 가장자리. 시작과 끝은 화면 높이의 비율 */
    screen: { edgeFrom: 0.28, edgeTo: 0.62, edgeAlpha: 0.62 },
    /** 하늘에 뜬 물체의 그림자가 땅에 떨어지는 위치 */
    shadow: { x: 20, y: 34, scale: 0.8, alpha: 0.2, color: '#0d2a33' },
    /** 위에서 비스듬히 본 각도(pitch)와 크기 */
    plane: { scale: 1.1, pitch: 0.36, bankTurn: 0.28, bankRoll: 0.8, climbPitch: 0.3, poses: { rollStep: 0.02, pitchStep: 0.04, keep: 28 }, trail: 16, trailGap: 3.6, trailLook: { wide: 3, core: 1, plain: 0.6, strong: 0.95 }, ribbon: { length: 44, width: 4.2, gap: 5, spread: 12, wave: 6, waves: 7, speed: 9, drift: 16, points: 10 } },
    /** 아이템 풍선의 반지름과 번짐, 남은 시간 고리의 반지름·간격·굵기, 감싸는 막의 반지름, 깜빡이기 시작하는 남은 비율 */
    item: { r: 21, halo: 42, ring: 50, ringGap: 8, ringWidth: 3.6, bubble: 45, warn: 0.2 },
    /** 다른 아이들이 던진 비행기 */
    flock: { scale: 0.62, alpha: 0.92 },
    colors: {
        elite: '#ff2f45',
        ring: '#ffffff',
        flame: '#ff9a2e',
        flameCore: '#fff2b0',
        /** 위험한 것에만 쓰는 색: 빨간 테두리는 무조건 피한다 */
        danger: '#f0143c',
    },
};
