export type HairId = 'spiky' | 'bob' | 'buns' | 'short' | 'topknot' | 'afro' | 'blaze' | 'ponytail' | 'twintails' | 'bolt';
export type HatId = 'paper' | 'crown' | 'helmet' | 'explorer';
export type CutId = 'track' | 'taekwondo' | 'space' | 'dino' | 'vest';
export type FaceWearId = 'bandage' | 'glasses' | 'shades' | 'goggles' | 'moustache' | 'magnifier';
export type BackId = 'cape' | 'bag' | 'wings' | 'jetpack' | 'dexBag';

/** 옷차림. 캐릭터 하나의 색과 머리 모양. */
export interface Outfit {
  skin: string;
  hair: string;
  suit: string;
  /** 머리띠 색. 없으면 두르지 않는다 */
  band?: string;
  style: HairId;
  /** 옷 모양. 없으면 운동복 */
  cut?: CutId;
  /** 옷 장식(지퍼, 띠, 배)의 색 */
  stripe?: string;
  /** 머리띠 가운데 점 색 */
  mark?: string;
  hat?: HatId;
  face?: FaceWearId;
  back?: { id: BackId; color: string };
}

/** 주인공의 처음 옷차림: 빨간 머리띠와 파란 운동복. 코디(closet.ts)가 이 위에 덧입힌다. */
export const heroOutfit: Outfit = { skin: '#ffd9b8', hair: '#3a2b2a', suit: '#2f6fd0', band: '#ff3b4e', style: 'spiky', mark: '#ffffff' };

/** 운동장에 모인 아이들. 줄 수와 색 목록만 바꾸면 모습이 달라진다. */
export const crowd = {
  rows: 6,
  perRow: 7,
  /** 가로 자리 범위와 흐트러진 정도(px) */
  xMin: 16,
  xMax: 344,
  jitter: 9,
  sizeFar: 13.5,
  sizeNear: 17,
  /** 주인공 둘레에 비워 두는 크기(머리 반지름 배수) */
  heroGapX: 2.5,
  heroGapUp: 3.9,
  heroGapDown: 1.2,
  /** 눌렀다고 보는 크기와 말풍선을 띄우는 높이(머리 반지름 배수) */
  touchX: 1.15,
  touchUp: 3.5,
  speechUp: 4.1,
  skins: ['#ffd9b8', '#ffe3c8', '#f2bd92', '#c98d63'],
  hairs: ['#3a2b2a', '#5a3a28', '#23232e', '#8a5630'],
  suits: ['#ff8a5c', '#ffd046', '#5cc28d', '#a583e8', '#f0729c', '#58b7e6', '#ffffff'],
  bands: ['#ffffff', '#ffd046', '#5cc28d', '#58b7e6'],
  bandChance: 0.35,
  styles: ['bob', 'buns', 'short', 'spiky'] as const,
  /** 아이들이 접어 온 비행기와 종이 색 */
  planes: ['dart', 'glider'],
  papers: ['#ffe27a', '#ffb3c4', '#b5e6a8', '#a9d8f7', '#d3c1f7', '#ffcf9e'],
  /** 던지는 때가 조금씩 어긋나는 정도(초) */
  throwSpreadSec: 0.4,
  /** 던져진 비행기가 떠 있는 시간(초), 날아오르는 거리(px), 옆으로 흐르는 폭(px) */
  flySec: [0.9, 2.6],
  reach: [170, 560],
  drift: 70,
  /** 이만큼 날고 나면 힘이 빠져 떨어진다(수명 비율) */
  stallAt: 0.55,
  fallPx: 260,
} as const;
