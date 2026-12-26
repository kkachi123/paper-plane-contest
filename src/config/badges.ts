/** 스킬과 강화의 아이콘: 그림(game/view/badgeArts.ts)의 이름과 바탕색. 바탕색은 종류를 나타낸다. 아이템(item)은 풍선 안에 그림만 쓴다. */
export interface BadgeDef {
  art: string;
  color: string;
}

const colors = { attack: '#ff8a5c', shot: '#ffcf3f', helper: '#9b7cf0', life: '#5cc28d', growth: '#58b7e6', fusion: '#3b4a86', item: '#ffffff' } as const;

const badge = (art: string, kind: keyof typeof colors): BadgeDef => ({ art, color: colors[kind] });

export const badges = {
  flame: badge('flame', 'attack'),
  rapid: badge('rapid', 'attack'),
  fan: badge('fan', 'shot'),
  pierce: badge('pierce', 'shot'),
  split: badge('split', 'shot'),
  orbit: badge('orbit', 'helper'),
  missile: badge('missile', 'helper'),
  ice: badge('ice', 'shot'),
  lightning: badge('lightning', 'helper'),
  boomerang: badge('boomerang', 'helper'),
  tornado: badge('tornado', 'helper'),
  storm: badge('storm', 'fusion'),
  thunderSpear: badge('thunderSpear', 'fusion'),
  snowBurst: badge('snowBurst', 'fusion'),
  squadron: badge('squadron', 'fusion'),
  typhoon: badge('typhoon', 'fusion'),
  crispPaper: badge('crispPaper', 'attack'),
  rubberBand: badge('rubberBand', 'attack'),
  thickPaper: badge('thickPaper', 'life'),
  magnet: badge('magnet', 'shot'),
  book: badge('book', 'growth'),
  boost: badge('boost', 'item'),
  shield: badge('shield', 'item'),
  firework: badge('firework', 'item'),
  twins: badge('twins', 'item'),
  clock: badge('clock', 'item'),
  bandage: badge('bandage', 'item'),
} as const;
