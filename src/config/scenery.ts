export type PropKind = 'tree' | 'bush' | 'flower' | 'pine' | 'snowPine' | 'rock' | 'peak' | 'island' | 'tent' | 'cone' | 'ball' | 'planet' | 'ringPlanet' | 'star';

/** 풍경 구간 하나. 새 풍경은 항목만 추가하면 된다. 적이 묻히지 않도록 모두 밝고 옅은 색을 쓴다. */
export interface BiomeDef {
  /** 출연표(config/encounters.ts)를 찾는 이름 */
  id: string;
  name: string;
  /** 배경음(config/music.ts)의 이름 */
  music: string;
  ground: string;
  groundAlt: string;
  shore: string;
  water: string;
  /** 물길 너비(px). 화면보다 넓으면 바다, 0보다 작으면 물이 없다 */
  riverWidth: number;
  /** 한 칸에 놓을 물체 수와 종류별 비중 */
  density: number;
  props: Partial<Record<PropKind, number>>;
}

/** 순서대로 지나고, 끝나면 지구를 한 바퀴 돌아 처음(운동장)으로 이어진다. */
export const biomes: BiomeDef[] = [
  { id: 'playground', name: '운동장', music: 'playground', ground: '#ecd9ae', groundAlt: '#e3cc9a', shore: '#e6dcae', water: '#9fd3e6', riverWidth: -90, density: 0.8, props: { tent: 2, cone: 3, ball: 2 } },
  { id: 'field', name: '들판', music: 'field', ground: '#bfdc9c', groundAlt: '#cfe6ad', shore: '#e9e2b8', water: '#9fd3e6', riverWidth: 58, density: 2.6, props: { tree: 4, bush: 3, flower: 6 } },
  { id: 'forest', name: '숲', music: 'forest', ground: '#a3cda0', groundAlt: '#b2d8ac', shore: '#d3d9ab', water: '#93cbd8', riverWidth: 44, density: 4.6, props: { pine: 8, tree: 3, rock: 1 } },
  { id: 'sea', name: '바다', music: 'sea', ground: '#f0e4bd', groundAlt: '#f5ecce', shore: '#d8f0ea', water: '#9ed6ea', riverWidth: 1700, density: 0.7, props: { island: 3, rock: 2 } },
  { id: 'snow', name: '노을 설산', music: 'snow', ground: '#dfe3f3', groundAlt: '#f3dde0', shore: '#eef3fa', water: '#afcfe8', riverWidth: 38, density: 2.6, props: { snowPine: 6, peak: 2, rock: 2 } },
  { id: 'space', name: '우주', music: 'space', ground: '#a99fdc', groundAlt: '#b9aee6', shore: '#c9bdf0', water: '#c5ecf5', riverWidth: 34, density: 2.4, props: { star: 7, planet: 1.6, ringPlanet: 0.8 } },
];

export const scenery = {
  /** 풍경 하나의 길이(px). 끝에 닿으면 보스가 막아선다 */
  biomeLength: 5000,
  /** 다음 풍경으로 섞이는 구간 길이 */
  blend: 420,
  /** 물체를 배치하는 칸 높이와 가로 범위 */
  cellH: 60,
  xMin: -20,
  xMax: 380,
  /** 물길의 가운데와 굽이치는 폭 */
  riverMid: 180,
  /** 아이들이 서 있는 출발점 앞뒤에는 물체를 두지 않는다(px) */
  clearAhead: 1120,
  clearBehind: 120,
};

/** 운동장 바닥에 그리는 것들. 거리는 출발점(화면 아래 끝)에서 잰다(px). */
export const playground = {
  line: '#ffffff',
  /** 트랙: 안쪽 테두리와 바깥으로 이어지는 줄 */
  track: { from: -260, to: 860, inset: 34, laneGap: 13, lanes: 3, radius: 130, fill: '#e0a98a' },
  /** 만국기를 매단 줄의 거리 */
  bunting: [880, 1130, 1380],
  buntingColors: ['#ff8fa0', '#ffd76a', '#8fd6b0', '#93cdf2', '#c9b2f2'],
  school: { at: 960, wall: '#f7efe0', roof: '#d98f7c', window: '#bfe0ee', clock: '#ffffff' },
} as const;
