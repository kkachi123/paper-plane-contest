import * as THREE from 'three';
import { look } from '../../config/look.js';
import type { PlaneDef } from '../../config/planes.js';
import { planeDef, planeGeometry } from './geometry.js';
import type { PlaneLook } from './StageFrame.js';

/** 비행기와 그림자, 날개 끝 비행운, 로켓 불꽃. */
export class PlaneView {
  private readonly body = new THREE.Group();
  private readonly mesh: THREE.Mesh<THREE.BufferGeometry, THREE.MeshLambertMaterial>;
  private readonly shadow: THREE.Mesh<THREE.BufferGeometry, THREE.MeshBasicMaterial>;
  private readonly trail: THREE.Mesh<THREE.BufferGeometry, THREE.MeshBasicMaterial>;
  private readonly points: { x: number; z: number }[] = [];
  private readonly flames: THREE.Mesh[] = [];
  private def: PlaneDef | null = null;

  constructor(scene: THREE.Scene) {
    this.mesh = new THREE.Mesh(new THREE.BufferGeometry(), new THREE.MeshLambertMaterial({ color: '#e9ebf2', vertexColors: true, flatShading: true, emissive: '#5d7fb0', emissiveIntensity: 0.08, fog: false }));
    this.body.add(this.mesh);
    // 모형을 납작하게 눌러 실제 모양의 그림자를 만든다. 스텐실로 겹친 면이 두 번 어두워지지 않게 한다
    this.shadow = new THREE.Mesh(this.mesh.geometry, new THREE.MeshBasicMaterial({
      color: look.colors.shadow, transparent: true, opacity: 0.34, depthWrite: false, depthTest: false, side: THREE.DoubleSide,
      stencilWrite: true, stencilRef: 1, stencilFunc: THREE.NotEqualStencilFunc, stencilZPass: THREE.ReplaceStencilOp,
    }));
    this.shadow.renderOrder = 1;
    const tg = new THREE.BufferGeometry();
    tg.setAttribute('position', new THREE.BufferAttribute(new Float32Array((look.trail - 1) * 36), 3));
    this.trail = new THREE.Mesh(tg, new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.45, side: THREE.DoubleSide, depthWrite: false, fog: false }));
    this.trail.frustumCulled = false;
    scene.add(this.body, this.shadow, this.trail);
  }

  /** x, z는 무대 좌표. */
  update(p: PlaneLook | null, x: number, z: number, time: number): void {
    this.body.visible = p !== null && p.visible;
    this.shadow.visible = p !== null;
    if (!p) {
      this.trail.visible = false;
      this.points.length = 0;
      return;
    }
    if (this.def?.id !== p.model) this.wear(p.model);
    const scale = look.planeScale * p.scale;
    const sway = Math.sin(time * 1.7) * 0.07;
    this.body.position.set(x, Math.sin(time * 2.6) * 3 + p.lift, z);
    // 살짝 기수를 들어 접힌 몸통과 날개 각도가 보이게 한다
    this.body.rotation.set(0.24 - p.climb * 0.45, -p.bank * 0.3, sway - p.bank * 0.95 + p.roll);
    this.body.scale.setScalar(scale);
    // 땅에 가까울수록 그림자가 비행기 밑으로 모인다
    const high = Math.max(0, 1 + p.lift / -look.groundY);
    const shift = look.shadowShift * high;
    this.shadow.position.set(x + shift, look.groundY + 8, z + shift * 0.4);
    this.shadow.rotation.y = this.body.rotation.y;
    this.shadow.scale.set(look.planeScale * Math.max(0.15, Math.abs(Math.cos(this.body.rotation.z))), 0.001, look.planeScale);
    this.flames.forEach((f, i) => f.scale.set(1, 1, 0.8 + Math.sin(time * 47 + i * 2) * 0.22 + Math.sin(time * 31) * 0.14));
    this.drawTrail(this.def!, x, z, p.lift === 0 && p.scale === 1);
  }

  private wear(id: string): void {
    this.def = planeDef(id);
    this.mesh.geometry = this.shadow.geometry = planeGeometry(id);
    for (const f of this.flames) this.body.remove(f);
    this.flames.length = 0;
    for (const [fx, fy, fz] of this.def.flames ?? []) {
      for (const side of [1, -1]) {
        for (const [r, len, color] of [[4.6, 26, look.colors.flame], [2.6, 15, look.colors.flameCore]] as const) {
          const f = new THREE.Mesh(new THREE.ConeGeometry(r, len, 7).rotateX(Math.PI / 2).translate(0, 0, len / 2), new THREE.MeshBasicMaterial({ color, fog: false }));
          f.position.set(fx * side, fy, fz);
          this.flames.push(f);
          this.body.add(f);
        }
      }
    }
  }

  private drawTrail(def: PlaneDef, x: number, z: number, show: boolean): void {
    this.points.unshift({ x, z });
    this.points.length = Math.min(this.points.length, look.trail);
    this.trail.visible = show && this.body.visible;
    const pos = this.trail.geometry.getAttribute('position') as THREE.BufferAttribute;
    const [tip, tipY, tail] = def.tip.map((v) => v * look.planeScale);
    const at = (i: number): { x: number; z: number } => this.points[Math.min(i, this.points.length - 1)];
    let n = 0;
    for (const side of [-1, 1]) {
      for (let i = 1; i < look.trail; i++) {
        const a = at(i - 1);
        const b = at(i);
        const wa = 1.6 * (1 - (i - 1) / look.trail);
        const wb = 1.6 * (1 - i / look.trail);
        const ax = a.x + side * tip;
        const bx = b.x + side * tip;
        const az = a.z + tail + (i - 1) * 4;
        const bz = b.z + tail + i * 4;
        for (const [px, pz] of [[ax - wa, az], [ax + wa, az], [bx - wb, bz], [ax + wa, az], [bx + wb, bz], [bx - wb, bz]]) pos.setXYZ(n++, px, tipY, pz);
      }
    }
    pos.needsUpdate = true;
  }
}
