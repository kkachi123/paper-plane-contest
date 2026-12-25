import * as THREE from 'three';
import { look } from '../../config/look.js';
import { biomes, type PropKind } from '../../config/scenery.js';
import { seeded } from '../../core/math.js';
import { mix, smooth, type Scenery } from '../scenery/Scenery.js';
import { flush, instanced, merge, setRGB } from './geometry.js';
import { cloudGeometry, propModels } from './propModels.js';

const cols = Math.ceil((look.halfW * 2) / look.colW);
const rows = Math.ceil((look.ahead + look.behind) / look.rowD) + 2;

/** 땅, 물, 풍경 물체, 구름. 거리에 따라 Scenery가 알려 주는 모양과 색으로 채운다. */
export class LandView {
  private readonly land = new THREE.Group();
  private readonly terrain: THREE.Mesh<THREE.BufferGeometry, THREE.MeshLambertMaterial>;
  private readonly water: THREE.Mesh<THREE.PlaneGeometry, THREE.MeshLambertMaterial>;
  private readonly propMesh = new Map<PropKind, THREE.InstancedMesh>();
  private readonly clouds: THREE.Mesh[] = [];
  private readonly cloudMat = new THREE.MeshLambertMaterial({ vertexColors: true, transparent: true, emissive: '#8fa9c4', emissiveIntensity: 0.35 });
  private readonly o = new THREE.Object3D();
  private readonly col = new THREE.Color();
  private lastRow = NaN;

  constructor(
    scene: THREE.Scene,
    private readonly centerX: number,
  ) {
    const geo = new THREE.BufferGeometry();
    const size = cols * rows * 18;
    geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(size), 3));
    geo.setAttribute('color', new THREE.BufferAttribute(new Float32Array(size), 3));
    const flat = new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true });
    this.terrain = new THREE.Mesh(geo, flat);
    this.terrain.frustumCulled = false;
    this.water = new THREE.Mesh(new THREE.PlaneGeometry(look.halfW * 2, look.ahead + look.behind).rotateX(-Math.PI / 2), new THREE.MeshLambertMaterial({ transparent: true, opacity: 0.86 }));
    this.water.position.set(0, look.waterY, -(look.ahead - look.behind) / 2);
    this.land.add(this.terrain);
    const used = new Set(biomes.flatMap((b) => Object.keys(b.props) as PropKind[]));
    for (const kind of used) {
      const im = instanced(propModels[kind](), flat, look.maxProps);
      this.propMesh.set(kind, im);
      this.land.add(im);
    }
    for (let i = 0; i < look.clouds; i++) {
      const m = new THREE.Mesh(merge([[cloudGeometry(i), '#ffffff']]), this.cloudMat);
      this.clouds.push(m);
      scene.add(m);
    }
    scene.add(this.land, this.water);
  }

  update(s: Scenery, distance: number, viewH: number): void {
    setRGB(this.water.material.color, s.color('water', distance + viewH * 0.5));
    this.land.position.z = distance;
    const row = Math.floor(distance / look.rowD);
    if (row !== this.lastRow) {
      this.lastRow = row;
      this.buildTerrain(s, row);
      this.placeProps(s, distance);
    }
    this.placeClouds(s, distance, viewH);
  }

  private height(s: Scenery, x: number, d: number): number {
    const off = Math.abs(x - s.riverX(d)) - s.riverWidth(d) / 2;
    const bank = smooth(-18, 26, off);
    const bump = seeded(Math.round(x / look.colW), Math.round(d / look.rowD));
    const hills = Math.max(0, Math.sin(x * 0.011 + d * 0.006) + Math.sin(d * 0.013 - x * 0.007) + 1.2) * 0.5 + bump * 0.5;
    return look.groundY - 24 * (1 - bank) + hills * s.hill(d) * smooth(0, 150, off);
  }

  private buildTerrain(s: Scenery, row: number): void {
    const pos = this.terrain.geometry.getAttribute('position') as THREE.BufferAttribute;
    const col = this.terrain.geometry.getAttribute('color') as THREE.BufferAttribute;
    const first = row - Math.ceil(look.behind / look.rowD);
    const nx = cols + 1;
    const pts: { x: number; y: number; z: number; c: THREE.Color }[] = [];
    for (let j = 0; j <= rows; j++) {
      const d = (first + j) * look.rowD;
      const ground = s.color('ground', d);
      const alt = s.color('groundAlt', d);
      const shore = s.color('shore', d);
      for (let i = 0; i < nx; i++) {
        const gx = this.centerX - look.halfW + i * look.colW + (j % 2 === (first & 1) ? 0 : look.colW * 0.4);
        const off = Math.abs(gx - s.riverX(d)) - s.riverWidth(d) / 2;
        const tone = mix(ground, alt, Math.min(1, seeded(i, first + j) * 0.55 + (Math.sin(gx * 0.012 + d * 0.009) + 1) * 0.25));
        pts.push({ x: gx - this.centerX, y: this.height(s, gx, d), z: -d, c: setRGB(new THREE.Color(), mix(shore, tone, smooth(4, 34, off))) });
      }
    }
    let n = 0;
    for (let j = 0; j < rows; j++) {
      for (let i = 0; i < cols; i++) {
        const a = pts[j * nx + i];
        const b = pts[j * nx + i + 1];
        const e = pts[(j + 1) * nx + i];
        const f = pts[(j + 1) * nx + i + 1];
        for (const p of [a, b, e, b, f, e]) {
          pos.setXYZ(n, p.x, p.y, p.z);
          col.setXYZ(n++, p.c.r, p.c.g, p.c.b);
        }
      }
    }
    pos.needsUpdate = col.needsUpdate = true;
    this.terrain.geometry.computeVertexNormals();
  }

  private placeProps(s: Scenery, distance: number): void {
    const used = new Map<PropKind, number>();
    const o = this.o;
    for (const p of s.props(distance - look.behind, distance + look.ahead)) {
      const im = this.propMesh.get(p.kind)!;
      const n = used.get(p.kind) ?? 0;
      if (n >= look.maxProps) continue;
      const wet = p.kind === 'island' || s.riverWidth(p.d) > 900;
      o.position.set(p.x - this.centerX, wet ? look.waterY - 2 : this.height(s, p.x, p.d) - 2, -p.d);
      o.rotation.set(0, p.seed, 0);
      o.scale.setScalar(p.size);
      o.updateMatrix();
      im.setMatrixAt(n, o.matrix);
      im.setColorAt(n, this.col.setHSL(0, 0, 0.82 + seeded(p.seed, 3) * 0.18));
      used.set(p.kind, n + 1);
    }
    for (const [kind, im] of this.propMesh) flush(im, used.get(kind) ?? 0);
  }

  private placeClouds(s: Scenery, distance: number, viewH: number): void {
    const list = s.clouds(distance, viewH, look.ahead);
    this.cloudMat.opacity = s.cloudiness(distance + viewH * 0.5);
    this.clouds.forEach((m, i) => {
      const cl = this.cloudMat.opacity > 0.02 ? list.find((q) => ((q.seed % look.clouds) + look.clouds) % look.clouds === i) : undefined;
      m.visible = !!cl;
      if (!cl) return;
      m.position.set((cl.x - this.centerX) * 1.35, look.cloudY, -cl.up);
      m.scale.setScalar(cl.size / 78);
    });
  }
}
