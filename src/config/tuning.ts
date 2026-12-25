import type { TuningParam } from '../core/tuning/TuningParam.js';
import { scenery } from './scenery.js';
import type { GameConfig } from './types.js';

/** 첫 화면의 소리 버튼이 함께 켜고 끄는 수치 */
export const volumeParams = ['sound.volume', 'music.volume'];

type Bag = Record<string, unknown>;
const bag = (o: object): Bag => o as Bag;

/** 조절 패널에 노출할 수치 목록. 항목을 추가하면 패널에 자동으로 나타난다. */
export const createTuningParams = (c: GameConfig): TuningParam[] => {
  const P = bag(c.player);
  const W = bag(c.weapon);
  const S = bag(c.spawn);
  const L = bag(c.level);
  const V = bag(c.evolution);
  const F = bag(c.world);
  const boss = bag(c.boss);
  const fire = bag(c.enemyFire);
  const firstPhase = bag(c.spawn.phases[0].weights);
  const stage = bag(c.stage);
  const charge = bag(c.elites.rusher.moveParams);
  const land = bag(scenery);
  const sound = bag(c.sound);
  const music = bag(c.music);
  const haptics = bag(c.haptics);
  const gold = bag(c.gold);
  return [
    { id: 'sound.volume', group: '소리와 진동', label: '효과음 크기(0이면 끔)', min: 0, max: 1, step: 0.05, target: sound, key: 'volume', neutral: true },
    { id: 'music.volume', group: '소리와 진동', label: '배경음 크기(0이면 끔)', min: 0, max: 1, step: 0.05, target: music, key: 'volume', neutral: true },
    { id: 'haptics.strength', group: '소리와 진동', label: '진동 세기(0이면 끔, 아이폰은 지원 안 함)', min: 0, max: 2, step: 0.25, target: haptics, key: 'strength', neutral: true },
    { id: 'stage.veil', group: '화면', label: '배경 옅게 하기', min: 0, max: 0.8, step: 0.05, target: stage, key: 'veil', neutral: true },
    { id: 'stage.dangerScale', group: '화면', label: '적 탄 크기(보이는 것만)', min: 1, max: 2.5, step: 0.1, target: stage, key: 'dangerScale', neutral: true },
    { id: 'player.dragSensitivity', group: '조작', label: '드래그 감도(배)', min: 0.5, max: 2.5, step: 0.1, target: P, key: 'dragSensitivity' },
    { id: 'player.verticalSensitivity', group: '조작', label: '세로 이동 배율(0이면 좌우만)', min: 0, max: 1.5, step: 0.1, target: P, key: 'verticalSensitivity' },
    { id: 'player.moveTopRatio', group: '조작', label: '올라갈 수 있는 높이(위에서부터 비율)', min: 0.1, max: 0.85, step: 0.05, target: P, key: 'moveTopRatio' },
    { id: 'player.maxHp', group: '비행기', label: '최대 체력', min: 1, max: 10, step: 1, target: P, key: 'maxHp' },
    { id: 'player.invincibleSec', group: '비행기', label: '피격 후 무적(초)', min: 0, max: 3, step: 0.1, target: P, key: 'invincibleSec' },
    { id: 'player.radius', group: '비행기', label: '피격 판정 크기', min: 4, max: 20, step: 1, target: P, key: 'radius' },
    { id: 'weapon.fireRate', group: '공격', label: '초당 발사 수', min: 1, max: 20, step: 0.5, target: W, key: 'fireRate' },
    { id: 'weapon.damage', group: '공격', label: '탄 피해', min: 1, max: 50, step: 1, target: W, key: 'damage' },
    { id: 'level.firstXp', group: '성장', label: '레벨 2까지 경험치', min: 1, max: 30, step: 1, target: L, key: 'firstXp' },
    { id: 'level.growth', group: '성장', label: '레벨마다 필요 경험치 증가(배)', min: 1, max: 2, step: 0.05, target: L, key: 'growth' },
    { id: 'evolution.everyLevels', group: '성장', label: '비행기 진화 간격(레벨)', min: 1, max: 10, step: 1, target: V, key: 'everyLevels' },
    { id: 'evolution.damagePerStage', group: '성장', label: '진화마다 탄 피해 증가(배)', min: 0, max: 0.5, step: 0.05, target: V, key: 'damagePerStage' },
    { id: 'gold.scale', group: '성장', label: '골드 획득 배율', min: 0.2, max: 5, step: 0.1, target: gold, key: 'scale' },
    { id: 'world.flySpeed', group: '난이도', label: '나는 속도(거리가 쌓이는 빠르기)', min: 60, max: 250, step: 10, target: F, key: 'flySpeed' },
    { id: 'world.biomeLength', group: '난이도', label: '맵 하나의 길이(10 = 1m)', min: 1500, max: 12000, step: 500, target: land, key: 'biomeLength' },
    { id: 'boss.hpScale', group: '난이도', label: '보스 체력 배율', min: 0.2, max: 4, step: 0.1, target: boss, key: 'hpScale' },
    { id: 'spawn.intervalScale', group: '난이도', label: '생성 간격 배율(작을수록 많이)', min: 0.3, max: 2, step: 0.05, target: S, key: 'intervalScale' },
    { id: 'spawn.hpScale', group: '난이도', label: '적 체력 배율', min: 0.3, max: 3, step: 0.1, target: S, key: 'hpScale' },
    { id: 'spawn.maxHolders', group: '난이도', label: '위쪽에 머무는 적 최대 수(쏘는 적·엘리트)', min: 1, max: 10, step: 1, target: S, key: 'maxHolders' },
    { id: 'spawn.firstGunner', group: '난이도', label: '시작 30초 동안 공격하는 적 비중', min: 0, max: 5, step: 0.5, target: firstPhase, key: 'gunner' },
    { id: 'elite.chargeEverySec', group: '적', label: '엘리트 돌진 간격(초)', min: 1, max: 10, step: 0.5, target: charge, key: 'chargeEverySec' },
    { id: 'spawn.speedScale', group: '적', label: '적 이동 속도 배율', min: 0.5, max: 2, step: 0.05, target: S, key: 'speedScale' },
    { id: 'enemyFire.intervalScale', group: '적', label: '적 발사 간격 배율(작을수록 자주)', min: 0.4, max: 3, step: 0.1, target: fire, key: 'intervalScale' },
    { id: 'enemyFire.bulletSpeedScale', group: '적', label: '적 탄 속도 배율', min: 0.4, max: 2, step: 0.1, target: fire, key: 'bulletSpeedScale' },
  ];
};
