import * as THREE from 'three';
import { seeded } from '../../src/core/math.js';
import { look, type PropKind } from '../config.js';

const c = look.colors;

/** 색을 정점에 담아 여러 도형을 한 덩어리로 합친다(그리기 횟수를 줄인다). */
export function merge(parts: [THREE.BufferGeometry, string][]): THREE.BufferGeometry {
  const pos: number[] = [];
  const col: number[] = [];
  for (const [geo, hex] of parts) {
    const g = geo.index ? geo.toNonIndexed() : geo;
    const a = g.getAttribute('position');
    const k = new THREE.Color(hex);
    for (let i = 0; i < a.count; i++) {
      pos.push(a.getX(i), a.getY(i), a.getZ(i));
      col.push(k.r, k.g, k.b);
    }
  }
  const out = new THREE.BufferGeometry();
  out.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  out.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  out.computeVertexNormals();
  return out;
}

const cone = (r: number, h: number, y: number, n = 7): THREE.BufferGeometry => new THREE.ConeGeometry(r, h, n).translate(0, y, 0);
const ball = (r: number, x: number, y: number, z: number, detail = 1): THREE.BufferGeometry => new THREE.IcosahedronGeometry(r, detail).translate(x, y, z);
const trunk = (h: number): THREE.BufferGeometry => new THREE.CylinderGeometry(2, 3, h, 5).translate(0, h / 2, 0);

/** 풍경 물체 모형 목록. 바닥이 y=0. */
export const propModels: Record<PropKind, () => THREE.BufferGeometry> = {
  tree: () => merge([[trunk(16), '#7a5535'], [ball(14, 0, 25, 0), '#5fa548'], [ball(9, 7, 33, 3), '#86c25a']]),
  bush: () => merge([[ball(8, 0, 5, 0), '#5a9d47'], [ball(6, 8, 4, 2), '#7fbd57']]),
  flower: () => merge([[ball(2.6, -7, 3, 0, 0), '#ffd84d'], [ball(2.6, 4, 3, 6, 0), '#ff8fae'], [ball(2.6, 8, 3, -5, 0), '#ffffff'], [ball(2.6, -2, 3, -8, 0), '#ff8fae']]),
  pine: () => merge([[trunk(10), '#6a4a30'], [cone(15, 24, 20), '#1f5f3b'], [cone(12, 20, 33), '#2f7a48'], [cone(8, 16, 45), '#4d9a58']]),
  snowPine: () => merge([[trunk(10), '#5d4a48'], [cone(15, 24, 20), '#56779f'], [cone(12, 20, 33), '#a8c3e0'], [cone(8, 16, 45), '#ffffff']]),
  rock: () => merge([[new THREE.DodecahedronGeometry(10).scale(1.2, 0.8, 1), '#9aa3ad']]),
  peak: () => merge([[cone(58, 92, 40, 6), '#7f90bf'], [cone(23.5, 37, 69, 6), '#ffffff']]),
  island: () => merge([[new THREE.CylinderGeometry(26, 36, 9, 10).translate(0, 3, 0), '#f0dca8'], [new THREE.CylinderGeometry(15, 22, 7, 9).translate(0, 9, 0), '#69ab52'], [new THREE.CylinderGeometry(1.4, 2.4, 26, 5).translate(4, 22, 0), '#8a6238'], [cone(15, 8, 36, 6), '#2f8a4c']]),
};

/** 종이비행기: 앞(-z)이 뾰족한 접은 종이 한 장. */
export function planeGeometry(): THREE.BufferGeometry {
  const tri = (...p: number[]): THREE.BufferGeometry => new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(p, 3));
  return merge([
    [tri(0, 0, -32, -22, 6, 20, -3, 0, 16), c.paperLight],
    [tri(0, 0, -32, 3, 0, 16, 22, 6, 20), c.paperLight],
    [tri(0, 0, -32, -3, 0, 16, 0, -9, 18), c.paperMid],
    [tri(0, 0, -32, 0, -9, 18, 3, 0, 16), c.paperMid],
    [tri(-22, 6.3, 20.2, -12, 3.6, 18.4, -16.5, 4.8, 7), c.missile],
    [tri(22, 6.3, 20.2, 16.5, 4.8, 7, 12, 3.6, 18.4), c.missile],
  ]);
}

const eyes = (x: number, y: number, z: number, r: number): [THREE.BufferGeometry, string][] =>
  [-1, 1].flatMap((s): [THREE.BufferGeometry, string][] => [
    [ball(r, s * x, y, z), '#ffffff'],
    [ball(r * 0.6, s * x, y + r * 0.35, z + r * 0.6), '#22283a'],
  ]);

export interface EnemyModel {
  body: THREE.BufferGeometry;
  /** 날갯짓하는 부분(오른쪽 기준). 없으면 생략 */
  wing?: THREE.BufferGeometry;
}

/** 적 모형 목록(반지름 1 기준). 키는 EnemyDef.shape. */
export const enemyModels: Record<string, () => EnemyModel> = {
  crumpledBall: () => {
    const g = new THREE.IcosahedronGeometry(1, 2);
    const a = g.getAttribute('position');
    for (let i = 0; i < a.count; i++) {
      // 같은 자리의 정점은 같은 값으로 밀어 틈이 생기지 않게 한다
      const key = Math.round(a.getX(i) * 50) + Math.round(a.getY(i) * 50) * 7 + Math.round(a.getZ(i) * 50) * 13;
      const k = 0.86 + seeded(key, 1) * 0.26;
      a.setXYZ(i, a.getX(i) * k, a.getY(i) * k, a.getZ(i) * k);
    }
    return { body: merge([[g, c.ball], ...eyes(0.36, 0.72, 0.6, 0.24)]) };
  },
  doodleBug: () => ({
    body: merge([
      [new THREE.IcosahedronGeometry(1, 2).scale(0.72, 0.6, 1), c.bug],
      [new THREE.TorusGeometry(0.58, 0.09, 5, 12).scale(1.12, 1, 1).translate(0, 0, -0.3), '#ffd84d'],
      ...eyes(0.32, 0.42, 0.66, 0.23),
    ]),
    wing: merge([[new THREE.CircleGeometry(0.62, 10).rotateX(-Math.PI / 2).scale(1.35, 1, 0.75).translate(0.95, 0.4, -0.25), c.bugWing]]),
  }),
  eraser: () => ({
    body: merge([
      [new THREE.BoxGeometry(1.7, 1.1, 1.1).translate(0, 0, 0.45), c.eraser],
      [new THREE.BoxGeometry(1.84, 1.24, 0.95).translate(0, 0, -0.5), c.sleeve],
      [new THREE.BoxGeometry(1.87, 1.27, 0.16).translate(0, 0, -0.4), '#ffffff'],
      [new THREE.CylinderGeometry(0.24, 0.24, 0.6, 8).rotateX(Math.PI / 2).translate(0, 0, 1.15), '#7c2f45'],
      ...eyes(0.4, 0.62, 0.45, 0.24),
    ]),
  }),
};

export const cloudGeometry = (seed: number): THREE.BufferGeometry =>
  merge(Array.from({ length: 6 }, (_, i): [THREE.BufferGeometry, string] => [
    ball(24 - Math.abs(i - 2.5) * 4, (i - 2.5) * 23, seeded(seed, i) * 9, (seeded(seed, i + 7) - 0.5) * 22), '#ffffff',
  ]));

export function glowTexture(): THREE.CanvasTexture {
  const img = document.createElement('canvas');
  img.width = img.height = 64;
  const g = img.getContext('2d')!;
  const r = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  r.addColorStop(0, 'rgba(255,255,255,1)');
  r.addColorStop(0.35, 'rgba(255,255,255,.5)');
  r.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = r;
  g.fillRect(0, 0, 64, 64);
  return new THREE.CanvasTexture(img);
}

export function alertTexture(): THREE.CanvasTexture {
  const img = document.createElement('canvas');
  img.width = img.height = 128;
  const g = img.getContext('2d')!;
  g.font = '900 110px system-ui, sans-serif';
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.lineWidth = 22;
  g.lineJoin = 'round';
  g.strokeStyle = '#ffffff';
  g.strokeText('!', 64, 68);
  g.fillStyle = c.elite;
  g.fillText('!', 64, 68);
  const t = new THREE.CanvasTexture(img);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}
