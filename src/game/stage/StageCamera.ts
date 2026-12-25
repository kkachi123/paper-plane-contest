import * as THREE from 'three';
import { look } from '../../config/look.js';

const c = look.camera;

/** 기울인 카메라. 판 전체가 화면에 꼭 맞게 들어오는 자리를 찾고, 땅끝을 안개로 가린다. */
export class StageCamera {
  readonly cam = new THREE.PerspectiveCamera(c.fov, 0.5, c.near, c.far);
  readonly fog = new THREE.Fog(0xffffff, 600, 1300);
  private readonly home = new THREE.Vector3();

  fit(aspect: number, h: number, halfW: number): void {
    this.cam.aspect = aspect;
    this.cam.updateProjectionMatrix();
    const a = (c.pitchDeg * Math.PI) / 180;
    const corners = [[-halfW, 0], [halfW, 0], [-halfW, -h], [halfW, -h]].map(([x, z]) => new THREE.Vector3(x, 0, z));
    const v = new THREE.Vector3();
    const fits = (dist: number, z: number): { ok: boolean; low: number } => {
      this.cam.position.set(0, Math.sin(a) * dist, z + Math.cos(a) * dist);
      this.cam.lookAt(0, 0, z);
      this.cam.updateMatrixWorld();
      let wide = 0;
      let low = 1;
      let high = -1;
      for (const p of corners) {
        v.copy(p).project(this.cam);
        wide = Math.max(wide, Math.abs(v.x));
        low = Math.min(low, v.y);
        high = Math.max(high, v.y);
      }
      return { ok: wide <= 1.02 && low >= -1.02 && high <= 0.94, low };
    };
    for (let dist = 300; dist < 1800; dist += 10) {
      // 판의 아래쪽 끝이 화면 바닥에 닿도록 바라보는 점을 옮긴다
      let lo = -h;
      let hi = 0;
      let z = 0;
      for (let i = 0; i < 14; i++) {
        z = (lo + hi) / 2;
        if (fits(dist, z).low < -1) lo = z;
        else hi = z;
      }
      if (fits(dist, z).ok) break;
    }
    this.home.copy(this.cam.position);
    // 안개는 카메라가 보는 방향의 깊이로 계산된다. 땅이 끝나기 전에 하늘색으로 완전히 덮이게 맞춘다
    const depth = (y: number, zz: number): number => -v.set(0, y, zz).applyMatrix4(this.cam.matrixWorldInverse).z;
    this.fog.near = depth(0, -h * 0.8);
    this.fog.far = depth(look.groundY + look.tallest, -look.ahead) * 0.97;
  }

  /** 비행기 쪽으로 살짝 따라가고, 큰일이 나면 흔들린다. */
  follow(planeX: number, time: number, shake: number): void {
    const k = shake * c.shakePx;
    this.cam.position.set(this.home.x + planeX * c.follow + Math.sin(time * 71) * k, this.home.y + Math.cos(time * 83) * k, this.home.z);
    this.cam.rotation.set((-c.pitchDeg * Math.PI) / 180, 0, 0);
    this.cam.updateMatrixWorld();
  }
}
