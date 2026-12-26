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
  /** 날개 끝 비행운의 굵기 배율과 색 */
  trail?: { width: number; color: string };
  dust?: DustDef;
  /** 폭발탄이 터질 때 더 튀는 불꽃과 연기 수 */
  embers?: number;
  /** 출발할 때 색종이를 뿌린다 */
  party?: boolean;
}

/** 조각이 흩날리는 범위와 빠르기(px, px/s) */
export const dust = { behind: 16, spreadX: 34, driftX: 50, speed: 150, sec: 0.75 } as const;

/** 폭발에 덧붙는 불꽃과 연기의 색 */
export const ember = { fire: ['#ff9a2e', '#ffd23f', '#ff5a1f'], smoke: '#5b6474', size: 15, sec: 0.6 } as const;
