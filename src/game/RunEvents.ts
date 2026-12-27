import type { GroupDef } from '../config/groups.js';
import type { SkillDef, SplashStyle } from '../config/types.js';
import type { Vec2 } from '../core/math.js';
import type { DexEntry } from './dex/dexPages.js';
import type { Enemy } from './entities/Enemy.js';
import type { ItemDef } from '../config/items.js';
import type { Projectile, ProjectileSpec } from './entities/Projectile.js';

/** 한 판 동안 시스템끼리 주고받는 이벤트. 소리와 연출도 여기에 귀를 기울인다. */
export interface RunEvents {
  enemyKilled: { enemy: Enemy };
  enemyEscaped: { enemy: Enemy };
  /** 기체가 쏨. from은 기체의 위치(살아 있는 참조), volley는 이번에 쏜 탄들 */
  shotFired: { from: Vec2; shape: string; volley: readonly ProjectileSpec[] };
  /** 기체 탄이 적에게 맞음(분열탄 같은 명중 효과가 구독) */
  projectileHit: { projectile: Projectile; enemy: Enemy };
  /** 기체 탄이 적에게 맞아 힘을 다함. 피해를 준 뒤이며, 듣는 쪽이 다시 날릴 수 있다 */
  projectileSpent: { projectile: Projectile; enemy: Enemy };
  playerHit: { hp: number; cause: string };
  playerDied: { cause: string };
  levelUp: { level: number };
  goldGained: { amount: number; x: number; y: number };
  /** 스킬을 고르고 질주를 시작함 */
  dashed: { sec: number };
  /** 비행기에 부품이 덧붙음. parts는 지금까지 붙은 수 */
  planeEvolved: { parts: number };
  /** sec초 동안 다치지 않는 보호막이 생김 */
  shielded: { sec: number };
  bombFired: Record<string, never>;
  /** 폭발탄이 터짐 */
  exploded: { x: number; y: number; radius: number };
  /** 맞은 순간 바람이 둘레의 탄을 날려 보냄 */
  gusted: { x: number; y: number; reach: number };
  /** 질주 끝에 충격파가 퍼짐 */
  dashWaved: { x: number; y: number; reach: number };
  /** 아이템 풍선이 내려오기 시작함 */
  itemAppeared: object;
  itemTaken: { def: ItemDef; x: number; y: number };
  /** 아이템으로 돌진을 시작함 */
  surged: { sec: number };
  /** 기세가 한 단계 오름. top이면 가장 높은 단계, color는 그 단계의 색 */
  momentumRaised: { stage: number; top: boolean; color: string };
  /** 맞아서 눈에 띄게 느려짐 */
  momentumBroken: object;
  /** 떼 하나를 모두 잡음. 자리는 마지막 적이 있던 곳 */
  squadSwept: { x: number; y: number; size: number };
  /** 번개가 이 자리들을 차례로 이음 */
  zapped: { path: readonly Vec2[] };
  /** 눈꽃이 터진 자리 */
  frosted: Vec2;
  /** 우박이나 물풍선이 터지거나 비가 적에게 튐. style은 config/effects.ts의 splashes에 적은 모습 */
  splashed: { x: number; y: number; reach: number; style: SplashStyle };
  /** 집중 사격으로 같은 적을 이어서 맞힘. ratio는 다 쌓인 정도(0~1) */
  focused: { enemy: Enemy; ratio: number };
  /** 칼을 휘두름 */
  swung: object;
  /** 눈보라가 sec초 동안 화면을 덮음 */
  blizzarded: { sec: number };
  /** 이번 판에 처음 배운 스킬 */
  skillLearned: { def: SkillDef };
  /** 도감에 새로 등록됨 */
  dexAdded: { entry: DexEntry };
  /** 다섯 칸을 한 분류로 채워 천하제일 기술을 얻음 */
  ultimateGained: { group: GroupDef };
  /** 천하제일 기술이 나감 */
  ultimateUnleashed: object;
  /** 분류 점수가 차서 빌드 스킬이 켜지거나 한 단계 오름 */
  buildRaised: { group: GroupDef; stage: number };
  /** 쓰러졌다가 다시 일어남 */
  revived: { x: number; y: number };
  /** 방패가 공격을 대신 막음 */
  guarded: { x: number; y: number };
  /** 폭죽이 화면을 휩쓺 */
  fireworked: object;
  /** 던져진 비행기의 조작을 넘겨받음 */
  departed: object;
  /** 보스가 곧 나타남. 거리 진행이 멈춘다 */
  bossWarned: object;
  /** 예고가 끝나고 보스가 날아 들어옴 */
  bossArrived: object;
  bossDefeated: object;
  /** 새 풍경에 들어섬. home이면 지구를 한 바퀴 돌아 출발 풍경으로 온 것 */
  biomeEntered: { name: string; home: boolean };
}
