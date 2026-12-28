/** 자동 사격. 수치는 WeaponDef × 스킬 배율(PlayerStats)을 매번 읽어 바로 반영한다. */
export class Weapon {
    constructor(def, stats) {
        this.def = def;
        this.stats = stats;
        this.cooldown = 0;
        this.modifiers = [];
    }
    addModifier(m) {
        this.modifiers.push(m);
    }
    update(dt, origin, fire) {
        this.cooldown -= dt;
        while (this.cooldown <= 0) {
            this.cooldown += 1 / (this.def.fireRate * this.stats.fireRateMul);
            let specs = [
                {
                    x: origin.x,
                    y: origin.y - this.def.muzzleOffsetY,
                    vx: 0,
                    vy: -this.def.bulletSpeed,
                    damage: this.def.damage * this.stats.damageMul,
                    radius: this.def.bulletRadius,
                    pierce: 0,
                    shape: this.def.shape,
                    tag: 'bullet',
                },
            ];
            for (const m of this.modifiers)
                specs = m.apply(specs);
            fire(specs);
        }
    }
}
