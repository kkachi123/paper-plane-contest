import * as THREE from 'three';
import { character as c } from '../../config/character.js';
import type { ArmPose, FaceId } from '../character/poses.js';
import { faceTextures } from './faces.js';
import { ball, merge, planeGeometry } from './geometry.js';
import type { Actor } from './StageFrame.js';

interface Limb {
  upper: THREE.Group;
  lower: THREE.Group;
  hand: THREE.Group;
}

const HEAD_Y = 2.42;
const SHOULDER = { x: 0.6, y: 1.42 };
const ARM = 0.52;

/** 머리띠를 두른 2등신 캐릭터. 무대 위에 따로 한 겹으로 그려 어두운 화면에서도 또렷하다. 단위는 머리 반지름 = 1. */
export class CharacterView {
  readonly scene = new THREE.Scene();
  readonly cam = new THREE.OrthographicCamera(0, 360, 0, -640, -2000, 2000);
  private readonly root = new THREE.Group();
  private readonly body = new THREE.Group();
  private readonly head = new THREE.Group();
  private readonly legs: THREE.Group[] = [];
  private readonly right: Limb;
  private readonly left: Limb;
  private readonly fingers: THREE.Mesh;
  private readonly held: THREE.Mesh<THREE.BufferGeometry, THREE.MeshLambertMaterial>;
  private readonly podium: THREE.Mesh;
  private readonly faces = faceTextures();
  private readonly face: THREE.MeshBasicMaterial;
  private readonly mat = new THREE.MeshLambertMaterial({ vertexColors: true });

  constructor() {
    this.scene.add(new THREE.HemisphereLight('#ffffff', '#c9b8a8', 2.1));
    const sun = new THREE.DirectionalLight('#fff4dc', 1.7);
    sun.position.set(-3, 5, 6);
    this.scene.add(sun, this.root);
    this.root.rotation.x = c.viewTilt;
    this.root.add(this.body);

    this.podium = this.part([
      [new THREE.CylinderGeometry(1.75, 1.9, 0.42, 28).translate(0, -0.2, 0), c.podium[0]],
      [new THREE.CylinderGeometry(1.95, 2.05, 0.3, 28).translate(0, -0.55, 0), c.podium[1]],
      [new THREE.CylinderGeometry(2.15, 2.25, 0.3, 28).translate(0, -0.85, 0), c.podium[2]],
    ]);
    this.root.add(this.podium);

    for (const s of [-1, 1]) {
      const leg = new THREE.Group();
      leg.position.set(s * 0.3, 0.72, 0);
      leg.add(this.part([
        [new THREE.CapsuleGeometry(0.24, 0.3, 4, 12).translate(0, -0.3, 0), c.suit],
        [ball(0.29, 0, -0.56, 0.1, 2).scale(1, 0.75, 1.25).translate(0, -0.14, 0), c.shoe],
      ]));
      this.legs.push(leg);
      this.body.add(leg);
    }
    this.body.add(this.part([
      [new THREE.SphereGeometry(0.72, 24, 18).scale(1, 0.98, 0.86).translate(0, 1.12, 0), c.suit],
      [new THREE.BoxGeometry(0.07, 1.02, 0.1).translate(0, 1.14, 0.58), c.stripe],
    ]));
    this.right = this.limb(1);
    this.left = this.limb(-1);

    this.head.position.y = HEAD_Y;
    this.body.add(this.head);
    this.head.add(this.part([
      [new THREE.SphereGeometry(1, 32, 24).scale(1.1, 0.97, 1), c.skin],
      [ball(0.17, 1.1, -0.12, 0, 2), c.skinShade],
      [ball(0.17, -1.1, -0.12, 0, 2), c.skinShade],
      // 머리카락: 뒤통수를 덮고 정수리에 삐죽 솟는다
      [new THREE.SphereGeometry(1.045, 32, 16, 0, Math.PI * 2, 0, Math.PI * 0.36).scale(1.1, 0.98, 1), c.hair],
      [new THREE.SphereGeometry(1.04, 32, 20, Math.PI, Math.PI, 0, Math.PI * 0.72).scale(1.1, 0.98, 1), c.hair],
      ...[-0.4, 0, 0.4].map((a, i): [THREE.BufferGeometry, string] => [new THREE.ConeGeometry(0.22, 0.55, 8).translate(0, 1.12 + (i === 1 ? 0.1 : 0), 0).rotateZ(a), c.hair]),
      // 머리띠와 뒤로 휘날리는 매듭
      [new THREE.CylinderGeometry(0.965, 1.03, 0.24, 36, 1, true).scale(1.1, 1, 1).translate(0, 0.42, 0), c.band],
      [ball(0.16, 0, 0.42, -1.05, 1), c.band],
      [new THREE.BoxGeometry(0.2, 0.07, 0.75).rotateY(0.5).rotateX(-0.35).translate(-0.26, 0.24, -1.35), c.band],
      [new THREE.BoxGeometry(0.2, 0.07, 0.7).rotateY(-0.35).rotateX(-0.6).translate(0.18, 0.12, -1.32), c.band],
      [new THREE.CircleGeometry(0.13, 20).translate(0, 0.42, 1.08), '#ffffff'],
    ]));
    this.face = new THREE.MeshBasicMaterial({ map: this.faces.serious, transparent: true, depthWrite: false });
    const patch = new THREE.SphereGeometry(1.012, 32, 24, Math.PI * 0.5 - 0.98, 1.96, 0.86, 1.62).scale(1.1, 0.97, 1);
    this.head.add(new THREE.Mesh(patch, this.face));

    this.fingers = this.part([
      [new THREE.CapsuleGeometry(0.095, 0.42, 4, 8).translate(0, 0.42, 0.05).rotateZ(0.3), c.skin],
      [new THREE.CapsuleGeometry(0.095, 0.42, 4, 8).translate(0, 0.42, 0.05).rotateZ(-0.3), c.skin],
    ]);
    this.right.hand.add(this.fingers);
    this.held = new THREE.Mesh(new THREE.BufferGeometry(), new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true }));
    this.held.scale.setScalar(c.heldPlane);
    this.root.add(this.held);
  }

  resize(logicalW: number, logicalH: number): void {
    this.cam.right = logicalW;
    this.cam.bottom = -logicalH;
    this.cam.updateProjectionMatrix();
  }

  update(a: Actor): void {
    const p = a.pose;
    this.root.position.set(a.x, -a.y, 0);
    this.root.scale.setScalar(a.size);
    this.podium.visible = a.podium === true;
    const wide = 2 - p.squash;
    this.body.scale.set(wide, p.squash, wide);
    this.body.position.y = p.hop;
    this.body.rotation.set(p.lean * Math.cos(p.turn), p.turn, p.tilt);
    this.head.rotation.set(p.headNod, p.headTurn, p.headTilt);
    this.face.map = this.faces[p.face as FaceId];
    this.legs.forEach((leg, i) => {
      const s = i ? 1 : -1;
      leg.rotation.set(p.stride * s, 0, p.legs * s);
    });
    this.bend(this.right, p.right, 1);
    this.bend(this.left, p.left, -1);
    this.fingers.visible = p.vSign;
    if (p.vSign) this.raiseFingers();
    this.hold(a.holding);
  }

  /** 팔이 어떻게 굽어 있든 손가락 V는 똑바로 선다. */
  private raiseFingers(): void {
    this.root.updateMatrixWorld(true);
    this.right.hand.getWorldQuaternion(this.fingers.quaternion).invert();
  }

  /** 비행기는 손을 따라다니되 늘 하늘 쪽을 향한다. */
  private hold(model?: string): void {
    this.held.visible = model !== undefined;
    if (model === undefined) return;
    this.held.geometry = planeGeometry(model);
    this.root.updateMatrixWorld(true);
    const at = this.right.hand.getWorldPosition(new THREE.Vector3());
    this.root.worldToLocal(at);
    this.held.position.set(at.x, at.y + 0.42, at.z + 0.1);
    this.held.rotation.set(0.75, -0.35, 0.18);
  }

  private bend(l: Limb, p: ArmPose, side: number): void {
    l.upper.rotation.set(p.x, 0, p.out * side);
    l.lower.rotation.set(p.bend, 0, -p.inward * side);
  }

  private limb(side: number): Limb {
    const upper = new THREE.Group();
    upper.position.set(side * SHOULDER.x, SHOULDER.y, 0);
    upper.add(this.part([[new THREE.CapsuleGeometry(0.19, ARM * 0.7, 4, 12).translate(0, -ARM / 2, 0), c.suit]]));
    const lower = new THREE.Group();
    lower.position.y = -ARM;
    lower.add(this.part([[new THREE.CapsuleGeometry(0.17, ARM * 0.6, 4, 12).translate(0, -ARM / 2, 0), c.suit]]));
    const hand = new THREE.Group();
    hand.position.y = -ARM - 0.12;
    hand.add(this.part([[ball(0.23, 0, 0, 0, 2), c.skin]]));
    lower.add(hand);
    upper.add(lower);
    this.body.add(upper);
    return { upper, lower, hand };
  }

  private part(parts: [THREE.BufferGeometry, string][]): THREE.Mesh {
    return new THREE.Mesh(merge(parts, true), this.mat);
  }
}
