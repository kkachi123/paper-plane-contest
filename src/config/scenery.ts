export type PropKind = 'tree' | 'bush' | 'flower' | 'pine' | 'snowPine' | 'rock' | 'peak' | 'island' | 'tent' | 'flag' | 'crowd' | 'planet' | 'ringPlanet' | 'star';

/** 풍경 구간 하나. 새 풍경은 항목만 추가하면 된다. */
export interface BiomeDef {
  name: string;
  ground: string;
  groundAlt: string;
  shore: string;
  water: string;
  sky: string;
  /** 물길 너비(px). 화면보다 넓으면 바다가 된다 */
  riverWidth: number;
  /** 땅의 굴곡 */
  hill: number;
  /** 구름의 짙기(0~1) */
  cloud: number;
  /** 한 칸에 놓을 물체 수와 종류별 비중 */
  density: number;
  props: Partial<Record<PropKind, number>>;
}

/** 순서대로 지나고, 끝나면 지구를 한 바퀴 돌아 처음(대회장)으로 이어진다. */
export const biomes: BiomeDef[] = [
  {
    name: '대회장', ground: '#6fb255', groundAlt: '#9acb66', shore: '#e5d7a0', water: '#4aa9d2', sky: '#bfe4f5',
    riverWidth: 44, hill: 5, cloud: 0.88, density: 9, props: { flag: 5, tent: 3, crowd: 4, bush: 2 },
  },
  {
    name: '들판', ground: '#5fa04c', groundAlt: '#86bd58', shore: '#d9cf97', water: '#3d9ac6', sky: '#bfe2ec',
    riverWidth: 52, hill: 12, cloud: 0.88, density: 11, props: { tree: 4, bush: 3, flower: 6 },
  },
  {
    name: '숲', ground: '#2f7449', groundAlt: '#418a52', shore: '#a9b07a', water: '#2a84a6', sky: '#a9d3d0',
    riverWidth: 40, hill: 24, cloud: 0.75, density: 24, props: { pine: 8, tree: 3, rock: 1 },
  },
  {
    name: '바다', ground: '#e2d3a0', groundAlt: '#ecdfb4', shore: '#bfe8e2', water: '#1d86b4', sky: '#a5dcf0',
    riverWidth: 1700, hill: 6, cloud: 0.9, density: 2.2, props: { island: 3, rock: 2 },
  },
  {
    name: '노을 설산', ground: '#93a9d2', groundAlt: '#e3bfc6', shore: '#cfdcee', water: '#5b93c4', sky: '#f2c3b4',
    riverWidth: 34, hill: 38, cloud: 0.85, density: 11, props: { snowPine: 6, peak: 2, rock: 2 },
  },
  {
    name: '우주', ground: '#33286f', groundAlt: '#56409c', shore: '#8f78dc', water: '#7ce0f2', sky: '#1a1546',
    riverWidth: 30, hill: 30, cloud: 0.0, density: 7, props: { star: 7, planet: 1.6, ringPlanet: 0.8, rock: 2 },
  },
];

export const scenery = {
  biomeLength: 1700,
  /** 다음 풍경으로 섞이는 구간 길이 */
  blend: 420,
  /** 물체를 배치하는 칸 높이와 가로 범위 */
  cellH: 60,
  xMin: -520,
  xMax: 880,
  cloudCellH: 300,
  cloudSpeedMul: 1.45,
  /** 물체를 비워 둘 발사대 주변 거리 */
  clearAround: 110,
} as const;
