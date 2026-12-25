import type { Outfit } from './crowd.js';

/** 입고 타는 자리. 자리마다 하나씩 고른다. */
export type SlotId = 'plane' | 'band' | 'suit' | 'hair';

/** 얻는 법. 조건을 채우면 저절로 얻고, 골드는 사야 얻는다. */
export type UnlockDef = { kind: 'free' } | { kind: 'gold' | 'bosses' | 'laps' | 'meters'; amount: number };

/** 비행기의 특수 능력. 동작은 game/abilities에 kind별로 있다. */
export interface AbilityDef {
  kind: string;
  /** 카드에 적는 설명 */
  desc: string;
  params: Record<string, number | string>;
}

interface ItemBase {
  id: string;
  name: string;
  unlock: UnlockDef;
}

export interface PlaneItem extends ItemBase {
  slot: 'plane';
  /** 비행기 모형 id(config/planes.ts) */
  model: string;
  ability: AbilityDef;
}

/** 주인공 코디. 겉모습만 바꾼다. */
export interface WearItem extends ItemBase {
  slot: Exclude<SlotId, 'plane'>;
  look: Partial<Outfit>;
}

export type ClosetItem = PlaneItem | WearItem;

const free: UnlockDef = { kind: 'free' };
const gold = (amount: number): UnlockDef => ({ kind: 'gold', amount });
const bosses = (amount: number): UnlockDef => ({ kind: 'bosses', amount });
const laps = (amount: number): UnlockDef => ({ kind: 'laps', amount });
const meters = (amount: number): UnlockDef => ({ kind: 'meters', amount });

/**
 * 기록으로 얻는 것은 멀리 벌려 둔다. 자동 플레이로 잰 도달 거리: 강화 전 2,400m, 강화 10단계 7,200m, 최대 강화 8,500m(잘 날면 10,000m).
 * 먼 목표로 얻는 비행기일수록 더 세다.
 *
 * 자리마다 첫 번째 것을 처음부터 입고 있다. 새 비행기와 옷은 항목만 추가한다(한 자리에 6개까지 한 화면에 보인다).
 */
export const closet: readonly ClosetItem[] = [
  { slot: 'plane', id: 'dart', name: '그냥 종이비행기', model: 'dart', unlock: free, ability: { kind: 'headStart', desc: '스킬 1개를 고르고 출발', params: { picks: 1 } } },
  { slot: 'plane', id: 'glider', name: '글라이더', model: 'glider', unlock: gold(2000), ability: { kind: 'stats', desc: '체력 +1, 맞은 뒤 무적 1초 → 2초', params: { bonusMaxHp: 1, bonusInvincibleSec: 1 } } },
  { slot: 'plane', id: 'jet', name: '제트', model: 'jet', unlock: gold(3000), ability: { kind: 'ram', desc: '10초마다 질주, 무적으로 들이받기', params: { interval: 10, extraSec: 1, damage: 150, reach: 46 } } },
  { slot: 'plane', id: 'rocket', name: '로켓', model: 'rocket', unlock: bosses(40), ability: { kind: 'bomb', desc: '10초마다 큰 폭발탄 1발', params: { interval: 10, first: 4, speed: 360, damage: 320, radius: 13, blast: 95, shape: 'bomb' } } },
  { slot: 'plane', id: 'champion', name: '천하제일 비행기', model: 'champion', unlock: laps(2), ability: { kind: 'stats', desc: '피해 +20%, 체력 +1, 골드 +50%', params: { damageMul: 0.2, bonusMaxHp: 1, goldMul: 0.5 } } },

  { slot: 'band', id: 'redBand', name: '빨간 머리띠', unlock: free, look: {} },
  { slot: 'band', id: 'noBand', name: '맨머리', unlock: free, look: { band: undefined } },
  { slot: 'band', id: 'blueBand', name: '파란 머리띠', unlock: gold(300), look: { band: '#3d8bff' } },
  { slot: 'band', id: 'greenBand', name: '초록 머리띠', unlock: gold(300), look: { band: '#2fb86a' } },
  { slot: 'band', id: 'blackBand', name: '검은 머리띠', unlock: bosses(15), look: { band: '#2b2f3f' } },
  { slot: 'band', id: 'goldBand', name: '금 머리띠', unlock: laps(1), look: { band: '#ffc21a' } },

  { slot: 'suit', id: 'blueSuit', name: '파란 운동복', unlock: free, look: {} },
  { slot: 'suit', id: 'redSuit', name: '빨간 운동복', unlock: gold(500), look: { suit: '#e84a5f' } },
  { slot: 'suit', id: 'yellowSuit', name: '노란 운동복', unlock: gold(500), look: { suit: '#ffcb3d', stripe: '#2b2f3f' } },
  { slot: 'suit', id: 'pinkSuit', name: '분홍 운동복', unlock: gold(800), look: { suit: '#ff9ac0' } },
  { slot: 'suit', id: 'blackSuit', name: '검은 도복', unlock: bosses(120), look: { suit: '#343a4f', stripe: '#ff5d73' } },
  { slot: 'suit', id: 'goldSuit', name: '금빛 도복', unlock: meters(10000), look: { suit: '#f0b21c', stripe: '#fff6cf' } },

  { slot: 'hair', id: 'spiky', name: '삐죽 머리', unlock: free, look: {} },
  { slot: 'hair', id: 'bowl', name: '바가지 머리', unlock: gold(400), look: { style: 'bob' } },
  { slot: 'hair', id: 'buns', name: '만두 머리', unlock: gold(400), look: { style: 'buns' } },
  { slot: 'hair', id: 'topknot', name: '상투', unlock: gold(800), look: { style: 'topknot' } },
  { slot: 'hair', id: 'afro', name: '폭탄 머리', unlock: bosses(70), look: { style: 'afro' } },
  { slot: 'hair', id: 'awake', name: '각성 머리', unlock: meters(8000), look: { style: 'blaze', hair: '#ffd23f' } },
];
