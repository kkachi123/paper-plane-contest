import { badges, type BadgeDef } from './badges.js';
import { closeRange } from './skills.js';
import type { BehaviorDef } from './types.js';

/** 빌드 스킬을 이루는 부분 하나. from단계에 켜지고, 그 뒤로 단계가 오를 때마다 함께 자란다. */
export interface BuildPartDef extends BehaviorDef {
  from: number;
}

export interface BuildDef {
  badge: BadgeDef;
  name: string;
  /** 단계마다 달라지는 점. 적은 수만큼 단계가 있다 */
  stages: readonly string[];
  parts: readonly BuildPartDef[];
}

/** 천하제일 기술: 다섯 칸을 한 분류로 채운 보람. 저절로 나가고, 한 판에 하나만 얻는다. 한 번에 보스 체력의 bossShare만큼까지만 깎는다. */
export interface UltimateDef extends BehaviorDef {
  badge: BadgeDef;
  name: string;
}

/** 스킬의 분류. 같은 분류의 스킬 레벨을 모으면 빌드 스킬이 켜지고 자란다. */
export interface GroupDef {
  id: string;
  name: string;
  color: string;
  build: BuildDef;
  ultimate: UltimateDef;
}

/** 분류 목록. 새 분류는 항목 하나를 더하고 skills.ts의 스킬에 그 id를 적는다. */
export const groups: readonly GroupDef[] = [
  {
    id: 'shot', name: '사격', color: '#ffcf3f',
    build: {
      badge: badges.focus, name: '집중 사격',
      stages: ['한 적을 계속 맞히면 최대 +120%', '최대 +130%까지 아파짐', '최대 +140%까지 아파짐'],
      parts: [{ id: 'focus', kind: 'focus', from: 1, params: { perHit: 0.2, top: 1.2, topPerLevel: 0.1, keepSec: 2, carry: 0, markSec: 0.1, shotShape: 'focusShot' } }],
    },
    ultimate: { id: 'paperFleet', kind: 'paperFleet', badge: badges.paperFleet, name: '종이비행기 대군', params: { interval: 12, bossShare: 0.15, damage: 60, rows: 6, columns: 8, gapSec: 0.16, radius: 15, speed: 620, drift: 40, shape: 'fleetPlane' } },
  },
  {
    id: 'weather', name: '날씨', color: '#58b7e6',
    build: {
      badge: badges.snowBurst, name: '눈보라 번개',
      stages: ['벼락 2줄기, 맞으면 느려짐', '벼락 4줄기, 옆으로 번짐', '벼락 6줄기, 눈꽃이 터짐'],
      parts: [
        { id: 'thunderstorm', kind: 'lightning', from: 1, params: { interval: 1.4, damage: 34, strikes: 2, perTarget: 2, chillSec: 1.2, slow: 0.4, weak: 0.2 } },
        { id: 'thunderSpear', kind: 'thunderSpear', from: 2, params: { gapSec: 0.12, jumps: 4, reach: 170, damageRatio: 0.6, shotShape: 'spear' } },
        { id: 'snowBurst', kind: 'snowBurst', from: 3, params: { gapSec: 0.14, count: 6, speed: 300, radius: 6, damageRatio: 0.6, sec: 1.6, slow: 0.6, weak: 0.4, shape: 'flake', shotShape: 'snowShot' } },
      ],
    },
    ultimate: { id: 'blizzard', kind: 'blizzard', badge: badges.blizzard, name: '천하제일 눈보라', params: { interval: 12, bossShare: 0.15, damage: 60, freezeSec: 2.4, slow: 0.95, weak: 0.2, waitSec: 0.5, strikes: 14, gapSec: 0.12, reach: 62 } },
  },
  {
    id: 'gear', name: '무기', color: '#9b7cf0',
    build: {
      badge: badges.squadron, name: '미사일 편대',
      stages: ['구체 2개가 적에게 날아감', '구체 3개, 더 자주', '구체 4개, 태풍 부메랑 2개'],
      parts: [
        { id: 'squadron', kind: 'squadron', from: 1, params: { ...closeRange, interval: 1.5, intervalPerLevel: -0.25, count: 2, countPerLevel: 1, distance: 46, speed: 340, turnRate: 7, damage: 50, radius: 8, shape: 'orbShot' } },
        { id: 'typhoon', kind: 'typhoon', from: 3, params: { interval: 4.5, lastSec: 4, damage: 46, radius: 22, distance: 120, lift: 90, turnSpeed: 5.4, hitEverySec: 0.3, edge: 16, shape: 'typhoon' } },
      ],
    },
    ultimate: { id: 'greatSword', kind: 'greatSword', badge: badges.greatSword, name: '거대 종이 검', params: { interval: 12, bossShare: 0.15, damage: 520, swings: 2, gapSec: 0.6, swingSec: 0.5, halfDeg: 96, length: 620, radius: 30, shape: 'greatSword' } },
  },
];
