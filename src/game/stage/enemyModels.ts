import * as THREE from 'three';
import { ball, type Part } from './geometry.js';

const INK = '#22283a';

/** 부릅뜬 눈 두 개. cross면 눈동자가 가운데로 몰린다. */
const eyes = (x: number, y: number, z: number, r: number, crossed = 0): Part[] =>
  [-1, 1].flatMap((s): Part[] => [
    [ball(r, s * x, y, z, 2), '#ffffff'],
    [ball(r * 0.55, s * (x - crossed * r), y + r * 0.12, z + r * 0.72, 1), INK],
  ]);

const box = (w: number, h: number, d: number, x: number, y: number, z: number, rz = 0): THREE.BufferGeometry => new THREE.BoxGeometry(w, h, d).rotateZ(rz).translate(x, y, z);

export interface EnemyModel {
  /** 테두리를 두르는 몸통 */
  body: Part[];
  /** 테두리 없이 그대로 보이는 얼굴 */
  face: Part[];
  /** 얼굴이 카메라를 향하도록 고개를 드는 각도 */
  tilt: number;
  /** 날갯짓하는 부분(오른쪽 기준). 없으면 생략 */
  wing?: Part[];
  /** 엘리트가 쓰는 선글라스 */
  shades: Part[];
}

/** 엘리트용 선글라스. 눈 위치와 크기만 맞춰 주면 어떤 적에게나 씌운다. */
const shades = (x: number, y: number, z: number, r: number): Part[] => [
  ...[-1, 1].flatMap((s): Part[] => [
    [box(r * 2.5, r * 2, r * 0.5, s * x * 1.15, y + r * 0.1, z + r * 1.1), INK],
    [box(r * 0.45, r * 1.1, r * 0.1, s * x * 1.15 - r * 0.35, y + r * 0.3, z + r * 1.4, -0.5), '#ffffff'],
  ]),
  [box(x * 2.4, r * 0.4, r * 0.4, 0, y + r * 0.7, z + r * 1.1), INK],
];

/** 적 모형 목록(반지름 1 기준, 앞은 +z). 키는 EnemyDef.shape. */
export const enemyModels: Record<string, () => EnemyModel> = {
  /** 비둘기: 통통한 몸, 무지갯빛 목, 앞만 보는 멍한 눈 */
  pigeon: () => ({
    body: [
      [new THREE.IcosahedronGeometry(1, 2).scale(0.72, 0.62, 0.95).translate(0, 0, -0.15), '#a9b9d2'],
      [ball(0.4, 0, 0.34, 0.5, 2), '#4fae9a'],
      [ball(0.42, 0, 0.62, 0.66, 2), '#8c9cb6'],
      [new THREE.ConeGeometry(0.13, 0.42, 6).rotateX(Math.PI / 2).translate(0, 0.52, 1.2), '#ff9f3f'],
      [box(0.8, 0.12, 0.55, 0, 0.05, -1.15), '#5f6f8a'],
    ],
    face: eyes(0.27, 0.78, 0.84, 0.22),
    tilt: 0.35,
    wing: [[box(0.95, 0.12, 0.8, 0.95, 0.22, -0.15), '#dbe4f2'], [box(0.42, 0.14, 0.62, 1.55, 0.22, -0.3), '#5f6f8a']],
    shades: shades(0.27, 0.78, 0.84, 0.22),
  }),
  /** 꿀벌: 눈이 몰려서 비틀거린다 */
  bee: () => ({
    body: [
      [new THREE.IcosahedronGeometry(1, 2).scale(0.76, 0.7, 1), '#ffc93c'],
      [new THREE.TorusGeometry(0.62, 0.13, 6, 16).scale(1.12, 1.02, 1).translate(0, 0, -0.32), INK],
      [new THREE.TorusGeometry(0.72, 0.13, 6, 16).scale(1.04, 0.95, 1).translate(0, 0, 0.12), INK],
      [new THREE.ConeGeometry(0.14, 0.4, 6).rotateX(-Math.PI / 2).translate(0, 0, -1.12), INK],
      ...[-1, 1].flatMap((s): Part[] => [[box(0.06, 0.5, 0.06, s * 0.25, 0.75, 0.55, -s * 0.4), INK], [ball(0.11, s * 0.36, 1, 0.55), INK]]),
    ],
    face: eyes(0.3, 0.4, 0.78, 0.29, 0.45),
    tilt: 0.55,
    wing: [[new THREE.IcosahedronGeometry(0.6, 1).scale(1.15, 0.12, 0.72).translate(0.85, 0.5, -0.25), '#dff3ff']],
    shades: shades(0.3, 0.4, 0.78, 0.29),
  }),
  /** 먹구름: 눈썹을 찌푸리고 볼이 부루퉁하다 */
  stormCloud: () => ({
    body: [
      [ball(0.78, 0, 0.1, 0, 2), '#7683a5'],
      [ball(0.55, -0.72, -0.02, 0.05, 2), '#6a7695'],
      [ball(0.55, 0.72, -0.02, 0.05, 2), '#6a7695'],
      [ball(0.5, -0.36, 0.38, -0.35, 2), '#8e9aba'],
      [ball(0.52, 0.36, 0.4, -0.3, 2), '#8e9aba'],
      [box(0.17, 0.5, 0.12, -0.1, -0.52, 0.5, -0.5), '#ffe23f'],
      [box(0.17, 0.5, 0.12, 0.12, -0.84, 0.5, -0.5), '#ffe23f'],
    ],
    face: [
      ...eyes(0.36, 0.2, 0.74, 0.25),
      ...[-1, 1].map((s): Part => [box(0.56, 0.14, 0.2, s * 0.38, 0.52, 0.94, s * 0.5), INK]),
      [box(0.4, 0.1, 0.14, 0, -0.2, 0.84), INK],
    ],
    tilt: 0.75,
    shades: shades(0.36, 0.2, 0.76, 0.26),
  }),
};
