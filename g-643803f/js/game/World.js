import { Pool } from '../core/Pool.js';
import { Projectile } from './entities/Projectile.js';
/** 한 판 동안의 엔티티를 담고, 갱신·정리 순서를 책임진다. 그리기는 무대(stage)가 읽어서 한다. */
export class World {
    constructor(player, bounds) {
        this.player = player;
        this.bounds = bounds;
        this.enemies = [];
        this.projectiles = [];
        /** 적과 적의 탄에게 흐르는 시간의 빠르기. 1이 제 속도 */
        this.foePace = 1;
        this.shots = new Pool(() => new Projectile());
    }
    addEnemy(e) {
        this.enemies.push(e);
    }
    /** 탄을 쏜다. 사라진 탄이 있으면 다시 쓴다. */
    fire(spec) {
        this.projectiles.push(this.shots.take().launch(spec));
    }
    /** 날아오던 적의 탄을 지운다. at을 주면 그 둘레(reach)만 지운다. */
    clearHostile(at, reach = 0) {
        for (const p of this.projectiles)
            if (p.hostile && (!at || Math.hypot(p.x - at.x, p.y - at.y) < reach))
                p.alive = false;
    }
    update(dt) {
        this.player.update(dt);
        for (const e of this.enemies)
            e.update(dt * this.foePace, this.bounds);
        for (const p of this.projectiles)
            p.update(p.hostile ? dt * this.foePace : dt, this.bounds);
    }
    /** 죽은 엔티티를 제거한다. 충돌 처리 뒤에 호출한다. */
    cleanup() {
        let w = 0;
        for (const e of this.enemies)
            if (e.alive)
                this.enemies[w++] = e;
        this.enemies.length = w;
        this.shots.sweep(this.projectiles, (p) => p.alive);
    }
}
