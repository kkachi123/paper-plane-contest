import * as THREE from 'three';
import { seeded } from '../../src/core/math.js';
import type { Enemy } from '../../src/game/entities/Enemy.js';
import type { DemoRun } from '../DemoRun.js';
import type { ILookView } from '../ILookView.js';
import { look, type PropKind } from '../config.js';
import { mix, smooth, type RGB } from '../Scenery.js';
import { planeFaces, type PlaneDef } from '../planes.js';
import { alertTexture, cloudGeometry, enemyModels, facesGeometry, glowTexture, propModels, type EnemyModel } from './models3d.js';

const c = look.colors;
/** 게임은 y=0 평면에서 벌어지고, 땅은 그 아래에 있다. */
const cfg = {
  groundY: -130,
  waterY: -134,
  cloudY: -48,
  fov: 46,
  pitchDeg: 52,
  ahead: 1560,
  behind: 160,
  /** 가장 높은 물체(산)의 키 */
  tallest: 130,
  halfW: 760,
  clouds: 10,
  colW: 38,
  rowD: 34,
  shadowShift: 46,
  maxProps: 700,
  maxGlow: 500,
  maxScrap: 260,
  trail: 24,
  planeScale: 1.3,
  closeUp: { up: 132, back: 186, aimBack: 30 },
};

const setRGB = (col: THREE.Color, v: RGB): THREE.Color => col.setRGB(v[0] / 255, v[1] / 255, v[2] / 255, THREE.SRGBColorSpace);

interface EnemyNode {
  root: THREE.Group;
  mat: THREE.MeshLambertMaterial;
  wings: THREE.Mesh[];
  ring: THREE.Mesh;
  alert: THREE.Sprite;
}

/** 2.5D 화면: 규칙은 평면 그대로 두고, 모형과 기울인 카메라로 보여 준다. */
export class View3D implements ILookView {
  private readonly gl: THREE.WebGLRenderer;
  private readonly scene = new THREE.Scene();
  private readonly cam = new THREE.PerspectiveCamera(cfg.fov, 0.5, 10, 2600);
  private readonly camHome = new THREE.Vector3();
  private readonly fog = new THREE.Fog(0xffffff, 600, 1300);
  private readonly land = new THREE.Group();
  private readonly terrain: THREE.Mesh<THREE.BufferGeometry, THREE.MeshLambertMaterial>;
  private readonly water: THREE.Mesh<THREE.PlaneGeometry, THREE.MeshLambertMaterial>;
  private readonly propMesh = new Map<PropKind, THREE.InstancedMesh>();
  private readonly clouds: THREE.Mesh[] = [];
  private readonly plane = new THREE.Group();
  private readonly planeBody: THREE.Mesh<THREE.BufferGeometry, THREE.MeshLambertMaterial>;
  private readonly planeShadow: THREE.Mesh<THREE.BufferGeometry, THREE.MeshBasicMaterial>;
  private planeDef: PlaneDef | null = null;
  /** 가까이 보기: 전투를 숨기고 비행기를 크게 돌려 본다 */
  closeUp = false;
  private turn = -0.7;
  private readonly glows: THREE.InstancedMesh;
  private readonly cores: THREE.InstancedMesh;
  private readonly scraps: THREE.InstancedMesh;
  private readonly shadows: THREE.InstancedMesh;
  private readonly trail: THREE.Mesh<THREE.BufferGeometry, THREE.MeshBasicMaterial>;
  private readonly trailPts: { x: number; z: number }[] = [];
  private readonly models = new Map<string, EnemyModel>();
  private readonly nodes = new Map<number, EnemyNode>();
  private readonly alertTex = alertTexture();
  private readonly ringGeo = new THREE.TorusGeometry(1, 0.07, 6, 36).rotateX(Math.PI / 2);
  private readonly o = new THREE.Object3D();
  private readonly col = new THREE.Color();
  private lastRow = NaN;
  private h = 640;
  private readonly cols = Math.ceil((cfg.halfW * 2) / cfg.colW);
  private readonly rows = Math.ceil((cfg.ahead + cfg.behind) / cfg.rowD) + 2;

  constructor(canvas: HTMLCanvasElement) {
    this.gl = new THREE.WebGLRenderer({ canvas, antialias: true, stencil: true, powerPreference: 'high-performance' });
    const s = this.scene;
    s.background = new THREE.Color('#bfe2ec');
    s.fog = this.fog;
    s.add(new THREE.HemisphereLight('#eaf6ff', '#8a9a70', 1.7));
    const sun = new THREE.DirectionalLight('#fff1cf', 2.3);
    sun.position.set(-220, 300, -120);
    s.add(sun, this.land);

    const geo = new THREE.BufferGeometry();
    const tris = this.cols * this.rows * 2;
    geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(tris * 9), 3));
    geo.setAttribute('color', new THREE.BufferAttribute(new Float32Array(tris * 9), 3));
    this.terrain = new THREE.Mesh(geo, new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true }));
    this.terrain.frustumCulled = false;
    this.water = new THREE.Mesh(new THREE.PlaneGeometry(cfg.halfW * 2, cfg.ahead + cfg.behind).rotateX(-Math.PI / 2), new THREE.MeshLambertMaterial({ transparent: true, opacity: 0.86 }));
    this.water.position.set(0, cfg.waterY, -(cfg.ahead - cfg.behind) / 2);
    this.land.add(this.terrain);
    s.add(this.water);

    const flat = new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true });
    for (const kind of Object.keys(propModels) as PropKind[]) {
      const im = this.instanced(propModels[kind](), flat, cfg.maxProps);
      this.propMesh.set(kind, im);
      this.land.add(im);
    }
    const cloudMat = new THREE.MeshLambertMaterial({ vertexColors: true, transparent: true, opacity: 0.88, emissive: '#8fa9c4', emissiveIntensity: 0.35 });
    for (let i = 0; i < cfg.clouds; i++) {
      const cl = new THREE.Mesh(cloudGeometry(i), cloudMat);
      this.clouds.push(cl);
      s.add(cl);
    }

    const blob = new THREE.MeshBasicMaterial({ color: '#0d2a33', transparent: true, opacity: 0.26, depthWrite: false, depthTest: false });
    this.shadows = this.instanced(new THREE.CircleGeometry(1, 18).rotateX(-Math.PI / 2), blob, 60);
    this.shadows.renderOrder = 1;
    const add = new THREE.MeshBasicMaterial({ map: glowTexture(), transparent: true, depthWrite: false });
    this.glows = this.instanced(new THREE.PlaneGeometry(1, 1), add, cfg.maxGlow);
    this.glows.renderOrder = 3;
    this.cores = this.instanced(new THREE.IcosahedronGeometry(1, 1), new THREE.MeshBasicMaterial(), cfg.maxGlow);
    this.scraps = this.instanced(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ side: THREE.DoubleSide, fog: false }), cfg.maxScrap);
    s.add(this.shadows, this.glows, this.cores, this.scraps);

    this.planeBody = new THREE.Mesh(new THREE.BufferGeometry(), new THREE.MeshLambertMaterial({ color: '#e9ebf2', vertexColors: true, flatShading: true, emissive: '#5d7fb0', emissiveIntensity: 0.08, fog: false }));
    this.plane.add(this.planeBody);
    // 비행기 모형을 납작하게 눌러 실제 모양의 그림자를 만든다. 스텐실로 겹친 면이 두 번 어두워지지 않게 한다
    this.planeShadow = new THREE.Mesh(this.planeBody.geometry, new THREE.MeshBasicMaterial({
      color: '#0d2a33', transparent: true, opacity: 0.34, depthWrite: false, depthTest: false, side: THREE.DoubleSide,
      stencilWrite: true, stencilRef: 1, stencilFunc: THREE.NotEqualStencilFunc, stencilZPass: THREE.ReplaceStencilOp,
    }));
    this.planeShadow.renderOrder = 1;
    this.plane.scale.setScalar(cfg.planeScale);
    s.add(this.plane, this.planeShadow);
    const tg = new THREE.BufferGeometry();
    tg.setAttribute('position', new THREE.BufferAttribute(new Float32Array((cfg.trail - 1) * 36), 3));
    this.trail = new THREE.Mesh(tg, new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.45, side: THREE.DoubleSide, depthWrite: false, fog: false }));
    this.trail.frustumCulled = false;
    s.add(this.trail);
  }

  resize(cssW: number, cssH: number, logicalH: number): void {
    this.h = logicalH;
    this.gl.setPixelRatio(Math.min(window.devicePixelRatio || 1, look.maxDpr));
    this.gl.setSize(cssW, cssH, false);
    this.cam.aspect = cssW / cssH;
    this.cam.updateProjectionMatrix();
    this.frameCamera();
  }

  /** 기체가 움직이는 범위의 네 모서리가 모두 화면에 들어오는 가장 가까운 거리를 찾는다. */
  private frameCamera(): void {
    const a = (cfg.pitchDeg * Math.PI) / 180;
    const corners = [[-180, 0], [180, 0], [-180, -this.h], [180, -this.h]].map(([x, z]) => new THREE.Vector3(x, 0, z));
    const v = new THREE.Vector3();
    const fits = (dist: number, z: number): { ok: boolean; low: number; high: number } => {
      this.cam.position.set(0, Math.sin(a) * dist, z + Math.cos(a) * dist);
      this.cam.lookAt(0, 0, z);
      this.cam.updateMatrixWorld();
      let ok = true;
      let low = 1;
      let high = -1;
      for (const p of corners) {
        v.copy(p).project(this.cam);
        if (Math.abs(v.x) > 1.02) ok = false;
        low = Math.min(low, v.y);
        high = Math.max(high, v.y);
      }
      return { ok: ok && low >= -1.02 && high <= 0.94, low, high };
    };
    let z = -this.h * 0.45;
    let dist = 300;
    for (; dist < 1800; dist += 10) {
      // 아래쪽 끝이 화면 바닥에 닿도록 바라보는 점을 옮긴다
      let lo = -this.h;
      let hi = 0;
      for (let i = 0; i < 14; i++) {
        z = (lo + hi) / 2;
        if (fits(dist, z).low < -1) lo = z;
        else hi = z;
      }
      if (fits(dist, z).ok) break;
    }
    this.camHome.copy(this.cam.position);
    // 안개는 카메라가 보는 방향의 깊이로 계산된다. 땅이 끝나기 전에 하늘색으로 완전히 덮이게 맞춘다
    const depth = (y: number, zz: number): number => -v.set(0, y, zz).applyMatrix4(this.cam.matrixWorldInverse).z;
    this.fog.near = depth(0, -this.h * 0.8);
    this.fog.far = depth(cfg.groundY + cfg.tallest, -cfg.ahead) * 0.97;
  }

  render(run: DemoRun): void {
    const s = run.scenery;
    const sky = setRGB(this.col, s.color('sky', run.distance + this.h));
    (this.scene.background as THREE.Color).copy(sky);
    this.fog.color.copy(sky);
    setRGB(this.water.material.color, s.color('water', run.distance + this.h * 0.5));
    this.land.position.z = run.distance;
    const row = Math.floor(run.distance / cfg.rowD);
    if (row !== this.lastRow) {
      this.lastRow = row;
      this.buildTerrain(run, row);
      this.placeProps(run);
    }
    this.placeClouds(run);
    this.placePlayer(run);
    this.placeEnemies(run);
    this.placeShots(run);
    this.placeScraps(run);
    const k = run.fx.shake * 7;
    const p = run.world.player;
    if (this.closeUp) {
      const t = this.plane.position;
      this.cam.position.set(t.x, cfg.closeUp.up, t.z + cfg.closeUp.back);
      this.cam.lookAt(t.x, 0, t.z + cfg.closeUp.aimBack);
    } else {
      this.cam.position.set(this.camHome.x + (p.x - 180) * 0.12 + Math.sin(run.time * 71) * k, this.camHome.y + Math.cos(run.time * 83) * k, this.camHome.z);
      this.cam.rotation.set((-cfg.pitchDeg * Math.PI) / 180, 0, 0);
    }
    for (const o of [this.glows, this.cores, this.scraps, this.trail, this.shadows]) o.visible = !this.closeUp;
    for (const node of this.nodes.values()) node.root.visible = !this.closeUp;
    this.gl.render(this.scene, this.cam);
  }

  /** 가까이 보기에서 비행기를 돌린다(라디안). */
  spin(by: number): void {
    this.turn += by;
  }

  private z(y: number): number {
    return y - this.h;
  }

  private height(run: DemoRun, x: number, d: number): number {
    const s = run.scenery;
    const off = Math.abs(x - s.riverX(d)) - s.riverWidth(d) / 2;
    const bank = smooth(-18, 26, off);
    const i = Math.round(x / cfg.colW);
    const j = Math.round(d / cfg.rowD);
    const hills = Math.max(0, Math.sin(x * 0.011 + d * 0.006) + Math.sin(d * 0.013 - x * 0.007) + 1.2) * 0.5 + seeded(i, j) * 0.5;
    return cfg.groundY - 24 * (1 - bank) + hills * s.hill(d) * smooth(0, 150, off);
  }

  private buildTerrain(run: DemoRun, row: number): void {
    const s = run.scenery;
    const pos = this.terrain.geometry.getAttribute('position') as THREE.BufferAttribute;
    const col = this.terrain.geometry.getAttribute('color') as THREE.BufferAttribute;
    const first = row - Math.ceil(cfg.behind / cfg.rowD);
    const nx = this.cols + 1;
    const pts: { x: number; y: number; z: number; c: THREE.Color }[] = [];
    for (let j = 0; j <= this.rows; j++) {
      const d = (first + j) * cfg.rowD;
      const ground = s.color('ground', d);
      const alt = s.color('groundAlt', d);
      const shore = s.color('shore', d);
      for (let i = 0; i < nx; i++) {
        const gx = 180 - cfg.halfW + i * cfg.colW + (j % 2 === (first & 1) ? 0 : cfg.colW * 0.4);
        const off = Math.abs(gx - s.riverX(d)) - s.riverWidth(d) / 2;
        const tone = mix(ground, alt, Math.min(1, seeded(i, first + j) * 0.55 + (Math.sin(gx * 0.012 + d * 0.009) + 1) * 0.25));
        pts.push({ x: gx - 180, y: this.height(run, gx, d), z: -d, c: setRGB(new THREE.Color(), mix(shore, tone, smooth(4, 34, off))) });
      }
    }
    let n = 0;
    const put = (p: (typeof pts)[number]): void => {
      pos.setXYZ(n, p.x, p.y, p.z);
      col.setXYZ(n++, p.c.r, p.c.g, p.c.b);
    };
    for (let j = 0; j < this.rows; j++) {
      for (let i = 0; i < this.cols; i++) {
        const a = pts[j * nx + i];
        const b = pts[j * nx + i + 1];
        const e = pts[(j + 1) * nx + i];
        const f = pts[(j + 1) * nx + i + 1];
        for (const p of [a, b, e, b, f, e]) put(p);
      }
    }
    pos.needsUpdate = col.needsUpdate = true;
    this.terrain.geometry.computeVertexNormals();
  }

  private placeProps(run: DemoRun): void {
    const used = new Map<PropKind, number>();
    const o = this.o;
    for (const p of run.scenery.props(run.distance - cfg.behind, run.distance + cfg.ahead)) {
      const im = this.propMesh.get(p.kind)!;
      const n = used.get(p.kind) ?? 0;
      if (n >= cfg.maxProps) continue;
      const wet = p.kind === 'island' || run.scenery.riverWidth(p.d) > 900;
      o.position.set(p.x - 180, wet ? cfg.waterY - 2 : this.height(run, p.x, p.d) - 2, -p.d);
      o.rotation.set(0, p.seed, 0);
      o.scale.setScalar(p.size);
      o.updateMatrix();
      im.setMatrixAt(n, o.matrix);
      im.setColorAt(n, this.col.setHSL(0, 0, 0.82 + seeded(p.seed, 3) * 0.18));
      used.set(p.kind, n + 1);
    }
    for (const [kind, im] of this.propMesh) this.flush(im, used.get(kind) ?? 0);
  }

  private placeClouds(run: DemoRun): void {
    const list = run.scenery.clouds(run.distance, this.h, cfg.ahead);
    this.clouds.forEach((m, i) => {
      const cl = list.find((q) => ((q.seed % cfg.clouds) + cfg.clouds) % cfg.clouds === i);
      m.visible = !!cl;
      if (cl) {
        m.position.set((cl.x - 180) * 1.35, cfg.cloudY, -cl.up);
        m.scale.setScalar(cl.size / 78);
      }
    });
  }

  private placePlayer(run: DemoRun): void {
    const p = run.world.player;
    const z = this.z(p.y);
    if (this.planeDef !== run.plane) {
      this.planeDef = run.plane;
      this.planeBody.geometry.dispose();
      this.planeBody.geometry = this.planeShadow.geometry = facesGeometry(planeFaces(run.plane));
    }
    const sway = Math.sin(run.time * 1.7) * 0.07;
    this.plane.position.set(p.x - 180, Math.sin(run.time * 2.6) * 3, z);
    // 살짝 기수를 들어 접힌 몸통과 날개 각도가 보이게 한다
    if (this.closeUp) this.plane.rotation.set(0.1, this.turn, sway);
    else this.plane.rotation.set(0.24 - run.climb * 0.45, -run.bank * 0.3, sway - run.bank * 0.95);
    this.plane.visible = this.closeUp || !(p.health.invincibleLeft > 0 && Math.floor(run.time * 14) % 2 === 0);
    this.planeShadow.position.set(p.x - 180 + cfg.shadowShift, cfg.groundY + 8, z + cfg.shadowShift * 0.4);
    this.planeShadow.rotation.copy(this.plane.rotation);
    this.planeShadow.scale.set(cfg.planeScale, 0.001, cfg.planeScale);
    this.planeShadow.rotation.x = this.planeShadow.rotation.z = 0;
    this.planeShadow.scale.x *= Math.cos(this.plane.rotation.z);

    this.trailPts.unshift({ x: p.x - 180, z });
    this.trailPts.length = Math.min(this.trailPts.length, cfg.trail);
    const pos = this.trail.geometry.getAttribute('position') as THREE.BufferAttribute;
    let n = 0;
    const tip = run.plane.tip[0] * cfg.planeScale;
    const tail = run.plane.tip[2] * cfg.planeScale;
    for (const side of [-1, 1]) {
      for (let i = 1; i < cfg.trail; i++) {
        const a = this.trailPts[Math.min(i - 1, this.trailPts.length - 1)];
        const b = this.trailPts[Math.min(i, this.trailPts.length - 1)];
        const wa = 1.6 * (1 - (i - 1) / cfg.trail);
        const wb = 1.6 * (1 - i / cfg.trail);
        const ax = a.x + side * tip;
        const bx = b.x + side * tip;
        const az = a.z + tail + (i - 1) * 4;
        const bz = b.z + tail + i * 4;
        for (const [x, zz] of [[ax - wa, az], [ax + wa, az], [bx - wb, bz], [ax + wa, az], [bx + wb, bz], [bx - wb, bz]]) pos.setXYZ(n++, x, run.plane.tip[1] * cfg.planeScale, zz);
      }
    }
    pos.needsUpdate = true;
  }

  private placeEnemies(run: DemoRun): void {
    const live = new Set<number>();
    let n = 0;
    const shade = (x: number, z: number, r: number): void => {
      this.o.position.set(x + cfg.shadowShift, cfg.groundY + 8, z + cfg.shadowShift * 0.4);
      this.o.rotation.set(0, 0, 0);
      this.o.scale.set(r, 1, r);
      this.o.updateMatrix();
      this.shadows.setMatrixAt(n++, this.o.matrix);
    };
    for (const e of run.world.enemies) {
      live.add(e.id);
      const node = this.nodes.get(e.id) ?? this.makeEnemy(e);
      const x = e.x - 180;
      const z = this.z(e.y);
      if (n < 60) shade(x, z, e.radius * smooth(-look.approach.depth, 0, e.y));
      node.root.position.set(x, 0, z);
      const seen = smooth(-look.approach.depth, -look.approach.depth * 0.6, e.y);
      node.root.scale.setScalar(Math.max(0.01, e.radius * seen * (e.isFlashing ? 1.14 : 1)));
      node.root.rotation.set(e.def.shape === 'crumpledBall' ? Math.sin(e.age * 3) * 0.3 : 0.15, 0, Math.sin(e.age * 2.4) * 0.22);
      node.mat.emissiveIntensity = e.isFlashing ? 0.8 : 0.08;
      node.wings.forEach((w, i) => (w.rotation.z = (i ? -1 : 1) * (0.25 + Math.sin(e.age * 30) * 0.6)));
      node.ring.visible = e.isElite;
      node.ring.scale.setScalar(1.45 + Math.sin(run.time * 6) * 0.06);
      node.alert.visible = e.alert;
    }
    this.flush(this.shadows, n);
    for (const [id, node] of this.nodes) {
      if (live.has(id)) continue;
      this.scene.remove(node.root);
      node.mat.dispose();
      node.alert.material.dispose();
      this.nodes.delete(id);
    }
  }

  private makeEnemy(e: Enemy): EnemyNode {
    let model = this.models.get(e.def.shape);
    if (!model) this.models.set(e.def.shape, (model = enemyModels[e.def.shape]()));
    const mat = new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true, side: THREE.DoubleSide, emissive: '#ffffff', emissiveIntensity: 0.08 });
    const root = new THREE.Group();
    root.add(new THREE.Mesh(model.body, mat));
    const wings: THREE.Mesh[] = [];
    if (model.wing) {
      for (const s of [1, -1]) {
        const w = new THREE.Mesh(model.wing, mat);
        w.scale.x = s;
        wings.push(w);
        root.add(w);
      }
    }
    const ring = new THREE.Mesh(this.ringGeo, View3D.ringMat);
    const alert = new THREE.Sprite(new THREE.SpriteMaterial({ map: this.alertTex, depthTest: false, fog: false }));
    alert.position.set(0, 1.4, -1.6);
    alert.scale.setScalar(2);
    alert.renderOrder = 5;
    root.add(ring, alert);
    this.scene.add(root);
    const node = { root, mat, wings, ring, alert };
    this.nodes.set(e.id, node);
    return node;
  }

  private static readonly ringMat = new THREE.MeshBasicMaterial({ color: c.elite });

  /** 판 밖으로 멀어질수록 1 → 0으로 줄어, 탄이 갑자기 사라지지 않게 한다. */
  private fade(x: number, y: number): number {
    const m = look.shotMargin;
    return Math.min(1 - smooth(0, m.top, -y), 1 - smooth(0, m.side, Math.max(-x, x - 360)));
  }

  private placeShots(run: DemoRun): void {
    let g = 0;
    let k = 0;
    const o = this.o;
    const glow = (x: number, z: number, size: number, color: string, power: number, y = 0): void => {
      if (g >= cfg.maxGlow) return;
      o.position.set(x, y, z);
      o.quaternion.copy(this.cam.quaternion);
      // 밝은 풀밭에서도 색이 유지되게 겹쳐 그리고, 약한 빛은 크기로 표현한다
      o.scale.setScalar(size * Math.sqrt(power));
      o.updateMatrix();
      this.glows.setMatrixAt(g, o.matrix);
      this.glows.setColorAt(g++, this.col.set(color));
    };
    const core = (x: number, z: number, r: number, long: number, turn: number, color: string): void => {
      if (k >= cfg.maxGlow) return;
      o.position.set(x, 0, z);
      o.rotation.set(0, turn, 0);
      o.scale.set(r, r, r * long);
      o.updateMatrix();
      this.cores.setMatrixAt(k, o.matrix);
      this.cores.setColorAt(k++, this.col.set(color));
    };
    for (const p of run.world.projectiles) {
      const x = p.x - 180;
      const z = this.z(p.y);
      const r = Math.max(4.5, p.radius) * this.fade(p.x, p.y);
      const color = p.hostile ? c.hostile : p.spec.tag === 'missile' ? c.missile : c.shot;
      glow(x, z, r * 6.5, color, 0.85);
      core(x, z, p.hostile ? r * 1.15 : r * 0.6, p.hostile ? 1 : 2.8, Math.atan2(p.vx, p.vy), p.hostile ? color : '#fff6d8');
    }
    for (const q of run.orbs) {
      glow(q.x - 180, this.z(q.y), 44, c.orb, 0.9);
      core(q.x - 180, this.z(q.y), 7, 1, 0, '#c9f4ff');
    }
    for (const e of run.world.enemies) if (e.isElite) glow(e.x - 180, this.z(e.y), e.radius * 5, c.elite, 0.5, -14);
    for (const f of run.fx.list) {
      const t = f.life / f.max;
      if (f.kind === 'flash') glow(f.x - 180, this.z(f.y), f.size * 2.6, f.color, t, 12);
      else if (f.kind === 'spark') glow(f.x - 180, this.z(f.y), f.size * 6, f.color, t, 6);
      else if (f.kind === 'ring') glow(f.x - 180, this.z(f.y), f.size * 2.6 * (1 - t * t), '#ffffff', t * 0.4, 4);
    }
    this.flush(this.glows, g);
    this.flush(this.cores, k);
  }

  private placeScraps(run: DemoRun): void {
    let n = 0;
    const o = this.o;
    for (const f of run.fx.list) {
      if (f.kind !== 'scrap' || n >= cfg.maxScrap) continue;
      const age = f.max - f.life;
      o.position.set(f.x - 180, Math.sin((age / f.max) * Math.PI) * 34, this.z(f.y));
      o.rotation.set(f.life * f.spin, f.life * f.spin * 0.7, f.spin);
      o.scale.setScalar(f.size * 1.3 * Math.min(1, (f.life / f.max) * 2));
      o.updateMatrix();
      this.scraps.setMatrixAt(n, o.matrix);
      this.scraps.setColorAt(n++, this.col.set(f.color));
    }
    this.flush(this.scraps, n);
  }

  private instanced(geo: THREE.BufferGeometry, mat: THREE.Material, max: number): THREE.InstancedMesh {
    const im = new THREE.InstancedMesh(geo, mat, max);
    im.frustumCulled = false;
    im.setColorAt(0, this.col.set('#ffffff'));
    im.count = 0;
    return im;
  }

  private flush(im: THREE.InstancedMesh, count: number): void {
    im.count = count;
    im.instanceMatrix.needsUpdate = true;
    if (im.instanceColor) im.instanceColor.needsUpdate = true;
  }
}
