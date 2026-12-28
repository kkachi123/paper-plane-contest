import { Later } from '../../core/Later.js';
import { Pool } from '../../core/Pool.js';
/** 종류마다 아래로 끌리는 세기(px/s²) */
const gravity = { scrap: 90, coin: 620, spark: 0, ring: 0, flash: 0, glow: 0, flare: 0, streak: 0, puff: -26, star: 60, swirl: 0, bubble: 0, bolt: 0, frost: 0, aim: 0 };
/** 효과 조각의 위치와 수명만 계산한다. 언제 무엇을 터뜨릴지는 FxDirector가, 그리기는 각 화면이 맡는다. */
export class FxSystem {
    /** coinTo는 동전이 빨려 드는 자리(골드 표시) */
    constructor(def, coinTo) {
        this.def = def;
        this.coinTo = coinTo;
        this.list = [];
        this.screen = { shake: 0, edge: 0, white: 0, goldPop: 0 };
        this.pieces = new Pool(() => ({}));
        this.queue = new Later();
    }
    add(s) {
        // 다시 쓰는 조각이므로 지난 값이 남지 않게 모두 채운다
        const all = { kind: s.kind, x: s.x, y: s.y, vx: s.vx ?? 0, vy: s.vy ?? 0, size: s.size, color: s.color, life: s.sec, max: s.sec, spin: Math.random() * 14 - 7, angle: s.angle ?? 0, width: s.width ?? 0, edge: s.edge ?? s.color, anchor: s.anchor, under: s.under ?? false };
        this.list.push(Object.assign(this.pieces.take(), all));
    }
    /** 사방 아무 쪽으로나 튄다. */
    burst(speed, s) {
        const a = Math.random() * Math.PI * 2;
        this.add({ ...s, vx: Math.cos(a) * speed, vy: Math.sin(a) * speed });
    }
    /** 지금 보이는 같은 종류, 같은 크기의 조각 수 */
    count(kind, size) {
        return this.list.reduce((n, f) => (f.kind === kind && f.size === size ? n + 1 : n), 0);
    }
    /** 화면 전체 효과는 겹치면 센 쪽을 따른다. */
    hitScreen(key, power) {
        this.screen[key] = Math.max(this.screen[key], power);
    }
    /** sec초 뒤에 실행한다. */
    later(sec, run) {
        this.queue.add(sec, run);
    }
    update(dt) {
        const { screen: s, def } = this;
        s.shake = Math.max(0, s.shake - dt * def.shakeFade);
        s.edge = Math.max(0, s.edge - dt * def.edgeFade);
        s.white = Math.max(0, s.white - dt * def.whiteFade);
        s.goldPop = Math.max(0, s.goldPop - dt * def.goldPopFade);
        this.queue.update(dt);
        for (const f of this.list) {
            f.life -= dt;
            if (f.kind === 'coin' && f.max - f.life > def.coinFly.scatterSec)
                this.collect(f, dt);
            else {
                f.vy = f.vy * (1 - 2.2 * dt) + gravity[f.kind] * dt;
                f.vx *= 1 - 2.2 * dt;
                f.x += f.vx * dt;
                f.y += f.vy * dt;
            }
        }
        this.pieces.sweep(this.list, (f) => f.life > 0);
    }
    /** 흩어진 동전이 점점 빠르게 골드 표시로 빨려 든다. */
    collect(f, dt) {
        const { scatterSec, pull, reach } = this.def.coinFly;
        const k = Math.min(1, (f.max - f.life - scatterSec) * pull * dt);
        f.x += (this.coinTo.x - f.x) * k;
        f.y += (this.coinTo.y - f.y) * k;
        if (Math.hypot(this.coinTo.x - f.x, this.coinTo.y - f.y) > reach)
            return;
        f.life = 0;
        this.screen.goldPop = 1;
    }
}
