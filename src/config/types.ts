/** 설정 데이터의 형태. 수치와 콘텐츠 목록은 모두 이 타입을 따르는 config 파일에만 둔다. */

export interface WorldDef {
  width: number;
  /** 화면 비율에 따라 논리 높이가 이 범위에서 정해진다 */
  minHeight: number;
  maxHeight: number;
  /** 앞으로 나는 속도(px/s) */
  flySpeed: number;
  /** 기록 1m에 해당하는 거리(px) */
  pxPerMeter: number;
  /** 한 프레임 최대 시간(초). 기기가 멈칫해도 순간이동하지 않게 한다. */
  maxDt: number;
}

export interface PlayerDef {
  maxHp: number;
  invincibleSec: number;
  /** 피격 판정 반경 */
  radius: number;
  /** 화면 높이 대비 기체의 시작 세로 위치(0~1) */
  yRatio: number;
  /** 손가락 이동량 대비 기체 이동 배율 */
  dragSensitivity: number;
  /** 세로 이동 배율(가로 대비). 0이면 좌우로만 움직인다 */
  verticalSensitivity: number;
  /** 기체가 올라갈 수 있는 가장 높은 위치(화면 높이 대비 0~1) */
  moveTopRatio: number;
  /** 화면 아래 끝 여백 */
  bottomPadding: number;
  /** 좌우 화면 끝 여백 */
  edgePadding: number;
}

export interface WeaponDef {
  /** 초당 발사 수 */
  fireRate: number;
  bulletSpeed: number;
  damage: number;
  bulletRadius: number;
  /** 기체 앞쪽 발사 위치 */
  muzzleOffsetY: number;
  shape: string;
}

/** 적이 쏘는 탄. */
export interface EnemyGunDef {
  /** 발사 간격(초) */
  interval: number;
  bulletSpeed: number;
  damage: number;
  radius: number;
  shape: string;
  /** 등장 후 첫 발까지 기다리는 시간(초) */
  warmupSec: number;
}

export interface EnemyDef {
  id: string;
  hp: number;
  speed: number;
  radius: number;
  /** 처치하면 얻는 경험치 */
  xp: number;
  contactDamage: number;
  /** MovePatternRegistry에 등록된 이동 패턴 id */
  move: string;
  /** 이동 패턴에 넘기는 값(진폭, 멈출 높이 등) */
  moveParams: Record<string, number>;
  /** 모형 id(stage/enemyModels.ts) */
  shape: string;
  /** 처치 때 흩날리는 조각 색 */
  scrapColor: string;
  gun?: EnemyGunDef;
  /** 위쪽에 머물며 아래로 지나가지 않는 적(쓰러뜨려야 사라짐). 동시에 머무는 수에 상한이 걸린다 */
  holds?: boolean;
  /** 엘리트면 빨간 테두리를 두르고, 몸통 충돌로 사라지지 않는다 */
  elite?: boolean;
}

/** 엘리트: 새 클래스 없이 기존 적 데이터에 배율만 덧씌운다. */
export interface EliteDef {
  id: string;
  /** 바탕이 되는 적 id */
  base: string;
  hpMul: number;
  radiusMul: number;
  xpMul: number;
  /** 바탕 적의 이동 대신 쓸 이동(엘리트는 아래로 지나가지 않게) */
  move: string;
  moveParams: Record<string, number>;
}

/** 난이도 구간. fromSec부터 다음 구간 전까지 적용된다. */
export interface SpawnPhase {
  fromSec: number;
  /** 생성 간격(초) */
  interval: number;
  hpMul: number;
  speedMul: number;
  /** 등장 적과 뽑힐 비중 */
  weights: Record<string, number>;
  /** 이 구간에 나오는 엘리트 id 목록 */
  elites: string[];
  /** 엘리트 등장 주기(초). 0이면 나오지 않음 */
  eliteEverySec: number;
}

/** 적이 멀리서 나타나 판까지 다가오는 구간. */
export interface ApproachDef {
  /** 나타나는 거리(판 위쪽 끝 기준) */
  depth: number;
  speed: number;
  /** 판에 가까워지며 원래 속도로 느려지는 거리 */
  slowZone: number;
}

export interface SpawnDef {
  approach: ApproachDef;
  phases: SpawnPhase[];
  /** 마지막 구간에서 everySec마다 적 체력에 hpMul을 누적해서 곱한다 */
  late: { everySec: number; hpMul: number };
  /** 조절용 전체 배율: 생성 간격 */
  intervalScale: number;
  /** 조절용 전체 배율: 적 체력 */
  hpScale: number;
  /** 화면 좌우 끝에서 이만큼 안쪽에 생성 */
  edgePadding: number;
  /** 위쪽에 머무는 적(포탑, 엘리트)이 동시에 있을 수 있는 최대 수 */
  maxHolders: number;
}

export interface LevelDef {
  /** 레벨 2까지 필요한 경험치 */
  firstXp: number;
  /** 다음 레벨마다 필요 경험치에 곱하는 값 */
  growth: number;
  /** 레벨업 때 제시하는 스킬 수 */
  offerCount: number;
  /** 카드가 뜬 뒤 탭을 받기 시작할 때까지(초). 드래그 중 실수로 고르는 것을 막는다 */
  pickDelaySec: number;
  /** 고른 뒤 캐릭터가 알겠다는 표정을 보여 주는 시간(초) */
  decidedSec: number;
}

export type SkillType = 'stat' | 'projectile' | 'weapon' | 'survival';

/** 스킬 데이터. kind는 SkillRegistry에 등록된 구현 id. */
export interface SkillDef {
  id: string;
  kind: string;
  type: SkillType;
  name: string;
  /** 단계당 효과 설명 */
  desc: string;
  maxLevel: number;
  params: Record<string, number | string>;
}

/** 탄 모양. */
export interface ShotDef {
  color: string;
  core: string;
  /** 그려지는 최소 반지름 */
  minSize: number;
  /** 진행 방향으로 늘어나는 비율 */
  stretch: number;
  glow: number;
}

/** 비행기 진화 한 단계. */
export interface EvolutionStage {
  name: string;
  /** 비행기 모형 id(config/planes.ts) */
  plane: string;
}

export interface EvolutionDef {
  /** 몇 레벨마다 진화하는지 */
  everyLevels: number;
  /** 진화할 때마다 더해지는 탄 피해 배율 */
  damagePerStage: number;
  stages: EvolutionStage[];
}

export interface HitDef {
  /** 맞은 적이 하얗게 번쩍이는 시간(초) */
  enemyFlashSec: number;
  /** 무적 중 기체가 깜빡이는 주기(초) */
  playerBlinkSec: number;
}

/** 처치·명중 효과의 양. */
export interface FxDef {
  scraps: number;
  eliteScraps: number;
  sparks: number;
  spark: string;
  smoke: string;
  paper: string;
  /** 화면 흔들림이 잦아드는 속도(1초에 줄어드는 양) */
  shakeFade: number;
  eliteShake: number;
  hitShake: number;
}

/** 시작 연출(던지기)과 추락 연출의 시간(초). */
export interface IntroDef {
  /** 던지는 손에서 비행기가 떠나는 때 */
  releaseSec: number;
  /** 조작을 넘겨받는 때 */
  flySec: number;
  crashSec: number;
}

export interface ThemeDef {
  font: string;
  navy: string;
  white: string;
  sky: string;
  coral: string;
  gold: string;
  /** 흰 판 위 보조 글자 */
  muted: string;
  /** 비어 있는 막대, 하트 */
  empty: string;
  /** 레벨업 카드 뒤를 덮는 어둠의 정도(0~1) */
  dim: number;
  resultDim: number;
  /** 어둡게 덮는 막의 색 */
  curtain: string;
}

export interface GameConfig {
  world: WorldDef;
  player: PlayerDef;
  weapon: WeaponDef;
  enemies: Record<string, EnemyDef>;
  elites: Record<string, EliteDef>;
  spawn: SpawnDef;
  level: LevelDef;
  evolution: EvolutionDef;
  skills: SkillDef[];
  shots: Record<string, ShotDef>;
  hit: HitDef;
  fx: FxDef;
  intro: IntroDef;
  theme: ThemeDef;
}
