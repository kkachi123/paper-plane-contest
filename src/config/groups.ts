import { badges, type BadgeDef } from './badges.js';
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

/** 스킬의 분류. 같은 분류의 스킬 레벨을 모으면 빌드 스킬이 켜지고 자란다. */
export interface GroupDef {
  id: string;
  name: string;
  color: string;
  build: BuildDef;
}

/** 분류 목록. 새 분류는 항목 하나를 더하고 skills.ts의 스킬에 그 id를 적는다. */
export const groups: readonly GroupDef[] = [
  {
    id: 'shot', name: '사격', color: '#ffcf3f',
    build: {
      badge: badges.storm, name: '종이 폭풍',
      stages: ['양옆으로 1발씩 더', '2발씩, 연사 +25%', '3발씩, 연사 +50%'],
      parts: [{ id: 'storm', kind: 'storm', from: 1, params: { fromDeg: 27, stepDeg: 11, fireRate: 0.25, fireRateFrom: 2 } }],
    },
  },
  {
    id: 'weather', name: '날씨', color: '#58b7e6',
    build: {
      badge: badges.snowBurst, name: '눈보라 번개',
      stages: ['벼락 2줄기, 맞으면 느려짐', '벼락 4줄기, 옆으로 번짐', '벼락 6줄기, 눈꽃이 터짐'],
      parts: [
        { id: 'thunderstorm', kind: 'lightning', from: 1, params: { interval: 1.4, damage: 22, strikes: 2, chillSec: 1.2, slow: 0.4, weak: 0.2 } },
        { id: 'thunderSpear', kind: 'thunderSpear', from: 2, params: { gapSec: 0.12, jumps: 2, reach: 150, damageRatio: 0.6, shotShape: 'spear' } },
        { id: 'snowBurst', kind: 'snowBurst', from: 3, params: { gapSec: 0.14, count: 6, speed: 300, radius: 6, damageRatio: 0.6, sec: 1.6, slow: 0.6, weak: 0.4, shape: 'flake', shotShape: 'snowShot' } },
      ],
    },
  },
  {
    id: 'gear', name: '무기', color: '#9b7cf0',
    build: {
      badge: badges.squadron, name: '미사일 편대',
      stages: ['구체 2개가 적에게 날아감', '구체 3개, 더 자주', '구체 4개, 태풍 부메랑 2개'],
      parts: [
        { id: 'squadron', kind: 'squadron', from: 1, params: { interval: 1.5, intervalPerLevel: -0.25, count: 2, countPerLevel: 1, distance: 46, speed: 340, turnRate: 7, damage: 50, radius: 8, shape: 'orbShot' } },
        { id: 'typhoon', kind: 'typhoon', from: 3, params: { interval: 4.5, lastSec: 4, damage: 46, radius: 22, distance: 120, lift: 90, turnSpeed: 5.4, hitEverySec: 0.3, edge: 16, shape: 'typhoon' } },
      ],
    },
  },
];
