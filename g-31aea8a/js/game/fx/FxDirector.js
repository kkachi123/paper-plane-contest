import { confetti } from './confetti.js';
/** 판에서 벌어지는 일마다 어떤 효과를 터뜨릴지 정한다. 수치는 config/effects.ts에 있다. */
export class FxDirector {
    constructor(events, fx, def, shots, 
    /** 비행기의 위치(살아 있는 참조) */
    plane, area, surging) {
        this.fx = fx;
        this.def = def;
        this.plane = plane;
        this.area = area;
        this.surging = surging;
        events.on('enemyKilled', ({ enemy }) => this.kill(enemy));
        events.on('projectileHit', ({ projectile: p }) => this.hit(p.x, p.y, Math.atan2(-p.vy, -p.vx), shots[p.spec.shape]));
        events.on('shotFired', ({ from, shape }) => {
            const { ahead: y, glow, flare, sec } = def.muzzle;
            fx.add({ kind: 'glow', x: 0, y: -y, size: glow, color: shots[shape].color, sec, anchor: from });
            fx.add({ kind: 'flare', x: 0, y: -y, size: flare, color: shots[shape].light, sec, anchor: from });
        });
        events.on('goldGained', ({ amount, x, y }) => {
            for (let i = 0; i < Math.min(def.maxCoins, amount); i++)
                fx.add({ kind: 'coin', x, y, vx: (Math.random() - 0.5) * 150, vy: -90 - Math.random() * 110, size: 5, color: def.coin, sec: 1.4 + i * 0.03 });
        });
        events.on('playerHit', () => {
            fx.hitScreen('shake', def.hitShake);
            fx.hitScreen('edge', def.hurt.edge);
            this.scraps(plane, def.hurt.scraps, 1, def.paper);
        });
        events.on('bossWarned', () => {
            for (let i = 0; i < def.bossWarn.times; i++)
                fx.later(i * def.bossWarn.gapSec, () => fx.hitScreen('edge', def.bossWarn.edge));
        });
        events.on('bossArrived', () => fx.hitScreen('shake', def.bossArriveShake));
        events.on('bossDefeated', () => confetti(fx, def, area.width));
        events.on('dashed', () => this.dash());
        events.on('planeEvolved', () => this.evolve());
        events.on('shielded', ({ sec }) => fx.add({ kind: 'bubble', x: 0, y: 0, size: def.shield, color: shots.bomb.light, sec, anchor: plane }));
        events.on('gusted', (at) => this.wave(at, def.gust));
        events.on('dashWaved', (at) => this.wave(at, def.dashWave));
        events.on('itemTaken', ({ def: d, x, y }) => this.take(x, y, d.color));
        events.on('surged', ({ sec }) => this.surge(sec));
        events.on('momentumRaised', ({ stage, color }) => this.pickUp(stage, color));
        events.on('momentumBroken', () => this.sputter());
        events.on('guarded', (at) => this.wave({ ...at, reach: def.guard.reach }, def.guard));
        events.on('fireworked', () => this.firework());
        events.on('zapped', ({ path }) => this.zap(path));
        events.on('frosted', (at) => this.frost(at));
        events.on('splashed', ({ style, ...at }) => this.splash(at, def.splashes[style]));
        events.on('focused', ({ enemy: e, ratio }) => fx.add({ kind: 'aim', x: 0, y: 0, size: e.radius + def.aim.gap, angle: ratio * Math.PI * 2, width: def.aim.width, color: ratio < 1 ? def.aim.color : def.aim.full, sec: def.aim.sec, anchor: e }));
        events.on('ultimateUnleashed', () => this.unleash());
        events.on('blizzarded', ({ sec }) => this.blizzard(sec));
        events.on('ultimateGained', () => this.evolve());
        events.on('buildRaised', () => this.evolve());
        events.on('revived', (at) => this.rise(at));
        events.on('exploded', (at) => this.explode(at, at.radius, shots.bomb));
    }
    /** 둥글게 퍼지는 물결: 고리가 reach까지 번지고 줄기가 사방으로 뻗는다. */
    wave({ x, y, reach }, { rings, streaks, color, shake }) {
        const { fx, def } = this;
        fx.add({ kind: 'glow', x, y, size: reach, color, sec: 0.35 });
        for (let i = 0; i < rings; i++)
            fx.add({ kind: 'ring', x, y, size: reach * (1 - i * 0.16), color: i % 2 ? def.paper : color, sec: 0.36 + i * 0.09 });
        for (let i = 0; i < streaks; i++) {
            const a = (i / streaks) * Math.PI * 2;
            const v = reach * (3 + Math.random() * 2);
            fx.add({ kind: 'streak', x: x + Math.cos(a) * 20, y: y + Math.sin(a) * 20, vx: Math.cos(a) * v, vy: Math.sin(a) * v, size: 5, color: i % 2 ? color : def.paper, sec: 0.32 });
        }
        fx.hitScreen('shake', shake);
    }
    /** 번개: 자리와 자리 사이를 꺾인 줄기로 잇고, 맞은 곳이 번쩍인다. */
    zap(path) {
        const { fx, def, def: { zap: d } } = this;
        path.slice(1).forEach((to, i) => {
            const from = path[i];
            fx.add({ kind: 'bolt', x: from.x, y: from.y, angle: Math.atan2(to.y - from.y, to.x - from.x), size: Math.hypot(to.x - from.x, to.y - from.y), color: d.color, edge: d.edge, width: d.width, sec: d.sec });
            fx.add({ kind: 'glow', x: to.x, y: to.y, size: d.glow, color: d.edge, sec: d.sec, under: true });
            if (fx.list.length > this.def.busy)
                return;
            for (let k = 0; k < d.sparks; k++)
                fx.burst(d.sparkSpeed * (0.4 + Math.random() * 0.6), { kind: 'spark', x: to.x, y: to.y, size: 1.4 + Math.random() * 1.6, color: k % 2 ? d.color : def.paper, sec: d.sparkSec });
        });
    }
    /** 눈꽃이 터짐: 눈꽃 무늬가 퍼졌다 녹고 서리 김이 흩어진다. */
    frost({ x, y }) {
        const { fx, def: { frost: d, paper, busy } } = this;
        fx.add({ kind: 'frost', x, y, size: d.size, color: d.color, sec: d.sec, under: true });
        if (fx.list.length > busy)
            return;
        for (let i = 0; i < d.mist; i++)
            fx.burst(40 + Math.random() * 60, { kind: 'puff', x, y, size: 5 + Math.random() * 5, color: paper, sec: d.sec * 0.7, under: true });
    }
    /** 우박이나 물풍선이 깨짐: 넓게 번지고 조각이 둘레로 튄다. */
    splash({ x, y, reach }, d) {
        const { fx, def: { busy } } = this;
        const under = !d.over;
        fx.add({ kind: 'glow', x, y, size: reach, color: d.color, sec: d.sec, under });
        fx.add({ kind: 'ring', x, y, size: reach, color: d.light, sec: d.sec, under });
        if (fx.list.length > busy)
            return;
        for (let i = 0; i < d.drops; i++)
            fx.burst(reach * (1.6 + Math.random() * 2.6), { kind: d.dropKind, x, y, size: d.dropSize * (0.6 + Math.random() * 0.8), color: i % 2 ? d.color : d.light, sec: d.sec * (0.8 + Math.random() * 0.5), under });
    }
    /** 천하제일 기술이 나가는 순간: 금빛 고리와 함께 화면이 번쩍인다. */
    unleash() {
        const { fx, def: { ultimate: d, paper }, plane: { x, y } } = this;
        for (const [i, color] of [d.color, paper, d.color].entries())
            fx.add({ kind: 'ring', x, y, size: d.ring * (1 - i * 0.25), color, sec: 0.45 + i * 0.08 });
        fx.hitScreen('white', d.white);
        fx.hitScreen('shake', d.shake);
    }
    /** 눈보라가 덮는 동안 눈 줄기가 비스듬히 몰아치고 군데군데 눈꽃이 핀다. */
    blizzard(sec) {
        const { fx, area, def: { blizzard: d, frost } } = this;
        for (let t = 0; t < sec; t += d.gapSec) {
            fx.later(t, () => {
                for (let i = 0; i < d.streaks; i++)
                    fx.add({ kind: 'streak', x: Math.random() * area.width * 1.3, y: Math.random() * area.height * 0.7 - 40, vx: -d.speed * 0.6, vy: d.speed, size: 4, color: d.color, sec: 0.4, under: true });
                if (Math.random() < d.flakes * 0.4)
                    fx.add({ kind: 'frost', x: Math.random() * area.width, y: Math.random() * area.height * 0.7, size: d.flakeSize, color: frost.color, sec: 0.7, under: true });
            });
        }
    }
    /** 불사조가 다시 일어남: 큰 물결과 함께 깃털이 흩날린다. */
    rise(at) {
        const { fx, def: { revive: d } } = this;
        this.wave({ ...at, reach: d.reach }, d);
        fx.hitScreen('white', 0.5);
        for (let i = 0; i < d.feathers; i++)
            fx.burst(120 + Math.random() * 260, { kind: 'scrap', ...at, size: 8 + Math.random() * 6, color: d.featherColors[i % d.featherColors.length], sec: 0.8 + Math.random() * 0.6 });
    }
    /** 추락하는 비행기에서 피어오르는 연기. */
    smoke(x, y) {
        this.fx.burst(20 + Math.random() * 40, { kind: 'spark', x, y, size: 5 + Math.random() * 4, color: this.def.smoke, sec: 0.7 });
    }
    kill(e) {
        const { fx, def } = this;
        this.pop(e, e.radius, def.kill[e.tier], e.def.scrapColor);
        if (e.tier !== 'boss')
            return;
        const b = def.bossBlast;
        fx.hitScreen('white', b.white);
        for (let i = 1; i <= b.pops; i++) {
            const at = { x: e.x + (Math.random() - 0.5) * b.spread * 2, y: e.y + (Math.random() - 0.5) * b.spread * 2 };
            fx.later(i * b.gapSec, () => {
                this.pop(at, e.radius * 0.6, def.kill.elite, e.def.scrapColor);
            });
        }
    }
    /** 한 번 터진다: 섬광, 고리, 연기, 별, 종잇조각. */
    pop(at, radius, k, color) {
        const { fx, def } = this;
        const { x, y } = at;
        fx.add({ kind: 'flash', x, y, size: radius * 2.6, color: def.spark, sec: 0.18 });
        for (let i = 0; i < k.rings; i++)
            fx.add({ kind: 'ring', x, y, size: radius * (2.8 + i * 1.3), color: def.paper, sec: 0.4 + i * 0.14 });
        const reach = 1 + radius / 60;
        if (fx.list.length < def.busy) {
            for (let i = 0; i < k.puffs; i++)
                fx.burst((30 + Math.random() * 60) * reach, { kind: 'puff', x, y, size: radius * (0.45 + Math.random() * 0.35), color: def.paper, sec: 0.35 + Math.random() * 0.25 });
        }
        this.stars(at, k.stars, reach);
        this.scraps(at, k.scraps, reach, color);
        fx.hitScreen('shake', k.shake);
    }
    scraps({ x, y }, count, reach, color) {
        const { paper } = this.def;
        for (let i = 0; i < count; i++)
            this.fx.burst((60 + Math.random() * 170) * reach, { kind: 'scrap', x, y, size: 4 + Math.random() * 5, color: i % 3 ? color : paper, sec: 0.5 + Math.random() * 0.5 });
    }
    stars({ x, y }, count, reach) {
        for (let i = 0; i < count; i++)
            this.fx.burst((110 + Math.random() * 130) * reach, { kind: 'star', x, y, size: 7 + Math.random() * 5, color: this.def.coin, sec: 0.6 + Math.random() * 0.4 });
    }
    /** 명중: 번짐, 고리, 탄이 온 쪽(back)으로 튀는 불꽃. */
    hit(x, y, back, { color, light }) {
        const { fx, def } = this;
        const h = def.hit;
        // 많이 맞는 적일수록 효과가 겹쳐 생김새가 안 보이므로, 보이는 개수를 묶는다
        if (fx.list.length > def.busy || fx.count('ring', h.ring) >= h.max)
            return;
        fx.add({ kind: 'glow', x, y, size: h.glow, color, sec: h.glowSec, under: true });
        fx.add({ kind: 'ring', x, y, size: h.ring, color: def.paper, sec: h.ringSec });
        for (let i = 0; i < h.streaks; i++) {
            const a = back + (Math.random() - 0.5) * h.spread;
            const v = h.streakSpeed * (0.5 + Math.random());
            fx.add({ kind: 'streak', x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, size: h.streakSize, color: i % 2 ? color : light, sec: h.streakSec });
        }
    }
    /** 질주: 고리를 남기고 바람을 가른다. */
    dash() {
        const { fx, def, plane } = this;
        fx.add({ kind: 'ring', x: plane.x, y: plane.y, size: def.dash.ring, color: def.paper, sec: 0.45 });
        for (let i = 0; i < def.dash.streaks; i++) {
            fx.add({ kind: 'streak', x: plane.x + (Math.random() - 0.5) * 70, y: plane.y + Math.random() * 20, vy: 420 + Math.random() * 380, size: 3.5, color: def.paper, sec: 0.35 + Math.random() * 0.3 });
        }
    }
    /** 기세가 오름: 단계 색 고리를 뒤에 남기고 바람을 가른다. */
    pickUp(stage, color) {
        const { fx, def: { momentum: d, paper }, plane } = this;
        const { x, y } = plane;
        for (const [i, c] of [color, paper].entries())
            fx.add({ kind: 'ring', x, y, size: (d.ring + d.ringPerStage * stage) * (1 - i * 0.25), color: c, sec: 0.45 });
        for (let i = 0; i < d.streaks + d.streaksPerStage * stage; i++) {
            fx.add({ kind: 'streak', x: x + (Math.random() - 0.5) * 90, y: y + Math.random() * 30, vy: 420 + Math.random() * 380, size: 4, color: i % 2 ? color : paper, sec: 0.35 + Math.random() * 0.3 });
        }
    }
    /** 맞아서 주춤함: 꼬리 불꽃이 꺼지며 연기가 뒤로 흩어진다. */
    sputter() {
        const { fx, def: { momentum: d }, plane } = this;
        for (let i = 0; i < d.smoke; i++) {
            fx.add({ kind: 'puff', x: plane.x + (Math.random() - 0.5) * 22, y: plane.y + 22, vx: (Math.random() - 0.5) * 90, vy: 60 + Math.random() * 150, size: d.smokeSize * (0.7 + Math.random() * 0.8), color: d.smokeColor, sec: d.smokeSec * (0.7 + Math.random() * 0.6) });
        }
    }
    /** 풍선이 터지며 아이템 색 고리와 별이 튄다. */
    take(x, y, color) {
        const { fx, def: { item: d, paper } } = this;
        for (let i = 0; i < 2; i++)
            fx.add({ kind: 'ring', x, y, size: d.ring * (1 - i * 0.3), color: i ? paper : color, sec: 0.35 + i * 0.1 });
        for (let i = 0; i < d.streaks; i++)
            fx.burst(260 + Math.random() * 160, { kind: 'streak', x, y, size: 4.5, color: i % 2 ? color : paper, sec: 0.3 });
        this.stars({ x, y }, d.stars, 1);
    }
    /** 돌진하는 내내 굵은 바람 줄기가 위에서 아래로 쏟아진다. 보스가 막아서면 그때 그친다. */
    surge(sec) {
        this.dash();
        const { fx, area, def: { surge: d } } = this;
        for (let t = 0; t < sec; t += d.gapSec) {
            fx.later(t, () => {
                if (!this.surging())
                    return;
                for (let i = 0; i < d.streaks; i++)
                    fx.add({ kind: 'streak', x: Math.random() * area.width, y: -20, vx: 0, vy: d.speed, size: d.size, color: d.colors[i % d.colors.length], sec: d.sec });
            });
        }
    }
    /** 화면 곳곳에서 불꽃이 잇달아 터진다. */
    firework() {
        const { fx, area, def: { firework: d, paper } } = this;
        fx.hitScreen('white', d.white);
        fx.hitScreen('shake', d.shake);
        for (let i = 0; i < d.pops; i++) {
            const color = d.colors[i % d.colors.length];
            // 화면을 좌우로 번갈아 가며 위쪽에 고르게 터뜨린다
            const x = area.width * (0.15 + 0.7 * ((i * 0.38) % 1));
            const y = area.height * (0.12 + 0.5 * ((i * 0.62) % 1));
            fx.later(i * d.gapSec, () => {
                fx.add({ kind: 'glow', x, y, size: d.reach, color, sec: 0.4 });
                fx.add({ kind: 'ring', x, y, size: d.reach, color: paper, sec: 0.4 });
                for (let k = 0; k < d.streaks; k++) {
                    const a = (k / d.streaks) * Math.PI * 2;
                    const v = d.reach * (k % 2 ? 5 : 3.4);
                    fx.add({ kind: 'streak', x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, size: 5.5, color: k % 3 ? color : paper, sec: 0.5 });
                }
            });
        }
    }
    /** 폭발탄: 터지는 넓이만큼 번지고 고리와 연기가 퍼진다. */
    explode({ x, y }, radius, { color }) {
        const { fx, def } = this;
        const b = def.blast;
        fx.add({ kind: 'flash', x, y, size: radius * 0.9, color: def.spark, sec: 0.2 });
        fx.add({ kind: 'glow', x, y, size: radius * 1.3, color, sec: 0.45 });
        for (let i = 0; i < 3; i++)
            fx.add({ kind: 'ring', x, y, size: radius * (0.8 + i * 0.2), color: def.paper, sec: 0.35 + i * 0.12 });
        for (let i = 0; i < b.puffs; i++)
            fx.burst(radius * (0.8 + Math.random() * 1.6), { kind: 'puff', x, y, size: 14 + Math.random() * 14, color: i % 2 ? color : def.paper, sec: 0.4 + Math.random() * 0.3 });
        this.stars({ x, y }, b.stars, 1.2);
        fx.hitScreen('shake', b.shake);
        fx.hitScreen('white', b.white);
    }
    /** 부품이 붙음: 비행기를 별이 감고 돌며 퍼져 나가고, 고리와 별이 터진다. */
    evolve() {
        const { fx, def, plane } = this;
        const e = def.evolve;
        fx.add({ kind: 'glow', x: 0, y: 0, size: e.glow, color: def.coin, sec: e.swirlSec, anchor: plane });
        for (let i = 0; i < e.swirl; i++)
            fx.add({ kind: 'swirl', x: 0, y: 0, angle: (i / e.swirl) * Math.PI * 2, size: e.glow, color: i % 2 ? def.paper : def.coin, sec: e.swirlSec, anchor: plane });
        for (let i = 0; i < e.rings; i++)
            fx.later(i * 0.12, () => fx.add({ kind: 'ring', x: plane.x, y: plane.y, size: 70 + i * 34, color: def.paper, sec: 0.5 }));
        this.stars(plane, e.stars, 1.2);
        fx.hitScreen('white', e.white);
        fx.hitScreen('shake', e.shake);
    }
}
