import type { Growth } from '../core/math.js';
import type { GroupDef } from './groups.js';
import type { MomentumDef } from './momentum.js';
import type { SquadRuleDef } from './squads.js';
import type { ItemDef, ItemRuleDef } from './items.js';
import type { PlanePartDef } from './planeParts.js';
/** 설정 데이터의 형태. 수치와 콘텐츠 목록은 모두 이 타입을 따르는 config 파일에만 둔다. */
import type { SoundConfig } from '../core/audio/IAudio.js';
import type { BadgeDef } from './badges.js';
import type { MusicConfig } from '../core/audio/IMusic.js';
import type { HapticsConfig } from '../core/haptics/Haptics.js';
import type { StatKey } from '../game/PlayerStats.js';

export interface WorldDef {
  width: number;
  /** 화면 비율에 따라 논리 높이가 이 범위에서 정해진다 */
  minHeight: number;
  maxHeight: number;
  /** 앞으로 나는 속도(px/s) */
  flySpeed: number;
  /** 일시정지에서 돌아올 때 세는 시간(초) */
  countdownSec: number;
  /** 기록 1m에 해당하는 거리(px) */
  pxPerMeter: number;
  /** 한 프레임 최대 시간(초). 기기가 멈칫해도 순간이동하지 않게 한다. */
  maxDt: number;
}

/** 나는 속도가 오르는 방식. */
export interface CruiseDef {
  /** 레벨마다 더해지는 비율 */
  perLevel: number;
  /** 스킬을 고른 직후의 질주: 시간(초)과 시작할 때의 배율 */
  dash: { sec: number; boost: number };
  /** 돌진이 끝날 때 제 속도로 돌아오는 시간(초) */
  settleSec: number;
  /** 바람 줄기의 세기(0~1): 부품마다, 질주할 때 */
  wind: { perPart: number; dash: number };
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

/** 쏜 뒤에 탄이 나는 법. */
export interface ShotFlightDef {
  /** ShotFlightRegistry에 등록된 id */
  kind: string;
  params: Record<string, number>;
  /** 새로 퍼지는 탄의 모양. 없으면 원래 탄과 같다 */
  shape?: string;
}

/** 적이 쏘는 탄. */
export interface EnemyGunDef {
  /** 탄이 퍼지는 모양 id(ShotPatternRegistry) */
  pattern: string;
  /** 모양에 넘기는 값(발 수, 벌어지는 각도 등) */
  params: Record<string, number>;
  /** 쏜 뒤에 탄이 나는 법. 없으면 곧게 난다 */
  flight?: ShotFlightDef;
  /** 한 번 쏠 때 잇달아 쏘는 횟수와 간격(초). 없으면 한 번 */
  burst?: { count: number; gapSec: number };
  /** 발사 간격(초) */
  interval: number;
  bulletSpeed: number;
  damage: number;
  radius: number;
  shape: string;
  /** 등장 후 첫 발까지 기다리는 시간(초) */
  warmupSec: number;
}

/** 강화 연출의 종류. 그리는 법은 game/enhance에 종류별로 있다. */
export type ShowKind = 'fold' | 'hammer' | 'parts' | 'fusion';

/** 강화 한 단계: 처음 성공 확률(0~1), 가격, 연출, 이 단계에서 오르는 양. */
export interface UpgradeStep {
  chance: number;
  cost: number;
  show: ShowKind;
  gain: number;
}

/** 실패를 달래는 규칙. */
export interface EnhanceRule {
  /** 실패할 때마다 더해지는 확률(처음 확률의 비율) */
  failBonus: number;
  /** 이 값을 처음 확률로 나눈 횟수째에는 반드시 성공한다 */
  sureAfter: number;
}

/** 판이 끝난 뒤 골드로 하는 영구 강화. 단계 수는 steps의 길이다. */
export interface UpgradeDef {
  id: string;
  badge: BadgeDef;
  name: string;
  /** 오르는 능력의 이름과, 값을 적는 법(+30% 또는 +3) */
  effect: string;
  unit: 'percent' | 'count';
  stat: StatKey;
  steps: readonly UpgradeStep[];
}

export interface GoldDef {
  /** 조절용 전체 배율 */
  scale: number;
}

/** 적의 역할. 난이도 표는 역할만 알고, 실제 적은 풍경의 출연표(EncounterDef)가 정한다. */
export type EnemyRole = 'rusher' | 'weaver' | 'gunner';

/** 적의 등급. 효과, 응원, 충돌 처리가 이 값으로 갈린다. */
export type EnemyTier = 'normal' | 'elite' | 'boss';

export interface EnemyDef {
  id: string;
  /** 보스 등장과 플레이 기록에 나오는 이름 */
  name: string;
  hp: number;
  speed: number;
  radius: number;
  /** 처치하면 얻는 경험치 */
  xp: number;
  /** 처치하면 얻는 골드 */
  gold: number;
  contactDamage: number;
  /** MovePatternRegistry에 등록된 이동 패턴 id */
  move: string;
  /** 이동 패턴에 넘기는 값(진폭, 멈출 높이 등) */
  moveParams: Record<string, number>;
  /** 그림 id(stage/enemySprites.ts) */
  shape: string;
  /** 처치 때 흩날리는 조각 색 */
  scrapColor: string;
  /** 쏘는 적만 가진다. 여러 개면 switchSec마다 다음 공격으로 바꾼다 */
  guns?: EnemyGunDef[];
  /** 둘째 단계부터 더해져 가장 먼저 쓰는 공격(HeatStepDef.lateGuns) */
  lateGuns?: EnemyGunDef[];
  switchSec?: number;
  /** 위쪽에 머물며 아래로 지나가지 않는 적(쓰러뜨려야 사라짐). 동시에 머무는 수에 상한이 걸린다 */
  holds?: boolean;
  /** 없으면 normal. 엘리트와 보스는 몸통 충돌로 사라지지 않는다 */
  tier?: EnemyTier;
  /** 남은 체력 비율이 below 아래로 떨어지면 발사가 rate배 빨라진다 */
  rage?: { below: number; rate: number };
}

/** 풍경 하나의 출연표: 역할마다 나올 적과 마지막에 막아서는 보스. */
export interface EncounterDef {
  roles: Record<EnemyRole, string>;
  boss: string;
  /** 둘째 단계(config/heat)부터 이 맵에만 더 곱하는 세기. 처음에 만나는 쉬운 맵이 나중에 쉬어 가는 곳이 되지 않게 한다 */
  again?: Partial<HeatDef>;
}

/** 보스전 진행. */
export interface BossRuleDef {
  /** 예고가 뜬 뒤 보스가 나타날 때까지(초) */
  warnSec: number;
  /** 거리 진행이 멈추고 다시 붙는 빠르기(1초에 바뀌는 비율) */
  brake: number;
  /** 조절용 체력 배율 */
  hpScale: number;
  /** 몇 번째로 만나는지에 따른 체력. 어느 보스든 같은 거리에서는 똑같이 세고, 새로 나오는 보스는 늘 앞 보스보다 세다 */
  hpByTurn: Growth;
  /** 몇 번째로 만나는지에 따른 보상. 끝나면 처음부터 되풀이한다 */
  rewards: BossReward[];
  /** 여럿이 함께 나올 때 자리. 이 맵의 보스부터 차례로 선다 */
  together: BossSpot[];
}

export interface BossReward {
  xp: number;
  gold: number;
}

/** 보스 한 마리의 체력과 보상. */
export interface BossRank extends BossReward {
  hp: number;
}

/** 함께 나온 보스 하나의 자리. 서로 겹치지 않게 덜 흔들리고 높이를 달리한다. */
export interface BossSpot {
  /** 화면 너비에 대한 비율 */
  x: number;
  /** 버티는 높이에 더하는 값(px) */
  lift: number;
  swayMul: number;
  fireRateMul: number;
}

/** 멀리 갈수록 적이 거세지는 정도(배). */
export interface HeatDef {
  bulletSpeedMul: number;
  fireRateMul: number;
  /** 돌진이 잦아지는 정도 */
  chargeRateMul: number;
  /** 적이 움직이는 빠르기 */
  moveMul: number;
}

/** 한 단계의 규칙. */
export interface HeatStepDef extends HeatDef {
  /** 맵 끝에서 함께 나오는 보스 수 */
  bosses: number;
  /** 보스가 lateGuns를 쓰는지 */
  lateGuns: boolean;
}

export interface HeatRuleDef {
  /** 맵 몇 곳마다 한 단계씩 오르는지 */
  everyMaps: number;
  table: HeatStepDef[];
  /** 표가 끝난 뒤 한 단계마다 더하는 값과 넘지 않는 값 */
  beyond: HeatDef;
  cap: HeatDef;
}

/** 모든 적의 사격에 곱하는 조절용 배율. */
export interface EnemyFireDef {
  intervalScale: number;
  bulletSpeedScale: number;
  /** 쏘기 전에 기운을 모으는 시간(초). 잇달아 쏘는 공격에는 나오지 않는다 */
  chargeSec: number;
}

/** 엘리트: 새 클래스 없이 그 풍경의 적 데이터에 배율만 덧씌운다. */
export interface EliteDef {
  /** 이름 앞에 붙는 말 */
  title: string;
  hpMul: number;
  radiusMul: number;
  xpMul: number;
  goldMul: number;
  /** 바탕 적의 이동 대신 쓸 이동(엘리트는 아래로 지나가지 않게) */
  move: string;
  moveParams: Record<string, number>;
}

/** 난이도 구간. fromSec부터 다음 구간 전까지 적용된다. */
export interface SpawnPhase {
  fromSec: number;
  /** 생성 간격(초) */
  interval: number;
  speedMul: number;
  /** 역할마다 뽑힐 비중 */
  weights: Record<EnemyRole, number>;
  /** 이 구간에 엘리트로 나오는 역할 */
  elites: EnemyRole[];
  /** 엘리트 등장 주기(초). 0이면 나오지 않음 */
  eliteEverySec: number;
  /** 이 구간에서 위쪽에 머무는 적의 상한(엘리트는 예외). 전체 상한(maxHolders)과 비교해 작은 쪽을 쓴다 */
  maxHolders: number;
}

export interface SpawnDef {
  /** 시작하자마자 차례로 나오는 역할. 다 나오면 구간 표를 따른다 */
  opening: EnemyRole[];
  phases: SpawnPhase[];
  /** 몇 번째 맵인지에 따른 적 체력의 배율 */
  hpByMap: Growth;
  /** 조절용 전체 배율: 생성 간격 */
  intervalScale: number;
  /** 조절용 전체 배율: 적 체력 */
  hpScale: number;
  /** 조절용 전체 배율: 적 이동 속도 */
  speedScale: number;
  /** 머무는 적은 이 횟수만큼 자리를 뽑아 서로 가장 먼 곳에 세운다 */
  spreadTries: number;
  /** 화면 좌우 끝에서 이만큼 안쪽에 생성 */
  edgePadding: number;
  /** 위쪽에 머무는 적(포탑, 엘리트)이 동시에 있을 수 있는 최대 수 */
  maxHolders: number;
}

export interface LevelDef {
  /** 레벨 2까지 필요한 경험치 */
  firstXp: number;
  /** 레벨마다 필요 경험치에 더하는 값. 일정하게 늘어서 카드가 앞에 몰리지 않는다 */
  stepXp: number;
  /** 레벨업 때 제시하는 스킬 수 */
  offerCount: number;
  /** 카드가 뜬 뒤 탭을 받기 시작할 때까지(초). 드래그 중 실수로 고르는 것을 막는다 */
  pickDelaySec: number;
  /** 고른 뒤 캐릭터가 알겠다는 표정을 보여 주는 시간(초) */
  decidedSec: number;
}

/** 스킬이 어떻게 움직이는지. kind는 SkillRegistry에 등록된 구현 id. */
export interface BehaviorDef {
  id: string;
  kind: string;
  params: Record<string, number | string>;
}

/** 카드로 고르는 스킬. */
export interface SkillDef extends BehaviorDef {
  badge: BadgeDef;
  /** 분류의 id(config/groups.ts). 없으면 어느 분류에도 들지 않는다 */
  group?: string;
  name: string;
  /** 단계당 효과 설명 */
  desc: string;
  /** 끝이 없으면 Infinity */
  maxLevel: number;
  /** 칸을 쓰지 않는다 */
  slotless?: boolean;
}

export interface SkillRuleDef {
  slots: number;
  rerolls: number;
  /** 빌드 스킬이 한 단계 오르는 데 드는 분류 점수. 스킬 레벨 하나가 1점이다 */
  stagePoints: number;
  /** 천하제일 기술이 열리려면 모든 칸의 스킬이 이 레벨까지 올라야 한다 */
  ultimateLevel: number;
  /** 천하제일 기술이 열리려면 보스를 이만큼 이겨야 한다. 운이 좋아도 이보다 빨리 완성되지 않는다 */
  ultimateBosses: number;
}

/** 화면을 읽기 쉽게 맞추는 값. */
export interface StageDef {
  /** 배경을 옅게 덮는 정도(0~1). 클수록 적과 탄이 도드라진다 */
  veil: number;
  /** 적 탄을 판정보다 이만큼 크게 그린다 */
  dangerScale: number;
}

/** 탄 모양. */
export interface ShotDef {
  /** 진한 색과 밝은 색 */
  color: string;
  light: string;
  /** 크기 배율 */
  size: number;
  /** 꼬리 길이(px) */
  tail: number;
  /** 빛줄기 대신 그리는 물건(stage/figures). 내 탄에만 있다 */
  figure?: string;
  /** 멀리 가거나 옆으로 벌어질수록 옅어진다(look.mine). 줄지어 나가는 내 탄에 쓴다 */
  fades?: boolean;
  /** 머리 그림(stage/shotArts). 적의 탄에만 있다 */
  art?: string;
  /** 1px 날아가는 동안 도는 각도. 0이면 나는 쪽을 향한다 */
  spin?: number;
}

export interface EvolutionDef {
  /** 몇 레벨마다 부품이 붙는지 */
  everyLevels: number;
  /** 부품마다 더해지는 탄 피해 배율 */
  damagePerPart: number;
  /** 붙는 순서대로 */
  parts: PlanePartDef[];
}

export interface HitDef {
  /** 맞은 적이 하얗게 번쩍이는 시간(초) */
  enemyFlashSec: number;
  /** 무적 중 기체가 깜빡이는 주기(초) */
  playerBlinkSec: number;
  /** 깜빡일 때의 진하기(0~1). 위치를 놓치지 않게 완전히 사라지지는 않는다 */
  playerBlinkAlpha: number;
  /** 보스가 얼었을 때 느려지는 정도의 비율 */
  bossChill: number;
  /** 보스가 판에 들어선 뒤 자리를 잡느라 다치지 않는 시간(초) */
  bossEntrySec: number;
}

/** 처치·명중 효과의 양. */
export interface WaveDef {
  rings: number;
  streaks: number;
  color: string;
  shake: number;
}

/** 덩어리가 깨지며 둘레로 튀는 모습의 종류 */
export type SplashStyle = 'ice' | 'water' | 'rain';

/** 번짐과 고리, 튀는 조각. 크기는 터진 넓이의 배수다 */
export interface SplashDef {
  color: string;
  light: string;
  drops: number;
  dropSize: number;
  dropKind: 'scrap' | 'spark';
  sec: number;
  /** 적 위에 그린다. 적보다 작게 튀는 것은 아래에 깔면 보이지 않는다 */
  over?: boolean;
}

export interface FxDef {
  splashes: Record<SplashStyle, SplashDef>;
  /** 천하제일 기술이 나가는 순간과, 눈보라가 덮는 동안 */
  ultimate: { white: number; shake: number; ring: number; color: string };
  blizzard: { gapSec: number; flakes: number; flakeSize: number; streaks: number; speed: number; color: string };
  /** 등급마다 흩날리는 조각, 고리, 연기, 별의 수와 화면 흔들림 */
  kill: Record<EnemyTier, { scraps: number; rings: number; puffs: number; stars: number; shake: number }>;
  /** 보스를 쓰러뜨린 자리에서 잇달아 터지는 연출과 색종이 */
  bossBlast: { pops: number; gapSec: number; spread: number; white: number };
  confetti: { count: number; colors: readonly string[]; size: number; sec: number };
  /** 보스가 오고 있음을 알리는 붉은 가장자리: 세기, 횟수, 간격 */
  bossWarn: { edge: number; times: number; gapSec: number };
  bossArriveShake: number;
  hurt: { scraps: number; edge: number };
  /** 진화: 번지는 빛의 크기, 비행기를 감고 도는 별의 수와 시간(초) */
  evolve: { glow: number; swirl: number; swirlSec: number; rings: number; stars: number; white: number; shake: number };
  dash: { ring: number; streaks: number };
  /** 질주 보호막의 크기와 폭발(번짐, 고리, 연기, 별, 흔들림) */
  shield: number;
  blast: { puffs: number; stars: number; shake: number; white: number };
  /** 탄을 날려 보내는 바람과 질주 끝의 충격파: 고리 수, 사방으로 뻗는 줄기 수, 색, 흔들림 */
  gust: WaveDef;
  dashWave: WaveDef;
  item: { ring: number; stars: number; streaks: number };
  guard: WaveDef & { reach: number };
  revive: WaveDef & { reach: number; feathers: number; featherColors: readonly string[] };
  /** 번개 줄기의 굵기, 남는 시간, 맞은 자리의 번짐과 불꽃. edge는 밝은 땅에서도 보이게 감싸는 빛 */
  zap: { width: number; sec: number; glow: number; color: string; edge: string; sparks: number; sparkSpeed: number; sparkSec: number };
  /** 눈꽃이 터진 자리에 퍼졌다 녹는 눈꽃 무늬와 서리 김 */
  /** 집중 사격의 조준 고리: 적과의 간격, 굵기, 보이는 시간, 채우는 동안과 다 찼을 때의 색 */
  aim: { gap: number; width: number; sec: number; color: string; full: string };
  frost: { size: number; sec: number; color: string; mist: number };
  /** 기세가 오르고 꺾일 때. 고리와 바람은 단계가 높을수록 커지고 많아진다 */
  momentum: { ring: number; ringPerStage: number; streaks: number; streaksPerStage: number; smoke: number; smokeSize: number; smokeColor: string; smokeSec: number };
  surge: { gapSec: number; streaks: number; speed: number; size: number; sec: number; colors: readonly string[] };
  firework: { pops: number; gapSec: number; streaks: number; reach: number; white: number; shake: number; colors: readonly string[] };
  /** 동전이 흩어져 있는 시간과, 그 뒤 골드 표시로 빨려 드는 세기 */
  coinFly: { scatterSec: number; pull: number; reach: number };
  /** 가장자리 붉은빛, 하얀 번쩍임, 골드 숫자가 튀는 것이 잦아드는 속도 */
  edgeFade: number;
  whiteFade: number;
  goldPopFade: number;
  muzzle: { glow: number; flare: number; sec: number; ahead: number };
  hit: { max: number; glow: number; glowSec: number; ring: number; ringSec: number; streaks: number; streakSpeed: number; streakSize: number; streakSec: number; spread: number };
  busy: number;
  spark: string;
  smoke: string;
  paper: string;
  coin: string;
  /** 처치 한 번에 튀는 동전 그림의 최대 수 */
  maxCoins: number;
  /** 화면 흔들림이 잦아드는 속도(1초에 줄어드는 양) */
  shakeFade: number;
  hitShake: number;
}

/** 시작 연출(던지기)과 추락 연출의 시간(초). */
export interface IntroDef {
  /** 던지는 손에서 비행기가 떠나는 때 */
  releaseSec: number;
  /** 던진 자세를 유지하는 시간 */
  throwPoseSec: number;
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
  /** 흰 판 위에 적는 비행기 능력. 빨강은 적의 탄과 헷갈리므로 쓰지 않는다 */
  ability: string;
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
  elites: Record<EnemyRole, EliteDef>;
  encounters: Record<string, EncounterDef>;
  boss: BossRuleDef;
  heat: HeatRuleDef;
  enemyFire: EnemyFireDef;
  spawn: SpawnDef;
  level: LevelDef;
  evolution: EvolutionDef;
  upgrades: UpgradeDef[];
  enhanceRule: EnhanceRule;
  gold: GoldDef;
  skills: SkillDef[];
  groups: readonly GroupDef[];
  skillRule: SkillRuleDef;
  shots: Record<string, ShotDef>;
  hit: HitDef;
  fx: FxDef;
  cruise: CruiseDef;
  momentum: MomentumDef;
  squads: SquadRuleDef;
  items: readonly ItemDef[];
  itemRule: ItemRuleDef;
  stage: StageDef;
  intro: IntroDef;
  sound: SoundConfig;
  music: MusicConfig;
  haptics: HapticsConfig;
  theme: ThemeDef;
}
