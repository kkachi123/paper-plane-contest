import * as THREE from 'three';
import { look } from '../../config/look.js';
import { planes } from '../../config/planes.js';
import type { RGB } from '../scenery/Scenery.js';
import { planeFaces, type Face } from './planeFaces.js';

export type Part = [THREE.BufferGeometry, string];

/** 색을 정점에 담아 여러 도형을 한 덩어리로 합친다(그리기 횟수를 줄인다). */
export function merge(parts: Part[], smoothShade = false): THREE.BufferGeometry {
  const pos: number[] = [];
  const col: number[] = [];
  const nor: number[] = [];
  for (const [geo, hex] of parts) {
    const g = geo.index ? geo.toNonIndexed() : geo;
    if (!g.getAttribute('normal')) g.computeVertexNormals();
    const a = g.getAttribute('position');
    const n = g.getAttribute('normal');
    const k = new THREE.Color(hex);
    for (let i = 0; i < a.count; i++) {
      pos.push(a.getX(i), a.getY(i), a.getZ(i));
      nor.push(n.getX(i), n.getY(i), n.getZ(i));
      col.push(k.r, k.g, k.b);
    }
  }
  const out = new THREE.BufferGeometry();
  out.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  out.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  if (smoothShade) out.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
  else out.computeVertexNormals();
  return out;
}

/** 부품마다 바깥으로 조금 부풀린 한 색 덩어리. 뒷면만 그리면 만화 같은 테두리가 된다. */
export const outlineOf = (parts: Part[], width: number, color: string): THREE.BufferGeometry =>
  merge(parts.map(([geo]): Part => {
    const g = geo.clone();
    g.computeBoundingBox();
    const mid = g.boundingBox!.getCenter(new THREE.Vector3());
    const a = g.getAttribute('position');
    const v = new THREE.Vector3();
    for (let i = 0; i < a.count; i++) {
      v.fromBufferAttribute(a, i).sub(mid);
      v.setLength(v.length() + width).add(mid);
      a.setXYZ(i, v.x, v.y, v.z);
    }
    return [g, color];
  }));

export const ball = (r: number, x: number, y: number, z: number, detail = 1): THREE.BufferGeometry => new THREE.IcosahedronGeometry(r, detail).translate(x, y, z);

const facesGeometry = (faces: Face[]): THREE.BufferGeometry =>
  merge(faces.map((f): Part => {
    const tris: number[] = [];
    for (let i = 1; i < f.points.length - 1; i++) tris.push(...f.points[0], ...f.points[i], ...f.points[i + 1]);
    return [new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(tris, 3)), f.color];
  }));

const planeCache = new Map<string, THREE.BufferGeometry>();

export const planeDef = (id: string) => {
  const def = planes.find((p) => p.id === id);
  if (!def) throw new Error(`Unknown plane model: '${id}'`);
  return def;
};

/** 비행기 모형. 무대와 캐릭터 손이 같은 모형을 나눠 쓴다. */
export const planeGeometry = (id: string): THREE.BufferGeometry => {
  let g = planeCache.get(id);
  if (!g) planeCache.set(id, (g = facesGeometry(planeFaces(planeDef(id)))));
  return g;
};

export const setRGB = (col: THREE.Color, v: RGB): THREE.Color => col.setRGB(v[0] / 255, v[1] / 255, v[2] / 255, THREE.SRGBColorSpace);

/** 같은 모형을 한 번에 여러 개 그리는 묶음. */
export function instanced(geo: THREE.BufferGeometry, mat: THREE.Material, max: number): THREE.InstancedMesh {
  const im = new THREE.InstancedMesh(geo, mat, max);
  im.frustumCulled = false;
  im.setColorAt(0, new THREE.Color('#ffffff'));
  im.count = 0;
  return im;
}

export function flush(im: THREE.InstancedMesh, count: number): void {
  im.count = count;
  im.instanceMatrix.needsUpdate = true;
  if (im.instanceColor) im.instanceColor.needsUpdate = true;
}

/** 캔버스에 그린 그림을 텍스처로 만든다. */
export function canvasTexture(size: number, draw: (g: CanvasRenderingContext2D) => void): THREE.CanvasTexture {
  const img = document.createElement('canvas');
  img.width = img.height = size;
  draw(img.getContext('2d')!);
  const t = new THREE.CanvasTexture(img);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

export const glowTexture = (): THREE.CanvasTexture =>
  canvasTexture(64, (g) => {
    const r = g.createRadialGradient(32, 32, 0, 32, 32, 32);
    r.addColorStop(0, 'rgba(255,255,255,1)');
    r.addColorStop(0.35, 'rgba(255,255,255,.5)');
    r.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = r;
    g.fillRect(0, 0, 64, 64);
  });

export const alertTexture = (): THREE.CanvasTexture =>
  canvasTexture(128, (g) => {
    g.font = '900 110px system-ui, sans-serif';
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.lineWidth = 22;
    g.lineJoin = 'round';
    g.strokeStyle = '#ffffff';
    g.strokeText('!', 64, 68);
    g.fillStyle = look.colors.elite;
    g.fillText('!', 64, 68);
  });
