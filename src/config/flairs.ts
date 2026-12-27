/** 비행기에서 떨어져 나와 뒤로 흩날리는 조각. */
export interface DustDef {
  kind: 'flare' | 'puff' | 'scrap';
  colors: readonly string[];
  perSec: number;
  size: number;
}

/** 능력을 키운 비행기의 겉모습. 규칙에는 영향이 없다. 적지 않은 것은 평소 모습 그대로다. */
export interface FlairDef {
  /** 로켓 불꽃의 크기 배율과 색 */
  flame?: { scale: number; color?: string; core?: string };
  /** 날개 끝 비행운의 굵기와 길이 배율, 색 */
  trail?: { width: number; long: number; color: string };
  /** 비행기 밑에서 은은하게 숨 쉬는 빛의 색 */
  glow?: string;
  dust?: DustDef;
  /** 폭발탄이 터질 때 더 튀는 불꽃과 연기 수 */
  embers?: number;
  /** 출발할 때 색종이를 뿌린다 */
  party?: boolean;
}

/** 로켓 돌진을 하는 동안 고른 비행기의 겉모습 위에 덮는 것 */
export const boostFlair: FlairDef = { flame: { scale: 4.2, color: '#ff8a1f', core: '#fff2b0' }, trail: { width: 5, long: 3, color: '#ffb13d' }, glow: '#ffb13d' };

/** 조각이 흩날리는 범위와 빠르기(px, px/s) */
export const dust = { behind: 16, spreadX: 34, driftX: 50, speed: 150, sec: 0.75 } as const;

/** 은은한 빛의 반지름(px), 세기, 숨 쉬는 빠르기 */
export const glow = { r: 66, alpha: 0.55, breath: 0.14, speed: 3 } as const;

/** 능력을 키운 순간의 연출. 달아오르는 시간, 빛이 걷히는 시간, 제 크기로 돌아오는 시간, 외형을 따로 골랐을 때 키운 비행기를 보여 주는 시간(초) */
export const raise = { chargeSec: 0.2, fadeSec: 0.35, settleSec: 0.55, showSec: 1.6, squeeze: 0.16, grow: 0.38, starGrow: 1.3, glow: 95, ring: 100, stars: 14, starSize: 8, speed: 330, grandMul: 1.7, colors: ['#ffe07a', '#ffffff', '#ffc62e'] } as const;

/** 폭발에 덧붙는 불꽃과 연기의 색 */
export const ember = { fire: ['#ff9a2e', '#ffd23f', '#ff5a1f'], smoke: '#5b6474', size: 15, sec: 0.6 } as const;
