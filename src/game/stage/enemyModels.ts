import * as THREE from 'three';
import { ball, merge, type Part } from './geometry.js';

const INK = '#22283a';

/** 부릅뜬 눈 두 개. cross면 눈동자가 가운데로 몰린다. */
const eyes = (x: number, y: number, z: number, r: number, crossed = 0): Part[] =>
  [-1, 1].flatMap((s): Part[] => [
    [ball(r, s * x, y, z, 2), '#ffffff'],
    [ball(r * 0.55, s * (x - crossed * r), y + r * 0.4, z + r * 0.66, 1), INK],
  ]);

const box = (w: number, h: number, d: number, x: number, y: number, z: number, rz = 0): THREE.BufferGeometry => new THREE.BoxGeometry(w, h, d).rotateZ(rz).translate(x, y, z);

export interface EnemyModel {
  body: THREE.BufferGeometry;
  /** 날갯짓하는 부분(오른쪽 기준). 없으면 생략 */
  wing?: THREE.BufferGeometry;
  /** 엘리트가 쓰는 선글라스 */
  shades: THREE.BufferGeometry;
}

/** 엘리트용 선글라스. 눈 위치와 크기만 맞춰 주면 어떤 적에게나 씌운다. */
const shades = (x: number, y: number, z: number, r: number): THREE.BufferGeometry =>
  merge([
    ...[-1, 1].flatMap((s): Part[] => [
      [box(r * 2.2, r * 1.5, r * 1.1, s * x * 1.12, y + r * 0.3, z + r * 0.75), INK],
      [box(r * 0.5, r * 0.22, r * 0.2, s * x * 1.12 - r * 0.45, y + r * 0.72, z + r * 1.3, 0.5), '#ffffff'],
    ]),
    [box(x * 2, r * 0.34, r * 0.9, 0, y + r * 0.75, z + r * 0.75), INK],
  ]);

/** 적 모형 목록(반지름 1 기준, 앞은 +z). 키는 EnemyDef.shape. */
export const enemyModels: Record<string, () => EnemyModel> = {
  /** 비둘기: 통통한 몸, 무지갯빛 목, 앞만 보는 멍한 눈 */
  pigeon: () => ({
    body: merge([
      [new THREE.IcosahedronGeometry(1, 2).scale(0.72, 0.62, 0.95).translate(0, 0, -0.15), '#8f9fb8'],
      [ball(0.4, 0, 0.34, 0.5, 2), '#4fae9a'],
      [ball(0.42, 0, 0.62, 0.66, 2), '#76869f'],
      [new THREE.ConeGeometry(0.13, 0.42, 6).rotateX(Math.PI / 2).translate(0, 0.52, 1.2), '#ff9f3f'],
      [box(0.8, 0.12, 0.55, 0, 0.05, -1.15), '#5f6f8a'],
      ...eyes(0.27, 0.78, 0.84, 0.2),
    ]),
    wing: merge([[box(0.95, 0.12, 0.8, 0.95, 0.22, -0.15), '#aebbd0'], [box(0.42, 0.14, 0.62, 1.55, 0.22, -0.3), '#5f6f8a']]),
    shades: shades(0.27, 0.78, 0.84, 0.22),
  }),
  /** 꿀벌: 눈이 몰려서 비틀거린다 */
  bee: () => ({
    body: merge([
      [new THREE.IcosahedronGeometry(1, 2).scale(0.76, 0.7, 1), '#ffc93c'],
      [new THREE.TorusGeometry(0.62, 0.13, 6, 16).scale(1.12, 1.02, 1).translate(0, 0, -0.32), INK],
      [new THREE.TorusGeometry(0.72, 0.13, 6, 16).scale(1.04, 0.95, 1).translate(0, 0, 0.12), INK],
      [new THREE.ConeGeometry(0.14, 0.4, 6).rotateX(-Math.PI / 2).translate(0, 0, -1.12), INK],
      ...[-1, 1].flatMap((s): Part[] => [[box(0.06, 0.5, 0.06, s * 0.25, 0.75, 0.55, -s * 0.4), INK], [ball(0.11, s * 0.36, 1, 0.55), INK]]),
      ...eyes(0.3, 0.4, 0.72, 0.27, 0.45),
    ]),
    wing: merge([[new THREE.IcosahedronGeometry(0.6, 1).scale(1.15, 0.12, 0.72).translate(0.85, 0.5, -0.25), '#dff3ff']]),
    shades: shades(0.3, 0.4, 0.72, 0.27),
  }),
  /** 먹구름: 눈썹을 찌푸리고 볼이 부루퉁하다 */
  stormCloud: () => ({
    body: merge([
      [ball(0.78, 0, 0.1, 0, 2), '#66718f'],
      [ball(0.55, -0.72, -0.02, 0.05, 2), '#59647f'],
      [ball(0.55, 0.72, -0.02, 0.05, 2), '#59647f'],
      [ball(0.5, -0.36, 0.38, -0.35, 2), '#7d88a6'],
      [ball(0.52, 0.36, 0.4, -0.3, 2), '#7d88a6'],
      ...eyes(0.34, 0.34, 0.68, 0.24),
      ...[-1, 1].map((s): Part => [box(0.52, 0.13, 0.2, s * 0.36, 0.72, 0.84, s * 0.5), INK]),
      [box(0.42, 0.09, 0.14, 0, -0.06, 0.84), INK],
      [box(0.16, 0.5, 0.12, -0.12, -0.5, 0.62, -0.5), '#ffe23f'],
      [box(0.16, 0.5, 0.12, 0.1, -0.78, 0.62, -0.5), '#ffe23f'],
    ]),
    shades: shades(0.34, 0.34, 0.68, 0.25),
  }),
};
