import * as THREE from 'three';
import { look } from '../../config/look.js';
import type { GameConfig } from '../../config/types.js';
import { CharacterView } from './CharacterView.js';
import { EffectView } from './EffectView.js';
import { EnemyView } from './EnemyView.js';
import { setRGB } from './geometry.js';
import { LandView } from './LandView.js';
import { PlaneView } from './PlaneView.js';
import { StageCamera } from './StageCamera.js';
import type { IStageView, StageFrame } from './StageFrame.js';

/** 2.5D 무대. 부품들을 모아 한 장을 그린다. 규칙은 평면 그대로 두고 보여 주기만 한다. */
export class StageView implements IStageView {
  private readonly gl: THREE.WebGLRenderer;
  private readonly scene = new THREE.Scene();
  private readonly camera = new StageCamera();
  private readonly land: LandView;
  private readonly plane: PlaneView;
  private readonly enemies: EnemyView;
  private readonly effects: EffectView;
  private readonly character = new CharacterView();
  private readonly curtain = new THREE.Scene();
  private readonly curtainMat: THREE.MeshBasicMaterial;
  private readonly sky = new THREE.Color();
  private readonly cx: number;
  private h: number;

  constructor(
    canvas: HTMLCanvasElement,
    private readonly config: GameConfig,
  ) {
    this.cx = config.world.width / 2;
    this.h = config.world.minHeight;
    this.gl = new THREE.WebGLRenderer({ canvas, antialias: true, stencil: true, powerPreference: 'high-performance' });
    this.gl.autoClear = false;
    const s = this.scene;
    s.background = this.sky;
    s.fog = this.camera.fog;
    s.add(new THREE.HemisphereLight('#eaf6ff', '#8a9a70', 1.7));
    const sun = new THREE.DirectionalLight('#fff1cf', 2.3);
    sun.position.set(-220, 300, -120);
    s.add(sun);
    this.land = new LandView(s, this.cx);
    this.enemies = new EnemyView(s, () => -config.spawn.approach.depth);
    this.plane = new PlaneView(s);
    this.effects = new EffectView(s, config.shots, config.world.width);
    this.curtainMat = new THREE.MeshBasicMaterial({ color: config.theme.curtain, transparent: true, depthTest: false, depthWrite: false });
    this.curtain.add(new THREE.Mesh(new THREE.PlaneGeometry(4000, 4000), this.curtainMat));
  }

  resize(cssW: number, cssH: number, logicalH: number): void {
    this.h = logicalH;
    this.gl.setPixelRatio(Math.min(window.devicePixelRatio || 1, look.maxDpr));
    this.gl.setSize(cssW, cssH, false);
    this.camera.fit(cssW / cssH, logicalH, this.cx);
    this.character.resize(this.config.world.width, logicalH);
  }

  render(f: StageFrame): void {
    const toX = (x: number): number => x - this.cx;
    const toZ = (y: number): number => y - this.h;
    setRGB(this.sky, f.scenery.color('sky', f.distance + this.h));
    this.camera.fog.color.copy(this.sky);
    this.land.update(f.scenery, f.distance, this.h);
    this.plane.update(f.plane, toX(f.plane?.x ?? this.cx), toZ(f.plane?.y ?? 0), f.time);
    this.enemies.update(f.enemies, toX, toZ, f.time);
    this.camera.follow(toX(f.plane?.x ?? this.cx), f.time, f.shake);
    this.effects.update(f, toX, toZ, this.camera.cam.quaternion);
    this.gl.clear();
    this.gl.render(this.scene, this.camera.cam);
    if (f.dim > 0) {
      this.curtainMat.opacity = f.dim;
      this.gl.render(this.curtain, this.character.cam);
    }
    if (f.actor) {
      this.character.update(f.actor);
      this.gl.clearDepth();
      this.gl.render(this.character.scene, this.character.cam);
    }
  }
}
