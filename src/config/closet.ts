import { badges, type BadgeDef } from './badges.js';
import type { Outfit } from './crowd.js';
import type { FlairDef } from './flairs.js';
import { biomes, scenery } from './scenery.js';
import { clock } from './text.js';
import { world } from './world.js';

/** 입고 타는 자리. 자리마다 하나씩 고른다. */
export type WearSlot = 'band' | 'suit' | 'hair' | 'face' | 'back';
export type SlotId = 'plane' | WearSlot;

/** 화면에 늘어놓는 순서. 옷은 이 순서대로 덧입힌다 */
export const wearSlots: readonly WearSlot[] = ['band', 'suit', 'hair', 'face', 'back'];

/** 꾸미기 화면의 탭 순서 */
export const slots: readonly SlotId[] = ['plane', ...wearSlots];

/** 얻는 규칙 하나. 판단은 game/unlocks에 kind별로 있다. */
export interface UnlockRuleDef {
  kind: string;
  params: Record<string, number>;
}

/** 얻는 법. 골드는 사야 얻고, record는 rules가 모두 참이 되면 저절로 얻는다. oneRun이면 모두 같은 한 판에서 채워야 한다. goal은 조건, note는 덧붙이는 설명. */
export type UnlockDef = { kind: 'free' } | { kind: 'gold'; amount: number } | { kind: 'record'; rules: readonly UnlockRuleDef[]; goal: string; note?: string; oneRun?: boolean };

/** 비행기의 특수 능력 하나. 동작은 game/abilities에 kind별로 있다. */
export interface AbilityDef {
  kind: string;
  params: Record<string, number | string>;
}

/** 능력 한 단계. 앞 단계 위에 덧씌운다: 같은 kind는 적은 params만 바꾸고, 없던 kind는 새로 더한다. */
export interface AbilityStep {
  /** 이 단계로 올리는 값(골드) */
  cost: number;
  /** 이 단계의 능력 전체와, 앞 단계보다 좋아지는 점. 있던 값이 커지면 '1 → 2'로 앞뒤를 모두 적는다 */
  desc: string;
  gain: string;
  abilities: AbilityDef[];
  flair?: FlairDef;
}

interface ItemBase {
  id: string;
  name: string;
  unlock: UnlockDef;
}

export interface PlaneItem extends ItemBase {
  slot: 'plane';
  /** 비행기 모형 id(config/planes.ts). 단계마다의 모습은 config/planeTiers.ts */
  model: string;
  /** 능력을 고르는 칸에 보이는 이름과 아이콘 */
  ability: { name: string; badge: BadgeDef };
  /** 첫 칸은 처음부터 가진 능력. 다음 칸부터 골드로 올린다 */
  steps: AbilityStep[];
}

/** 주인공 코디. 겉모습만 바꾼다. */
export interface WearItem extends ItemBase {
  slot: WearSlot;
  look: Partial<Outfit>;
}

export type ClosetItem = PlaneItem | WearItem;

/** 능력을 1, 2, 3단계로 올리는 값. 실패는 없다 */
const RAISE = [5000, 15000, 40000];

type StepBody = Omit<AbilityStep, 'cost'>;
/** 처음 능력과 세 단계를 값과 함께 묶는다. */
const grow = (base: Omit<StepBody, 'gain'>, ...raises: StepBody[]): AbilityStep[] => [{ cost: 0, gain: '', ...base }, ...raises.map((r, i) => ({ cost: RAISE[i], ...r }))];

/** 뒤로 흩날리는 색종이, 나뭇잎, 연기의 색 */
const PAPERS = ['#ff5d73', '#ffcf3f', '#4fb8e8', '#7ed08a', '#c79bf0'];
const LEAVES = ['#2ccb97', '#8eeccb', '#ffffff'];
const FEATHERS = ['#ffd23f', '#ff9a3c', '#f07fc4'];
const SMOKE = ['#ffffff', '#cfd8e3'];
const AIM = ['#ffe07a', '#ffffff', '#ffb91f'];
const SNOW = ['#ffffff', '#bfe9ff', '#7fd0ff'];

const free: UnlockDef = { kind: 'free' };
const gold = (amount: number): UnlockDef => ({ kind: 'gold', amount });
const count = (n: number): string => n.toLocaleString('ko-KR');
/** 여러 판에 걸쳐 쌓는 것 */
const total = (goal: string, rule: UnlockRuleDef): UnlockDef => ({ kind: 'record', rules: [rule], goal });
/** 한 판 안에서 모두 채우는 것 */
const oneRun = (goal: string, rules: readonly UnlockRuleDef[], note?: string): UnlockDef => ({ kind: 'record', rules, goal, note, oneRun: true });
const bosses = (amount: number): UnlockDef => total(`보스 ${amount}마리 처치`, { kind: 'bossTotal', params: { amount } });
/** 강화소의 모든 강화에서 올린 단계를 더한 수. 실패한 횟수는 세지 않는다 */
const upgraded = (amount: number): UnlockDef => total(`강화 합계 ${amount}단계`, { kind: 'upgradeTotal', params: { amount } });
/** 도감을 채운 보람. 도감 화면의 다음 보상도 이 조건에서 찾는다 */
const dexShare = (percent: number): UnlockDef => total(`도감 ${percent}% 채우기`, { kind: 'dexShare', params: { percent } });
const meters = (amount: number): UnlockDef => total(`한 판에 ${count(amount)}m 도달`, { kind: 'bestMeters', params: { amount } });

/** 한 바퀴의 맵 수. 맵마다 끝에 보스가 있어, order번째 맵의 보스를 통과하면 맵 order곳을 지난 것이다. 두 바퀴째부터는 한 맵에 보스가 둘이고, 둘 다 이겨야 통과다 */
const LAP = biomes.length;
const TWO_LAPS = LAP * 2;
/** order번째 맵의 끝까지 거리(m). 플레이 화면에 보이는 거리로 조건을 적는다 */
const metersAt = (order: number): number => (order * scenery.biomeLength) / world.pxPerMeter;
const gate = (order: number): string => `${count(metersAt(order))}m 보스`;
const clear = (order: number): UnlockRuleDef => ({ kind: 'clearBoss', params: { order, meters: metersAt(order) } });
const within = (order: number, most: number): UnlockRuleDef => ({ kind: 'timeLimit', params: { order, most } });
const hitsWithin = (order: number, most: number): UnlockRuleDef => ({ kind: 'hitLimit', params: { order, most } });
const unhurt = (order: number): UnlockRuleDef => ({ kind: 'bossHitLimit', params: { order, most: 0 } });

const passed = (order: number): UnlockDef => oneRun(`${gate(order)} 통과`, [clear(order)]);
const timed = (order: number, sec: number): UnlockDef => oneRun(`${clock(sec)} 안에 ${gate(order)} 통과`, [clear(order), within(order, sec)]);
const careful = (order: number, hits: number): UnlockDef => oneRun(`${hits}번 이하로 맞고 ${gate(order)} 통과`, [clear(order), hitsWithin(order, hits)]);
const flawless = (order: number): UnlockDef => oneRun(`${gate(order)}전에서 안 맞고 통과`, [clear(order), unhurt(order)], '보스전 전에는 맞아도 돼요');

/**
 * 기록으로 얻는 것은 멀리 벌려 둔다. 가장 높은 등급 여섯 가지는 강화하며 키워야 닿는다: 가상 플레이어(scripts/balance)의 절반이 처음 채운 때는 비행 시간으로 약 3~14시간이다.
 * 먼 목표로 얻는 비행기일수록 더 세다.
 *
 * 자리마다 첫 번째 것을 처음부터 입고 있다. 새 비행기와 옷은 항목만 추가한다. 한 쪽에 6개씩 보이고 넘치면 옆으로 넘긴다.
 */
export const closet: readonly ClosetItem[] = [
  {
    slot: 'plane', id: 'dart', name: '그냥 종이비행기', model: 'dart', ability: { name: '시작 스킬', badge: badges.cards }, unlock: free,
    steps: grow(
      { desc: '스킬 1개를 고르고 출발', abilities: [{ kind: 'headStart', params: { picks: 1 } }] },
      { desc: '스킬 2개를 고르고 출발', gain: '스킬 1개 → 2개', abilities: [{ kind: 'headStart', params: { picks: 2 } }], flair: { trail: { width: 1.7, long: 1.2, color: '#58bdff' } } },
      { desc: '스킬 2개, 경험치 +40%', gain: '경험치 +40% 추가', abilities: [{ kind: 'stats', params: { xpMul: 0.4 } }], flair: { trail: { width: 2.3, long: 1.5, color: '#38a5f5' }, dust: { kind: 'scrap', colors: PAPERS, perSec: 6, size: 5 } } },
      { desc: '스킬 4개, 경험치 +40%, 카드 4장 중 고르기', gain: '스킬 2개 → 4개, 카드 3장 → 4장', abilities: [{ kind: 'headStart', params: { picks: 4 } }, { kind: 'stats', params: { bonusCards: 1 } }], flair: { party: true, glow: '#8fd3ff', trail: { width: 3, long: 1.8, color: '#38a5f5' }, dust: { kind: 'scrap', colors: PAPERS, perSec: 14, size: 6.5 } } },
    ),
  },
  {
    slot: 'plane', id: 'glider', name: '글라이더', model: 'glider', ability: { name: '튼튼함', badge: badges.sturdy }, unlock: gold(2000),
    steps: grow(
      { desc: '체력 +1, 맞은 뒤 무적 2초', abilities: [{ kind: 'stats', params: { bonusMaxHp: 1, bonusInvincibleSec: 1 } }] },
      { desc: '체력 +1, 맞은 뒤 무적 2.5초', gain: '무적 2초 → 2.5초', abilities: [{ kind: 'stats', params: { bonusInvincibleSec: 1.5 } }], flair: { trail: { width: 1.9, long: 1.4, color: '#3fd6a0' } } },
      { desc: '체력 +2, 맞은 뒤 무적 2.5초', gain: '체력 +1 → +2', abilities: [{ kind: 'stats', params: { bonusMaxHp: 2 } }], flair: { trail: { width: 2.7, long: 1.8, color: '#2ccb97' }, dust: { kind: 'scrap', colors: LEAVES, perSec: 6, size: 5 } } },
      { desc: '체력 +3, 맞으면 3초 무적과 주변 탄 제거', gain: '체력 +2→3, 무적 2.5→3초, 탄 제거', abilities: [{ kind: 'stats', params: { bonusInvincibleSec: 2, bonusMaxHp: 3 } }, { kind: 'gust', params: { reach: 170 } }], flair: { glow: '#8ef0cb', trail: { width: 3.6, long: 2.2, color: '#22c08c' }, dust: { kind: 'scrap', colors: LEAVES, perSec: 13, size: 6.5 } } },
    ),
  },
  {
    slot: 'plane', id: 'jet', name: '제트', model: 'jet', ability: { name: '질주', badge: badges.dash }, unlock: gold(3000),
    steps: grow(
      { desc: '7초마다 질주, 무적으로 들이받기', abilities: [{ kind: 'ram', params: { interval: 7, extraSec: 1, damage: 250, reach: 46 } }] },
      { desc: '7초마다 질주, 들이받기 피해 2배', gain: '들이받기 피해 2배', abilities: [{ kind: 'ram', params: { damage: 500 } }], flair: { flame: { scale: 1.4 }, trail: { width: 1.3, long: 1.2, color: '#7db4ff' } } },
      { desc: '6초마다 질주, 들이받기 피해 2배', gain: '질주 7초 → 6초마다', abilities: [{ kind: 'ram', params: { interval: 6 } }], flair: { flame: { scale: 1.8 }, trail: { width: 1.8, long: 1.5, color: '#5a9bff' } } },
      { desc: '6초마다 질주, 피해 2배, 끝에 충격파', gain: '질주 끝에 충격파 추가', abilities: [{ kind: 'dashWave', params: { damage: 500, reach: 240 } }], flair: { glow: '#8fbcff', flame: { scale: 2.3, color: '#2f8bff', core: '#d8f3ff' }, trail: { width: 2.6, long: 1.8, color: '#3f8bff' }, dust: { kind: 'flare', colors: ['#bfe6ff', '#5fc4ff'], perSec: 12, size: 6 } } },
    ),
  },
  {
    slot: 'plane', id: 'rocket', name: '로켓', model: 'rocket', ability: { name: '폭발탄', badge: badges.bomb }, unlock: bosses(40),
    steps: grow(
      { desc: '10초마다 큰 폭발탄 1발', abilities: [{ kind: 'bomb', params: { interval: 10, first: 4, count: 1, gap: 30, speed: 360, damage: 320, radius: 13, blast: 95, shape: 'bomb' } }] },
      { desc: '10초마다 폭발탄, 폭발 피해 2배', gain: '폭발 피해 2배', abilities: [{ kind: 'bomb', params: { damage: 640 } }], flair: { flame: { scale: 1.4 }, embers: 8, dust: { kind: 'puff', colors: SMOKE, perSec: 6, size: 6 } } },
      { desc: '6초마다 폭발탄, 폭발 피해 2배', gain: '폭발탄 10초 → 6초마다', abilities: [{ kind: 'bomb', params: { interval: 6 } }], flair: { flame: { scale: 1.7 }, embers: 14, dust: { kind: 'puff', colors: SMOKE, perSec: 12, size: 7 } } },
      { desc: '6초마다 폭발탄 2발, 폭발 피해 2배', gain: '폭발탄 1발 → 2발', abilities: [{ kind: 'bomb', params: { count: 2 } }], flair: { glow: '#ffb765', flame: { scale: 2.2, color: '#ff6a1f', core: '#ffe98a' }, embers: 20, dust: { kind: 'puff', colors: [...SMOKE, '#ffb765'], perSec: 20, size: 8.5 } } },
    ),
  },
  {
    slot: 'plane', id: 'phoenix', name: '불사조', model: 'phoenix', ability: { name: '부활', badge: badges.revive }, unlock: bosses(80),
    steps: grow(
      { desc: '쓰러지면 체력 1로 한 번 부활', abilities: [{ kind: 'revive', params: { hp: 1, safeSec: 2.5, blast: 0, power: 1, powerSec: 0 } }] },
      { desc: '쓰러지면 체력 2로 한 번 부활', gain: '부활 체력 1 → 2', abilities: [{ kind: 'revive', params: { hp: 2 } }], flair: { trail: { width: 1.9, long: 1.4, color: '#ffb02e' } } },
      { desc: '체력 2로 부활, 모든 적에 큰 피해', gain: '모든 적에 큰 피해 추가', abilities: [{ kind: 'revive', params: { blast: 900 } }], flair: { trail: { width: 2.6, long: 1.8, color: '#f07fc4' }, dust: { kind: 'flare', colors: FEATHERS, perSec: 10, size: 7 } } },
      { desc: '체력 2로 부활, 모든 적에 큰 피해, 10초간 피해 2배', gain: '부활 뒤 10초간 피해 2배', abilities: [{ kind: 'revive', params: { power: 2, powerSec: 10 } }], flair: { glow: '#ffc46b', trail: { width: 3.6, long: 2.3, color: '#ffb02e' }, dust: { kind: 'flare', colors: FEATHERS, perSec: 22, size: 9 } } },
    ),
  },
  {
    slot: 'plane', id: 'champion', name: '천하제일 비행기', model: 'champion', ability: { name: '만능', badge: badges.allRound }, unlock: careful(TWO_LAPS, 3),
    steps: grow(
      { desc: '피해 +50%, 체력 +2, 골드 +50%', abilities: [{ kind: 'stats', params: { damageMul: 0.5, bonusMaxHp: 2, goldMul: 0.5 } }] },
      { desc: '피해 +50%, 체력 +2, 골드 +100%', gain: '골드 +50% → +100%', abilities: [{ kind: 'stats', params: { goldMul: 1 } }], flair: { dust: { kind: 'flare', colors: ['#ffe07a', '#ffc62e'], perSec: 9, size: 7 }, trail: { width: 1.6, long: 1.2, color: '#ffcb3d' } } },
      { desc: '피해 +80%, 체력 +2, 골드 +100%', gain: '피해 +50% → +80%', abilities: [{ kind: 'stats', params: { damageMul: 0.8 } }], flair: { dust: { kind: 'flare', colors: ['#ffe07a', '#c4a4ff'], perSec: 17, size: 8 }, trail: { width: 2.3, long: 1.6, color: '#b48cff' } } },
      { desc: '피해 +150%, 연사 +50%, 체력 +3, 골드 +100%', gain: '피해 +80→150%, 연사 +50%, 체력 +2→3', abilities: [{ kind: 'stats', params: { damageMul: 1.5, fireRateMul: 0.5, bonusMaxHp: 3 } }], flair: { glow: '#ffe07a', dust: { kind: 'flare', colors: ['#fff6cf', '#ffd23f', '#c4a4ff'], perSec: 28, size: 10 }, trail: { width: 3.2, long: 2, color: '#ffc933' } } },
    ),
  },
  // 빌드 비행기: 한 분류를 고집할 때 빛난다. 다른 분류로 가면 능력 대부분이 쉰다. 셋은 취향 차이라서 비슷한 때(비행 시간 1시간 남짓)에 얻는다
  {
    slot: 'plane', id: 'marksman', name: '명사수', model: 'marksman', ability: { name: '사격 빌드', badge: badges.focus }, unlock: gold(10000),
    steps: grow(
      { desc: '사격 카드 보장, 집중 사격 절반 이어짐', abilities: [{ kind: 'groupCard', params: { group: 'shot' } }, { kind: 'buildBoost', params: { part: 'focus', carry: 0.5 } }] },
      { desc: '사격 카드 보장, 집중 사격 모두 이어짐', gain: '집중 사격 절반 → 모두 이어짐', abilities: [{ kind: 'buildBoost', params: { carry: 1 } }], flair: { trail: { width: 1.5, long: 1.7, color: '#ffcf4a' } } },
      { desc: '사격 카드 보장, 집중 사격 모두 이어짐, 체력 +1', gain: '체력 +1 추가', abilities: [{ kind: 'stats', params: { bonusMaxHp: 1 } }], flair: { trail: { width: 2.1, long: 2.2, color: '#ffc62e' }, dust: { kind: 'flare', colors: AIM, perSec: 8, size: 5 } } },
      { desc: '사격 카드 보장, 집중 사격 모두 이어짐, 체력 +1\n집중 사격 한도 +50%, 사격 스킬 1개 고르고 출발', gain: '한도 +50%, 사격 스킬 1개 고르고 출발', abilities: [{ kind: 'buildBoost', params: { top: 0.5 } }, { kind: 'headStart', params: { picks: 1, group: 'shot' } }], flair: { glow: '#ffd970', trail: { width: 2.7, long: 2.8, color: '#ffb91f' }, dust: { kind: 'flare', colors: AIM, perSec: 18, size: 7 } } },
    ),
  },
  {
    slot: 'plane', id: 'inventor', name: '발명가', model: 'inventor', ability: { name: '무기 빌드', badge: badges.squadron }, unlock: upgraded(50),
    steps: grow(
      { desc: '무기 카드 보장, 편대 구체 +1', abilities: [{ kind: 'groupCard', params: { group: 'gear' } }, { kind: 'buildBoost', params: { part: 'squadron', count: 1 } }] },
      { desc: '무기 카드 보장, 편대 구체 +2', gain: '편대 구체 +1 → +2', abilities: [{ kind: 'buildBoost', params: { count: 2 } }], flair: { trail: { width: 1.6, long: 1.2, color: '#b99aff' }, dust: { kind: 'puff', colors: SMOKE, perSec: 6, size: 5 } } },
      { desc: '무기 카드 보장, 편대 구체 +2, 체력 +1', gain: '체력 +1 추가', abilities: [{ kind: 'stats', params: { bonusMaxHp: 1 } }], flair: { flame: { scale: 1.2 }, trail: { width: 2.3, long: 1.5, color: '#9b7cf0' }, dust: { kind: 'puff', colors: SMOKE, perSec: 11, size: 6 } } },
      { desc: '무기 카드 보장, 편대 구체 +3, 체력 +1\n무기 스킬 1개 고르고 출발', gain: '구체 +2 → +3, 무기 스킬 1개 고르고 출발', abilities: [{ kind: 'buildBoost', params: { count: 3 } }, { kind: 'headStart', params: { picks: 1, group: 'gear' } }], flair: { glow: '#c4a4ff', flame: { scale: 1.7, color: '#a066ff', core: '#f1e4ff' }, trail: { width: 3, long: 1.9, color: '#8b5cf6' }, dust: { kind: 'puff', colors: [...SMOKE, '#c4a4ff'], perSec: 18, size: 7.5 } } },
    ),
  },
  {
    slot: 'plane', id: 'explorer', name: '탐험의 비행기', model: 'explorer', ability: { name: '날씨 빌드', badge: badges.snowBurst }, unlock: dexShare(80),
    steps: grow(
      { desc: '날씨 카드 보장, 느려짐 1.5배 오래감', abilities: [{ kind: 'groupCard', params: { group: 'weather' } }, { kind: 'stats', params: { chillSecMul: 0.5 } }] },
      { desc: '날씨 카드 보장, 느려짐 2배 오래감', gain: '느려짐 1.5배 → 2배 오래감', abilities: [{ kind: 'stats', params: { chillSecMul: 1 } }], flair: { trail: { width: 1.8, long: 1.4, color: '#7fd0ff' } } },
      { desc: '날씨 카드 보장, 느려짐 2배 오래감, 체력 +1', gain: '체력 +1 추가', abilities: [{ kind: 'stats', params: { bonusMaxHp: 1 } }], flair: { trail: { width: 2.5, long: 1.8, color: '#58b7e6' }, dust: { kind: 'scrap', colors: SNOW, perSec: 7, size: 5 } } },
      { desc: '날씨 카드 보장, 느려짐 2배 오래감, 체력 +1\n느려진 적 피해 +10%, 날씨 스킬 1개 고르고 출발', gain: '느려진 적 피해 +10%, 날씨 스킬 1개 고르고 출발', abilities: [{ kind: 'stats', params: { bonusWeak: 0.1 } }, { kind: 'headStart', params: { picks: 1, group: 'weather' } }], flair: { glow: '#a5e0ff', trail: { width: 3.4, long: 2.2, color: '#38a5f5' }, dust: { kind: 'scrap', colors: SNOW, perSec: 15, size: 6.5 } } },
    ),
  },

  { slot: 'band', id: 'redBand', name: '빨간 머리띠', unlock: free, look: {} },
  { slot: 'band', id: 'noBand', name: '맨머리', unlock: free, look: { band: undefined } },
  { slot: 'band', id: 'blueBand', name: '파란 머리띠', unlock: gold(300), look: { band: '#3d8bff' } },
  { slot: 'band', id: 'greenBand', name: '초록 머리띠', unlock: gold(300), look: { band: '#2fb86a' } },
  { slot: 'band', id: 'blackBand', name: '검은 머리띠', unlock: bosses(15), look: { band: '#2b2f3f' } },
  { slot: 'band', id: 'goldBand', name: '금 머리띠', unlock: meters(6000), look: { band: '#ffc21a' } },

  { slot: 'band', id: 'paperHat', name: '종이 모자', unlock: gold(1000), look: { band: undefined, hat: 'paper' } },
  { slot: 'band', id: 'helmet', name: '비행 헬멧', unlock: bosses(100), look: { band: undefined, hat: 'helmet' } },
  { slot: 'band', id: 'crown', name: '왕관', unlock: passed(TWO_LAPS), look: { band: undefined, hat: 'crown' } },
  { slot: 'band', id: 'explorerHat', name: '탐험가 모자', unlock: dexShare(20), look: { band: undefined, hat: 'explorer' } },

  { slot: 'suit', id: 'blueSuit', name: '파란 운동복', unlock: free, look: {} },
  { slot: 'suit', id: 'redSuit', name: '빨간 운동복', unlock: gold(500), look: { suit: '#e84a5f' } },
  { slot: 'suit', id: 'yellowSuit', name: '노란 운동복', unlock: gold(500), look: { suit: '#ffcb3d', stripe: '#2b2f3f' } },
  { slot: 'suit', id: 'pinkSuit', name: '분홍 운동복', unlock: gold(800), look: { suit: '#ff9ac0' } },
  { slot: 'suit', id: 'blackSuit', name: '검은 도복', unlock: bosses(120), look: { suit: '#343a4f', stripe: '#ff5d73' } },
  { slot: 'suit', id: 'goldSuit', name: '금빛 도복', unlock: flawless(TWO_LAPS), look: { suit: '#f0b21c', stripe: '#fff6cf' } },
  { slot: 'suit', id: 'taekwondo', name: '태권도복', unlock: gold(1500), look: { suit: '#ffffff', stripe: '#2b2f3f', cut: 'taekwondo' } },
  { slot: 'suit', id: 'dino', name: '공룡 잠옷', unlock: gold(4000), look: { suit: '#6cc56a', stripe: '#fff1a8', cut: 'dino' } },
  { slot: 'suit', id: 'space', name: '우주복', unlock: bosses(180), look: { suit: '#eef2f8', stripe: '#ff9a2e', cut: 'space' } },
  { slot: 'suit', id: 'explorerVest', name: '탐험가 조끼', unlock: dexShare(60), look: { suit: '#c9a063', stripe: '#8a5f2c', cut: 'vest' } },

  { slot: 'hair', id: 'spiky', name: '삐죽 머리', unlock: free, look: {} },
  { slot: 'hair', id: 'bowl', name: '바가지 머리', unlock: gold(400), look: { style: 'bob' } },
  { slot: 'hair', id: 'buns', name: '만두 머리', unlock: gold(400), look: { style: 'buns' } },
  { slot: 'hair', id: 'topknot', name: '상투', unlock: gold(800), look: { style: 'topknot' } },
  { slot: 'hair', id: 'afro', name: '폭탄 머리', unlock: bosses(70), look: { style: 'afro' } },
  { slot: 'hair', id: 'awake', name: '각성 머리', unlock: timed(18, 300), look: { style: 'blaze', hair: '#ffd23f' } },
  { slot: 'hair', id: 'ponytail', name: '말총머리', unlock: gold(600), look: { style: 'ponytail' } },
  { slot: 'hair', id: 'twintails', name: '양갈래', unlock: gold(600), look: { style: 'twintails', hair: '#8a5630' } },
  { slot: 'hair', id: 'bolt', name: '번개 머리', unlock: bosses(150), look: { style: 'bolt', hair: '#59c8ff' } },

  { slot: 'face', id: 'bareFace', name: '맨얼굴', unlock: free, look: {} },
  { slot: 'face', id: 'bandage', name: '반창고', unlock: gold(300), look: { face: 'bandage' } },
  { slot: 'face', id: 'glasses', name: '동그란 안경', unlock: gold(700), look: { face: 'glasses' } },
  { slot: 'face', id: 'shades', name: '선글라스', unlock: gold(1500), look: { face: 'shades' } },
  { slot: 'face', id: 'moustache', name: '콧수염', unlock: bosses(60), look: { face: 'moustache' } },
  { slot: 'face', id: 'goggles', name: '비행 고글', unlock: timed(LAP, 180), look: { face: 'goggles' } },
  { slot: 'face', id: 'magnifier', name: '돋보기 안경', unlock: dexShare(40), look: { face: 'magnifier' } },

  { slot: 'back', id: 'bareBack', name: '맨등', unlock: free, look: {} },
  { slot: 'back', id: 'bag', name: '책가방', unlock: gold(800), look: { back: { id: 'bag', color: '#e8653a' } } },
  { slot: 'back', id: 'redCape', name: '빨간 망토', unlock: gold(1500), look: { back: { id: 'cape', color: '#e84a5f' } } },
  { slot: 'back', id: 'wings', name: '종이 날개', unlock: gold(3000), look: { back: { id: 'wings', color: '#ffffff' } } },
  { slot: 'back', id: 'jetpack', name: '제트팩', unlock: bosses(200), look: { back: { id: 'jetpack', color: '#e6ebf2' } } },
  { slot: 'back', id: 'goldCape', name: '금빛 망토', unlock: timed(TWO_LAPS, 390), look: { back: { id: 'cape', color: '#f0b21c' } } },
  { slot: 'back', id: 'dexBag', name: '도감 배낭', unlock: dexShare(100), look: { back: { id: 'dexBag', color: '#3f9e6b' } } },
];
