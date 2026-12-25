import * as THREE from 'three';
import type { PropKind } from '../../config/scenery.js';
import { seeded } from '../../core/math.js';
import { ball, merge, type Part } from './geometry.js';

const cone = (r: number, h: number, y: number, n = 7): THREE.BufferGeometry => new THREE.ConeGeometry(r, h, n).translate(0, y, 0);
const tube = (top: number, bottom: number, h: number, y: number, n = 8): THREE.BufferGeometry => new THREE.CylinderGeometry(top, bottom, h, n).translate(0, y, 0);
const trunk = (h: number): THREE.BufferGeometry => tube(2, 3, h, h / 2, 5);

/** 삼각 깃발: 양면이 보이게 얇은 상자 대신 두 장을 겹친다. */
const pennant = (y: number, w: number, h: number): THREE.BufferGeometry => {
  const t = [0, y, 0, w, y - h / 2, 0, 0, y - h, 0];
  const back = [0, y, -0.4, 0, y - h, -0.4, w, y - h / 2, -0.4];
  return new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute([...t.slice(0, 3), ...t.slice(6), ...t.slice(3, 6), ...back.slice(0, 3), ...back.slice(6), ...back.slice(3, 6)], 3));
};

const shirts = ['#ff5d73', '#ffcf3f', '#3f8fe0', '#ffffff', '#58b368', '#a478e0'];

/** 풍경 물체 모형 목록. 바닥이 y=0. */
export const propModels: Record<PropKind, () => THREE.BufferGeometry> = {
  tree: () => merge([[trunk(16), '#7a5535'], [ball(14, 0, 25, 0), '#5fa548'], [ball(9, 7, 33, 3), '#86c25a']]),
  bush: () => merge([[ball(8, 0, 5, 0), '#5a9d47'], [ball(6, 8, 4, 2), '#7fbd57']]),
  flower: () => merge([[ball(2.6, -7, 3, 0, 0), '#ffd84d'], [ball(2.6, 4, 3, 6, 0), '#ff8fae'], [ball(2.6, 8, 3, -5, 0), '#ffffff'], [ball(2.6, -2, 3, -8, 0), '#ff8fae']]),
  pine: () => merge([[trunk(10), '#6a4a30'], [cone(15, 24, 20), '#1f5f3b'], [cone(12, 20, 33), '#2f7a48'], [cone(8, 16, 45), '#4d9a58']]),
  snowPine: () => merge([[trunk(10), '#5d4a48'], [cone(15, 24, 20), '#56779f'], [cone(12, 20, 33), '#a8c3e0'], [cone(8, 16, 45), '#ffffff']]),
  rock: () => merge([[new THREE.DodecahedronGeometry(10).scale(1.2, 0.8, 1), '#9aa3ad']]),
  peak: () => merge([[cone(58, 92, 40, 6), '#7f90bf'], [cone(23.5, 37, 69, 6), '#ffffff']]),
  island: () => merge([[tube(26, 36, 9, 3, 10), '#f0dca8'], [tube(15, 22, 7, 9, 9), '#69ab52'], [new THREE.CylinderGeometry(1.4, 2.4, 26, 5).translate(4, 22, 0), '#8a6238'], [cone(15, 8, 36, 6), '#2f8a4c']]),
  /** 대회장 천막: 빨강과 흰색 줄무늬 지붕 */
  tent: () => {
    const wedge = (i: number): Part => [new THREE.ConeGeometry(27, 22, 1, 1, false, (i / 8) * Math.PI * 2, Math.PI / 4).translate(0, 31, 0), i % 2 ? '#ffffff' : '#ff5d73'];
    return merge([[tube(22, 22, 20, 10, 8), '#fdf3dc'], ...Array.from({ length: 8 }, (_, i) => wedge(i)), [tube(0.8, 0.8, 12, 46, 4), '#8a6238'], [pennant(52, 11, 7), '#ffcf3f']]);
  },
  flag: () => merge([[tube(1.1, 1.4, 46, 23, 5), '#f4f6f8'], [pennant(46, 24, 15), '#ff5d73'], [ball(2.4, 0, 47, 0, 0), '#ffcf3f']]),
  /** 구경 온 사람들: 머리와 몸통 두 알씩 */
  crowd: () =>
    merge(Array.from({ length: 7 }, (_, i): Part[] => {
      const x = (i % 4) * 11 - 16 + seeded(i, 1) * 5;
      const z = Math.floor(i / 4) * 12 - 6 + seeded(i, 2) * 5;
      return [[ball(4.6, x, 5, z), shirts[i % shirts.length]], [ball(3.8, x, 12, z), '#ffd9b8']];
    }).flat()),
  planet: () => merge([[ball(27, 0, 44, 0, 2), '#ff9f6b'], [ball(10, 15, 58, 12, 1), '#ffc08f'], [ball(7, -14, 60, 12, 1), '#e57f5c']]),
  ringPlanet: () => merge([[ball(20, 0, 48, 0, 2), '#6fd0e8'], [new THREE.TorusGeometry(33, 3, 4, 28).scale(1, 1, 0.4).rotateX(1.25).rotateZ(0.35).translate(0, 48, 0), '#ffe08a']]),
  star: () => merge([[new THREE.OctahedronGeometry(5).scale(1, 1.6, 1).translate(0, 26, 0), '#ffe97a'], [new THREE.OctahedronGeometry(2.6).translate(16, 12, 6), '#ffffff'], [new THREE.OctahedronGeometry(3).translate(-13, 8, -8), '#b9a6ff']]),
};

export const cloudGeometry = (seed: number): THREE.BufferGeometry =>
  merge(Array.from({ length: 6 }, (_, i): Part => [ball(24 - Math.abs(i - 2.5) * 4, (i - 2.5) * 23, seeded(seed, i) * 9, (seeded(seed, i + 7) - 0.5) * 22), '#ffffff']));
