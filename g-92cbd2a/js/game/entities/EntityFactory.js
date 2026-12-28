import { EnemyArsenal } from '../weapons/EnemyArsenal.js';
import { EnemyGun } from '../weapons/EnemyGun.js';
import { Weapon } from '../weapons/Weapon.js';
import { Enemy } from './Enemy.js';
import { Player } from './Player.js';
/** config 데이터로 엔티티를 만든다. 생성 규칙이 한곳에 모인다. */
export class EntityFactory {
    constructor(config, moves, shotPatterns, shotFlights) {
        this.config = config;
        this.moves = moves;
        this.shotPatterns = shotPatterns;
        this.shotFlights = shotFlights;
    }
    createPlayer(stats, height) {
        const { world, player, weapon } = this.config;
        return new Player(world.width / 2, height * player.yRatio, player, new Weapon(weapon, stats), stats);
    }
    /** 적 id로 데이터를 찾는다. elite를 주면 그 적에 엘리트 배율을 덧씌운다. */
    resolveEnemy(id, elite) {
        const base = this.config.enemies[id];
        if (!base)
            throw new Error(`Unknown enemy: '${id}'`);
        if (!elite)
            return base;
        return {
            ...base,
            name: `${elite.title} ${base.name}`,
            hp: base.hp * elite.hpMul,
            radius: base.radius * elite.radiusMul,
            xp: base.xp * elite.xpMul,
            gold: base.gold * elite.goldMul,
            move: elite.move,
            moveParams: elite.moveParams,
            holds: true,
            tier: 'elite',
        };
    }
    createEnemy(enemyId, x, difficulty, target, { elite, rank, spot, drill } = {}) {
        const base = this.resolveEnemy(enemyId, elite);
        const def = rank || drill ? { ...base, ...rank, ...drill } : base;
        const { hpMul, speedMul, heat } = difficulty;
        const move = this.moves.get(def.move)(this.moveParams(def, heat, spot));
        const fireRateMul = heat.fireRateMul * (spot?.fireRateMul ?? 1);
        return new Enemy(x, -def.radius * 1.4, def, move, this.config.hit, { hpMul, speedMul: speedMul * heat.moveMul, fireRateMul }, this.arm(def, heat), target);
    }
    /** 쏘는 적의 공격 묶음. 쏘지 않는 적이면 null. */
    arm({ guns = [], lateGuns = [], switchSec }, heat) {
        const all = heat.lateGuns ? [...lateGuns, ...guns] : guns;
        if (all.length === 0)
            return null;
        return new EnemyArsenal(all.map((g) => new EnemyGun(g, this.shotPatterns.get(g.pattern), this.config.enemyFire, heat.bulletSpeedMul, g.flight && this.shotFlights.get(g.flight.kind))), switchSec ?? Infinity);
    }
    /** 세기와 자리에 맞춘 이동 값. 바뀔 것이 없으면 원본을 그대로 넘긴다(조절 패널의 값이 바로 먹는다). */
    moveParams({ moveParams: p }, heat, spot) {
        const out = { ...p };
        if (p.chargeEverySec !== undefined)
            out.chargeEverySec = p.chargeEverySec / heat.chargeRateMul;
        if (spot) {
            out.stopY = p.stopY + spot.lift;
            out.sway = p.sway * spot.swayMul;
        }
        return heat.chargeRateMul !== 1 || spot ? out : p;
    }
}
