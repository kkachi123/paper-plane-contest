import { badges } from './badges.js';
export const itemRule = {
    first: { id: 'boost', sec: 8 },
    everySec: 20,
    jitterSec: 3,
    earlyMaps: 2,
    balloon: { radius: 24, fall: 190, sway: 22, swaySpeed: 1.8, edge: 60 },
};
/** 새 아이템은 항목을 추가하고, 새 동작이 필요할 때만 kind 구현을 하나 등록한다. */
export const items = [
    {
        id: 'boost', kind: 'boost', name: '로켓 돌진', badge: badges.boost, color: '#ff9a2e', sec: 3, weight: 1, early: 3, room: 5000, bubble: true,
        // 지나친 거리만큼의 적을 짧은 동안 몰아서 보내 레벨이 뒤처지지 않게 한다
        params: { speed: 4, reach: 62, damage: 250, foeEverySec: 0.28, foeSpeed: 2, graceSec: 0.6 },
    },
    { id: 'shield', kind: 'shield', name: '종이 방패', badge: badges.shield, color: '#4fb8e8', sec: 15, weight: 1, bubble: true, params: {} },
    { id: 'firework', kind: 'firework', name: '폭죽 펑', badge: badges.firework, color: '#ff8fc7', sec: 0, weight: 1, params: { damage: 250 } },
    { id: 'twins', kind: 'twins', name: '분신 비행기', badge: badges.twins, color: '#9b7cf0', sec: 10, weight: 1, params: { apart: 72, back: 14, damageRatio: 0.6, joinSec: 0.35 } },
    { id: 'clock', kind: 'clock', name: '느린 시계', badge: badges.clock, color: '#3fcf9f', sec: 5, weight: 1, params: { pace: 0.5 } },
    { id: 'bandage', kind: 'heal', name: '반창고', badge: badges.bandage, color: '#ffd23f', sec: 0, weight: 1.6, params: { hp: 1 } },
];
