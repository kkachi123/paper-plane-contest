/** 설정 데이터의 형태. 수치와 콘텐츠 목록은 모두 이 타입을 따르는 config 파일에만 둔다. */

export interface WorldDef {
  width: number;
  height: number;
  /** 배경 공책이 흘러가는 속도(px/s) */
  scrollSpeed: number;
  /** 한 프레임 최대 시간(초). 기기가 멈칫해도 순간이동하지 않게 한다. */
  maxDt: number;
}

export interface PlayerDef {
  maxHp: number;
  invincibleSec: number;
  /** 피격 판정 반경 */
  radius: number;
  /** 그려지는 크기(판정과 별개) */
  drawSize: number;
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
  shape: string;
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

export interface EnemyDef {
  id: string;
  hp: number;
  speed: number;
  radius: number;
  score: number;
  contactDamage: number;
  /** MovePatternRegistry에 등록된 이동 패턴 id */
  move: string;
  /** ShapeRegistry에 등록된 모양 id */
  shape: string;
}

export interface SpawnEntry {
  enemyId: string;
  weight: number;
  /** 이 시간(초)부터 등장 */
  fromSec: number;
}

export interface SpawnDef {
  startInterval: number;
  minInterval: number;
  /** startInterval에서 minInterval까지 줄어드는 데 걸리는 시간(초) */
  rampSec: number;
  /** 1분마다 적 체력에 더해지는 배율 */
  hpGrowthPerMin: number;
  /** 1분마다 적 속도에 더해지는 배율 */
  speedGrowthPerMin: number;
  /** 화면 좌우 끝에서 이만큼 안쪽에 생성 */
  edgePadding: number;
  table: SpawnEntry[];
}

export interface ScoreDef {
  /** 살아남은 1초당 점수 */
  perSecond: number;
}

export interface HitDef {
  /** 맞은 적이 하얗게 번쩍이는 시간(초) */
  enemyFlashSec: number;
  /** 무적 중 기체가 깜빡이는 주기(초) */
  playerBlinkSec: number;
  /** 깜빡일 때 기체의 투명도(0~1) */
  playerBlinkAlpha: number;
}

export interface ThemeDef {
  font: string;
  paper: string;
  rule: string;
  margin: string;
  ink: string;
  inkDark: string;
  pencil: string;
  pencilDark: string;
  red: string;
  white: string;
  overlay: string;
  ruleGap: number;
  marginX: number;
}

export interface GameConfig {
  world: WorldDef;
  player: PlayerDef;
  weapon: WeaponDef;
  enemies: Record<string, EnemyDef>;
  spawn: SpawnDef;
  score: ScoreDef;
  hit: HitDef;
  theme: ThemeDef;
}
