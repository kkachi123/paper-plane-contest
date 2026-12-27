import { badges, type BadgeDef } from './badges.js';

/** 하늘에서 내려오는 아이템 하나. 동작은 game/items에 kind별로 있다. */
export interface ItemDef {
  id: string;
  kind: string;
  /** 잡은 순간 비행기 위에 뜨고 도감에 적히는 이름 */
  name: string;
  badge: BadgeDef;
  /** 풍선과 남은 시간 고리의 색. 빨강은 적의 탄에만 쓰므로 쓰지 않는다 */
  color: string;
  /** 효과가 이어지는 시간(초). 0이면 잡는 순간 끝난다 */
  sec: number;
  /** 뽑힐 비중. early는 처음 몇 맵에서만 쓰는 비중 */
  weight: number;
  early?: number;
  /** 앞으로 나아가야 쓸모 있는 것: 보스전에는 나오지 않고, 보스까지 이만큼(px)은 남아 있어야 나온다 */
  room?: number;
  /** 효과가 이어지는 동안 비행기를 감싸는 막 */
  bubble?: boolean;
  params: Record<string, number>;
}

export interface ItemRuleDef {
  /** 첫 아이템의 id와 나오는 때(초) */
  first: { id: string; sec: number };
  /** 그 뒤로 나오는 간격(초)과, 간격이 들쭉날쭉한 폭 */
  everySec: number;
  jitterSec: number;
  /** early 비중을 쓰는 맵 수 */
  earlyMaps: number;
  /** 풍선: 잡히는 반경, 내려오는 빠르기(px/s, 비행 속도가 오르면 함께 빨라진다), 좌우로 흔들리는 폭과 빠르기, 화면 끝에서 띄우는 거리 */
  balloon: { radius: number; fall: number; sway: number; swaySpeed: number; edge: number };
}

export const itemRule: ItemRuleDef = {
  first: { id: 'boost', sec: 8 },
  everySec: 20,
  jitterSec: 3,
  earlyMaps: 2,
  balloon: { radius: 24, fall: 190, sway: 22, swaySpeed: 1.8, edge: 60 },
};

/** 새 아이템은 항목을 추가하고, 새 동작이 필요할 때만 kind 구현을 하나 등록한다. */
export const items: readonly ItemDef[] = [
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
