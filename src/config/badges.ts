/** 스킬과 강화, 비행기 능력의 아이콘: 그림(game/view/badgeArts.ts)의 이름과 바탕색. 바탕색은 스킬의 분류나 강화의 종류를 나타낸다. 아이템(item)은 풍선 안에 그림만 쓴다. */
export interface BadgeDef {
  art: string;
  color: string;
}

const colors = { attack: '#ff8a5c', shot: '#ffcf3f', weather: '#58b7e6', gear: '#9b7cf0', life: '#5cc28d', growth: '#58b7e6', build: '#3b4a86', ultimate: '#8a2f6b', item: '#ffffff' } as const;

const badge = (art: string, kind: keyof typeof colors): BadgeDef => ({ art, color: colors[kind] });

export const badges = {
  flame: badge('flame', 'attack'),
  rapid: badge('rapid', 'shot'),
  heavy: badge('heavy', 'shot'),
  pierce: badge('pierce', 'shot'),
  split: badge('split', 'shot'),
  orbit: badge('orbit', 'gear'),
  missile: badge('missile', 'gear'),
  ice: badge('ice', 'weather'),
  lightning: badge('lightning', 'weather'),
  boomerang: badge('boomerang', 'gear'),
  tornado: badge('tornado', 'weather'),
  focus: badge('focus', 'build'),
  snowBurst: badge('snowBurst', 'build'),
  squadron: badge('squadron', 'build'),
  ricochet: badge('ricochet', 'shot'),
  hail: badge('hail', 'weather'),
  rainCloud: badge('rainCloud', 'weather'),
  paperBlade: badge('paperBlade', 'gear'),
  waterBalloon: badge('waterBalloon', 'gear'),
  paperFleet: badge('paperFleet', 'ultimate'),
  blizzard: badge('blizzard', 'ultimate'),
  greatSword: badge('greatSword', 'ultimate'),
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
  cards: badge('cards', 'growth'),
  sturdy: badge('sturdy', 'life'),
  dash: badge('dash', 'attack'),
  bomb: badge('bomb', 'gear'),
  revive: badge('revive', 'shot'),
  allRound: badge('allRound', 'ultimate'),
} as const;
