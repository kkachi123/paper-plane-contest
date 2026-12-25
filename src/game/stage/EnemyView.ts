import * as THREE from 'three';
import { look } from '../../config/look.js';
import type { Enemy } from '../entities/Enemy.js';
import { smooth } from '../scenery/Scenery.js';
import { enemyModels } from './enemyModels.js';
import { alertTexture, flush, instanced, merge, outlineOf, type Part } from './geometry.js';

/** 한 번 만들어 같은 종류의 적이 나눠 쓰는 모양. */
interface Shapes {
  body: THREE.BufferGeometry;
  bodyLine: THREE.BufferGeometry;
  wing?: THREE.BufferGeometry;
  wingLine?: THREE.BufferGeometry;
  shades: THREE.BufferGeometry;
  tilt: number;
}

interface Node {
  root: THREE.Group;
  mat: THREE.MeshLambertMaterial;
  wings: THREE.Mesh[];
  alert: THREE.Sprite;
  ring: THREE.Mesh | null;
  tilt: number;
}

/** 적 모형과 그림자. 적이 생기고 사라지는 대로 모형을 붙였다 뗀다. */
export class EnemyView {
  private readonly models = new Map<string, Shapes>();
  private readonly nodes = new Map<number, Node>();
  private readonly shadows: THREE.InstancedMesh;
  private readonly alertTex = alertTexture();
  private readonly ringGeo = new THREE.TorusGeometry(1, 0.07, 6, 36).rotateX(Math.PI / 2);
  private readonly ringMat = new THREE.MeshBasicMaterial({ color: look.colors.elite });
  private readonly shadesMat = new THREE.MeshBasicMaterial({ vertexColors: true });
  private readonly lineMat = new THREE.MeshBasicMaterial({ color: look.colors.outline, side: THREE.BackSide });
  private readonly o = new THREE.Object3D();

  /** farY: 적이 나타나는 곳(판 위쪽 끝 기준, 음수) */
  constructor(
    private readonly scene: THREE.Scene,
    private readonly farY: () => number,
  ) {
    const blob = new THREE.MeshBasicMaterial({ color: look.colors.shadow, transparent: true, opacity: 0.26, depthWrite: false, depthTest: false });
    this.shadows = instanced(new THREE.CircleGeometry(1, 18).rotateX(-Math.PI / 2), blob, look.maxShadow);
    this.shadows.renderOrder = 1;
    scene.add(this.shadows);
  }

  update(enemies: readonly Enemy[], toX: (x: number) => number, toZ: (y: number) => number, time: number): void {
    const live = new Set<number>();
    const far = this.farY();
    let n = 0;
    for (const e of enemies) {
      live.add(e.id);
      const node = this.nodes.get(e.id) ?? this.make(e);
      const x = toX(e.x);
      const z = toZ(e.y);
      if (n < look.maxShadow) {
        this.o.position.set(x + look.shadowShift, look.groundY + 8, z + look.shadowShift * 0.4);
        this.o.scale.setScalar(Math.max(0.01, e.radius * smooth(far, 0, e.y)));
        this.o.updateMatrix();
        this.shadows.setMatrixAt(n++, this.o.matrix);
      }
      node.root.position.set(x, 0, z);
      node.root.scale.setScalar(Math.max(0.01, e.radius * smooth(far, far * 0.6, e.y) * (e.isFlashing ? 1.14 : 1)));
      node.root.rotation.set(-node.tilt, 0, Math.sin(e.age * 2.4) * 0.22);
      node.mat.emissiveIntensity = e.isFlashing ? 0.8 : 0.08;
      node.wings.forEach((w, i) => (w.rotation.z = (i ? -1 : 1) * (0.2 + Math.sin(e.age * 24) * 0.55)));
      node.ring?.scale.setScalar(1.45 + Math.sin(time * 6) * 0.06);
      node.alert.visible = e.alert;
    }
    flush(this.shadows, n);
    for (const [id, node] of this.nodes) {
      if (live.has(id)) continue;
      this.scene.remove(node.root);
      node.mat.dispose();
      node.alert.material.dispose();
      this.nodes.delete(id);
    }
  }

  private shapes(shape: string): Shapes {
    let m = this.models.get(shape);
    if (!m) {
      const make = enemyModels[shape];
      if (!make) throw new Error(`Unknown enemy model: '${shape}'`);
      const { body, face, wing, shades, tilt } = make();
      const line = (parts: Part[]): THREE.BufferGeometry => outlineOf(parts, look.outlineWidth, look.colors.outline);
      m = { tilt, body: merge([...body, ...face]), bodyLine: line(body), shades: merge(shades), ...(wing ? { wing: merge(wing), wingLine: line(wing) } : {}) };
      this.models.set(shape, m);
    }
    return m;
  }

  private make(e: Enemy): Node {
    const model = this.shapes(e.def.shape);
    const mat = new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true, side: THREE.DoubleSide, emissive: '#ffffff', emissiveIntensity: 0.08 });
    const root = new THREE.Group();
    root.add(new THREE.Mesh(model.body, mat), new THREE.Mesh(model.bodyLine, this.lineMat));
    const wings: THREE.Mesh[] = [];
    if (model.wing) {
      for (const s of [1, -1]) {
        const w = new THREE.Mesh(model.wing, mat);
        w.add(new THREE.Mesh(model.wingLine, this.lineMat));
        w.scale.x = s;
        wings.push(w);
        root.add(w);
      }
    }
    let ring: THREE.Mesh | null = null;
    if (e.isElite) {
      ring = new THREE.Mesh(this.ringGeo, this.ringMat);
      ring.rotation.x = model.tilt;
      root.add(ring, new THREE.Mesh(model.shades, this.shadesMat));
    }
    const alert = new THREE.Sprite(new THREE.SpriteMaterial({ map: this.alertTex, depthTest: false, fog: false }));
    alert.position.set(0, 1.4, -1.6);
    alert.scale.setScalar(2);
    alert.renderOrder = 5;
    root.add(alert);
    this.scene.add(root);
    const node = { root, mat, wings, ring, alert, tilt: model.tilt };
    this.nodes.set(e.id, node);
    return node;
  }
}
