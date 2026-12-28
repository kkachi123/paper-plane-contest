/** 한 판 동안 가진 스킬과 단계, 칸, 분류 점수, 빌드 스킬, 천하제일 기술. 어떤 카드를 보여 줄지는 SkillDraft가 정한다. */
export class SkillInventory {
    constructor(defs, groups, rule, registry, ctx) {
        this.defs = defs;
        this.rule = rule;
        this.registry = registry;
        this.ctx = ctx;
        this.owned = new Map();
        /** 비행기가 빌드 스킬의 부분마다 더해 주는 숫자 */
        this.tuned = new Map();
        this.bossesBeaten = 0;
        this.ultimate = null;
        this.builds = groups.map((def) => ({ def, stage: 0, parts: new Map() }));
        ctx.events.on('bossDefeated', () => {
            this.bossesBeaten++;
            this.crown();
        });
    }
    levelOf(id) {
        return this.owned.get(id)?.level ?? 0;
    }
    /** 지금 배우거나 한 단계 올릴 수 있는지. 칸이 찼으면 가진 것만 올릴 수 있다. */
    canLearn(def) {
        const mine = this.owned.get(def.id);
        if (mine)
            return mine.level < def.maxLevel;
        return def.slotless === true || this.used < this.rule.slots;
    }
    find(id) {
        const def = this.defs.find((d) => d.id === id);
        if (!def)
            throw new Error(`Unknown skill: '${id}'`);
        return def;
    }
    /** 분류마다 모은 점수. extra를 주면 그 스킬을 한 단계 올렸을 때를 센다. */
    groups(extra) {
        return this.builds.map(({ def }) => {
            let points = extra?.group === def.id ? 1 : 0;
            for (const o of this.owned.values())
                if (o.def.group === def.id)
                    points += o.level;
            return { def, points, stage: Math.min(def.build.stages.length, Math.floor(points / this.rule.stagePoints)) };
        });
    }
    /** 빌드 스킬의 한 부분이 켜질 때 쓸 숫자에 extra를 더한다. 켜지기 전에만 부른다. */
    tune(partId, extra) {
        const part = this.builds.flatMap((b) => b.def.build.parts).find((p) => p.id === partId);
        for (const key of Object.keys(extra))
            if (typeof part?.params[key] !== 'number')
                throw new Error(`Build part '${partId}' has no number '${key}'`);
        this.tuned.set(partId, extra);
    }
    learn(def) {
        let mine = this.owned.get(def.id);
        if (!mine) {
            mine = { def, skill: this.registry.get(def.kind)(def, this.ctx), level: 0 };
            this.owned.set(def.id, mine);
            this.ctx.events.emit('skillLearned', { def });
        }
        mine.level = Math.min(def.maxLevel, mine.level + 1);
        mine.skill.onLevel(mine.level);
        this.grow();
        this.crown();
    }
    /** 비행 화면과 결과 화면용: 천하제일 기술, 가진 스킬, 켜진 빌드 스킬. 칸을 쓰지 않는 강화는 맨 아래에 둔다. */
    summary() {
        const top = this.ultimate;
        const own = [...this.owned.values()].map(({ def, level }) => ({ badge: def.badge, level, build: false, slotless: def.slotless === true }));
        return [
            ...(top ? [{ badge: top.def.ultimate.badge, level: 0, build: true, slotless: true, charge: top.skill.charge ?? 1 }] : []),
            ...own.filter((s) => !s.slotless),
            ...this.builds.filter((b) => b.stage > 0).map(({ def, stage }) => ({ badge: def.build.badge, level: stage, build: true, slotless: true })),
            ...own.filter((s) => s.slotless),
        ];
    }
    update(dt) {
        for (const skill of this.active())
            skill.update?.(dt);
    }
    /** 기체 곁을 도는 구체들의 위치. */
    orbs() {
        return [...this.active()].flatMap((skill) => skill.orbs?.() ?? []);
    }
    dispose() {
        for (const skill of this.active())
            skill.dispose?.();
        this.owned.clear();
    }
    get used() {
        let n = 0;
        for (const { def } of this.owned.values())
            if (!def.slotless)
                n++;
        return n;
    }
    *active() {
        for (const o of this.owned.values())
            yield o.skill;
        for (const b of this.builds)
            yield* b.parts.values();
        if (this.ultimate)
            yield this.ultimate.skill;
    }
    /** 다섯 칸이 모두 한 분류이고 정해진 레벨까지 올랐고 보스도 충분히 이겼으면 천하제일 기술을 얻는다. */
    crown() {
        const { slots, ultimateLevel, ultimateBosses } = this.rule;
        const mine = [...this.owned.values()].filter((o) => !o.def.slotless);
        const group = this.builds.find((b) => b.def.id === mine[0]?.def.group)?.def;
        if (this.ultimate || !group || this.bossesBeaten < ultimateBosses || mine.length < slots)
            return;
        if (mine.some((o) => o.def.group !== group.id || o.level < ultimateLevel))
            return;
        this.ultimate = { def: group, skill: this.registry.get(group.ultimate.kind)(group.ultimate, this.ctx) };
        this.ctx.events.emit('ultimateGained', { group });
    }
    tunedPart(part) {
        const params = { ...part.params };
        for (const [key, more] of Object.entries(this.tuned.get(part.id) ?? {}))
            params[key] = Number(params[key]) + more;
        return { ...part, params };
    }
    /** 점수가 찬 분류의 빌드 스킬을 올린다. */
    grow() {
        this.groups().forEach(({ stage }, i) => {
            const build = this.builds[i];
            while (build.stage < stage) {
                build.stage++;
                for (const part of build.def.build.parts) {
                    if (part.from > build.stage)
                        continue;
                    let skill = build.parts.get(part.id);
                    if (!skill)
                        build.parts.set(part.id, (skill = this.registry.get(part.kind)(this.tunedPart(part), this.ctx)));
                    skill.onLevel(build.stage - part.from + 1);
                }
                this.ctx.events.emit('buildRaised', { group: build.def, stage: build.stage });
            }
        });
    }
}
