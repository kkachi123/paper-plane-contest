import type { SpawnDef } from '../src/config/types.js';

export type PropKind = 'tree' | 'bush' | 'flower' | 'pine' | 'snowPine' | 'rock' | 'peak' | 'island';

/** 풍경 구간 하나. 새 풍경은 항목만 추가하면 두 화면에 함께 나온다. */
export interface BiomeDef {
  name: string;
  ground: string;
  groundAlt: string;
  shore: string;
  water: string;
  sky: string;
  /** 물길 너비(px). 바다는 화면보다 넓다 */
  riverWidth: number;
  /** 2.5D에서 땅의 굴곡 */
  hill: number;
  /** 한 칸에 놓을 물체 수와 종류별 비중 */
  density: number;
  props: Partial<Record<PropKind, number>>;
}

export const biomes: BiomeDef[] = [
  {
    name: '들판', ground: '#5fa04c', groundAlt: '#86bd58', shore: '#d9cf97', water: '#3d9ac6', sky: '#bfe2ec',
    riverWidth: 52, hill: 12, density: 11, props: { tree: 4, bush: 3, flower: 6 },
  },
  {
    name: '숲', ground: '#2f7449', groundAlt: '#418a52', shore: '#a9b07a', water: '#2a84a6', sky: '#a9d3d0',
    riverWidth: 40, hill: 24, density: 24, props: { pine: 8, tree: 3, rock: 1 },
  },
  {
    name: '바다', ground: '#e2d3a0', groundAlt: '#ecdfb4', shore: '#bfe8e2', water: '#1d86b4', sky: '#a5dcf0',
    riverWidth: 1700, hill: 6, density: 2.2, props: { island: 3, rock: 2 },
  },
  {
    name: '노을 설산', ground: '#93a9d2', groundAlt: '#e3bfc6', shore: '#cfdcee', water: '#5b93c4', sky: '#f2c3b4',
    riverWidth: 34, hill: 38, density: 11, props: { snowPine: 6, peak: 2, rock: 2 },
  },
];

export const look = {
  /** 풍경이 흐르는 속도(px/s) */
  flySpeed: 110,
  pxPerMeter: 10,
  biomeLength: 1900,
  biomeBlend: 420,
  /** 풍경 물체를 배치하는 칸 높이, 가로 범위(2.5D는 화면보다 넓게 보인다) */
  cellH: 60,
  xMin: -520,
  xMax: 880,
  cloudCellH: 300,
  cloudSpeedMul: 1.45,
  /** 적이 나타나는 거리(판 위쪽 끝 기준)와 다가오는 속도 */
  approach: { depth: 640, speed: 520, slowZone: 220 },
  /** 탄이 판 밖으로 날아가며 옅어지는 거리 */
  shotMargin: { top: 320, side: 220 },
  launchSec: 1.1,
  playerRestRatio: 0.7,
  minHeight: 540,
  maxHeight: 800,
  maxAspect: 0.66,
  maxDpr: 2,
  fx: { scraps: 9, eliteScraps: 26, sparks: 3 },
  colors: {
    navy: '#1d3557',
    paperLight: '#ffffff',
    paperMid: '#dbe7f4',
    paperDark: '#a9bfd8',
    shot: '#ffb02e',
    missile: '#ff5d73',
    hostile: '#e4215c',
    orb: '#3fd0ff',
    elite: '#ff3b4e',
    ball: '#f6ecd6',
    ballDark: '#c4b08c',
    bug: '#3f63d6',
    bugWing: '#7f9bf5',
    eraser: '#ff94a8',
    eraserDark: '#d86a82',
    sleeve: '#2b5fc7',
  },
} as const;

/** 시안용 등장 표: 세 종류와 엘리트를 처음부터 모두 보여 준다. */
export const demoSpawn: SpawnDef = {
  phases: [
    {
      fromSec: 0, interval: 0.95, hpMul: 1, speedMul: 1.1,
      weights: { paperBall: 4, doodleBug: 3, eraserTurret: 1 },
      elites: ['elitePaperBall', 'eliteDoodleBug', 'eliteEraserTurret'], eliteEverySec: 9,
    },
  ],
  late: { everySec: 9999, hpMul: 1 },
  intervalScale: 1,
  hpScale: 1,
  edgePadding: 24,
  maxHolders: 3,
};

/** 시안에서 미리 달아 두는 스킬과 단계. */
export const demoSkills: Record<string, number> = { multi: 1, homing: 2, orbit: 2, power: 2 };
