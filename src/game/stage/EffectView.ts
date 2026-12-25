import * as THREE from 'three';
import { look } from '../../config/look.js';
import type { ShotDef } from '../../config/types.js';
import { smooth } from '../scenery/Scenery.js';
import { flush, glowTexture, instanced } from './geometry.js';
import type { StageFrame } from './StageFrame.js';

const c = look.colors;

/** 탄, 구체, 처치 효과처럼 빛나고 흩날리는 것들. */
export class EffectView {
  private readonly glows: THREE.InstancedMesh;
  private readonly cores: THREE.InstancedMesh;
  private readonly scraps: THREE.InstancedMesh;
  private readonly o = new THREE.Object3D();
  private readonly col = new THREE.Color();
  private glowCount = 0;
  private coreCount = 0;

  constructor(
    scene: THREE.Scene,
    private readonly shots: Record<string, ShotDef>,
    private readonly boardW: number,
  ) {
    this.glows = instanced(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: glowTexture(), transparent: true, depthWrite: false }), look.maxGlow);
    this.glows.renderOrder = 3;
    this.cores = instanced(new THREE.IcosahedronGeometry(1, 1), new THREE.MeshBasicMaterial(), look.maxGlow);
    this.scraps = instanced(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ side: THREE.DoubleSide, fog: false }), look.maxScrap);
    scene.add(this.glows, this.cores, this.scraps);
  }

  update(f: StageFrame, toX: (x: number) => number, toZ: (y: number) => number, facing: THREE.Quaternion): void {
    this.glowCount = this.coreCount = 0;
    for (const p of f.projectiles) {
      const def = this.shots[p.spec.shape];
      const r = Math.max(def.minSize, p.radius) * this.fade(p.x, p.y);
      this.glow(facing, toX(p.x), toZ(p.y), r * def.glow, def.color, 0.85);
      this.core(toX(p.x), toZ(p.y), p.hostile ? r * 1.1 : r * 0.6, def.stretch, Math.atan2(p.vx, p.vy), def.core);
    }
    for (const q of f.orbs) {
      this.glow(facing, toX(q.x), toZ(q.y), 44, c.orb, 0.9);
      this.core(toX(q.x), toZ(q.y), 7, 1, 0, c.orbCore);
    }
    for (const e of f.enemies) if (e.isElite) this.glow(facing, toX(e.x), toZ(e.y), e.radius * 5, c.elite, 0.5, -14);
    let n = 0;
    for (const x of f.fx) {
      const t = x.life / x.max;
      const px = toX(x.x);
      const pz = toZ(x.y);
      if (x.kind === 'flash') this.glow(facing, px, pz, x.size * 2.6, x.color, t, 12);
      else if (x.kind === 'spark') this.glow(facing, px, pz, x.size * 6, x.color, t, 6);
      else if (x.kind === 'ring') this.glow(facing, px, pz, x.size * 2.6 * (1 - t * t), c.ring, t * 0.4, 4);
      else if (n < look.maxScrap) {
        const o = this.o;
        o.position.set(px, Math.sin((1 - t) * Math.PI) * 34, pz);
        o.rotation.set(x.life * x.spin, x.life * x.spin * 0.7, x.spin);
        o.scale.setScalar(x.size * 1.3 * Math.min(1, t * 2));
        o.updateMatrix();
        this.scraps.setMatrixAt(n, o.matrix);
        this.scraps.setColorAt(n++, this.col.set(x.color));
      }
    }
    flush(this.glows, this.glowCount);
    flush(this.cores, this.coreCount);
    flush(this.scraps, n);
  }

  /** 판 밖으로 멀어질수록 1 → 0으로 줄어, 탄이 갑자기 사라지지 않게 한다. */
  private fade(x: number, y: number): number {
    const m = look.shotMargin;
    return Math.min(1 - smooth(0, m.top, -y), 1 - smooth(0, m.side, Math.max(-x, x - this.boardW)));
  }

  private glow(facing: THREE.Quaternion, x: number, z: number, size: number, color: string, power: number, y = 0): void {
    if (this.glowCount >= look.maxGlow) return;
    const o = this.o;
    o.position.set(x, y, z);
    o.quaternion.copy(facing);
    // 밝은 풀밭에서도 색이 유지되게 겹쳐 그리고, 약한 빛은 크기로 표현한다
    o.scale.setScalar(size * Math.sqrt(power));
    o.updateMatrix();
    this.glows.setMatrixAt(this.glowCount, o.matrix);
    this.glows.setColorAt(this.glowCount++, this.col.set(color));
  }

  private core(x: number, z: number, r: number, long: number, turn: number, color: string): void {
    if (this.coreCount >= look.maxGlow) return;
    const o = this.o;
    o.position.set(x, 0, z);
    o.rotation.set(0, turn, 0);
    o.scale.set(r, r, r * long);
    o.updateMatrix();
    this.cores.setMatrixAt(this.coreCount, o.matrix);
    this.cores.setColorAt(this.coreCount++, this.col.set(color));
  }
}
