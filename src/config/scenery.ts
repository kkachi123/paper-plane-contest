export type PropKind = 'tree' | 'blossom' | 'bush' | 'flower' | 'pine' | 'snowPine' | 'rock' | 'peak' | 'island' | 'tent' | 'cone' | 'ball' | 'planet' | 'ringPlanet' | 'star';

/** 하늘에서 벌어지는 일. 그리는 법은 stage/weatherArts.ts에 종류별로 있다. */
export type WeatherKind = 'cloudShadow' | 'pollen' | 'moonlight' | 'firefly' | 'gloom' | 'rain' | 'snow' | 'milkyWay' | 'twinkle';

export interface WeatherDef {
  kind: WeatherKind;
  /** 맵의 시작과 끝에서의 세기(0~1). 다르면 앞으로 갈수록 서서히 바뀐다 */
  from: number;
  to: number;
}

/** 풍경 구간 하나. 새 풍경은 항목만 추가하면 된다. 적이 묻히지 않도록 밤도 중간 밝기까지만 어둡게 한다. */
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
  /** 물체를 물들이는 빛(밤)과 진하기 */
  tint?: { color: string; amount: number };
  weather: readonly WeatherDef[];
  /** 하늘에 뜬 것들의 그림자 진하기(0~1). 땅이 없는 우주는 0 */
  shadow: number;
}

/** 순서대로 지나고, 끝나면 지구를 한 바퀴 돌아 처음(운동장)으로 이어진다. */
export const biomes: BiomeDef[] = [
  // 맑은 운동회 날: 뭉게구름 그림자가 지나간다
  { id: 'playground', name: '운동장', music: 'playground', ground: '#f3dfae', groundAlt: '#ecd29a', shore: '#e6dcae', water: '#9fd3e6', riverWidth: -90, density: 0.8, props: { tent: 2, cone: 3, ball: 2 }, weather: [{ kind: 'cloudShadow', from: 0.8, to: 0.8 }], shadow: 1 },
  // 화창한 봄날: 꽃나무와 꽃밭, 떠다니는 꽃잎
  { id: 'field', name: '들판', music: 'field', ground: '#c3e29a', groundAlt: '#d5ecac', shore: '#f0e6b8', water: '#9fd9ee', riverWidth: 58, density: 3.4, props: { tree: 2, blossom: 3, bush: 2, flower: 11 }, weather: [{ kind: 'pollen', from: 1, to: 1 }], shadow: 1 },
  // 달밤: 부엉이의 시간
  { id: 'forest', name: '달밤의 숲', music: 'forest', ground: '#6f92ab', groundAlt: '#7b9fb5', shore: '#86a5b8', water: '#a9cbe6', riverWidth: 44, density: 4.6, props: { pine: 8, tree: 3, rock: 1 }, tint: { color: '#3d5f96', amount: 0.42 }, weather: [{ kind: 'moonlight', from: 1, to: 1 }, { kind: 'firefly', from: 1, to: 1 }], shadow: 1 },
  // 흐린 바다: 왕문어에게 다가갈수록 비바람이 세진다
  { id: 'sea', name: '비바람 바다', music: 'sea', ground: '#e2dcc3', groundAlt: '#e9e4d0', shore: '#cfe6e6', water: '#97bfd1', riverWidth: 1700, density: 0.7, props: { island: 3, rock: 2 }, weather: [{ kind: 'gloom', from: 0.1, to: 1 }, { kind: 'rain', from: 0.1, to: 1 }], shadow: 0.8 },
  // 흐린 겨울: 눈이 내린다
  { id: 'snow', name: '눈 내리는 설산', music: 'snow', ground: '#c5d1e4', groundAlt: '#d3dcec', shore: '#dfe7f3', water: '#a3c4e0', riverWidth: 38, density: 2.6, props: { snowPine: 6, peak: 2, rock: 2 }, weather: [{ kind: 'snow', from: 0.7, to: 1 }], shadow: 0.8 },
  // 짙은 남색 우주: 강 대신 은하수가 흐르고, 땅이 없어 그림자도 없다
  { id: 'space', name: '우주', music: 'space', ground: '#5561a0', groundAlt: '#5f6bab', shore: '#5561a0', water: '#5561a0', riverWidth: -90, density: 1.8, props: { star: 5, planet: 1.6, ringPlanet: 0.8 }, weather: [{ kind: 'milkyWay', from: 1, to: 1 }, { kind: 'twinkle', from: 1, to: 1 }], shadow: 0 },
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
