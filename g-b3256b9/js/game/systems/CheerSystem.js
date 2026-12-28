/** 판에서 벌어지는 일을 듣고 응원 자세와 대사를 정한다. 응원할 때만 나왔다가 들어가고, 새 응원은 들어갔다가 다시 나와서 한다. */
export class CheerSystem {
    constructor(events, def, random = Math.random) {
        this.def = def;
        this.random = random;
        this.state = { pose: 'cheer', poseTime: 0, line: '', loud: false, shown: 0 };
        /** 다음에 나와서 할 응원 */
        this.next = null;
        /** 지금 응원이 들어갈 때까지 남은 시간 */
        this.showLeft = 0;
        this.priority = 0;
        this.quiet = 0;
        this.streak = 0;
        this.lastLine = '';
        this.offs = [
            events.on('enemyKilled', ({ enemy }) => {
                if (enemy.tier === 'elite')
                    this.say('eliteKilled');
                else if (enemy.tier === 'normal' && ++this.streak % def.streakKills === 0)
                    this.say('streak');
            }),
            events.on('playerHit', ({ hp }) => {
                this.streak = 0;
                this.say(hp <= 0 ? 'crash' : hp === 1 ? 'lastHp' : 'hit');
            }),
            events.on('bossWarned', () => this.say('boss')),
            events.on('bossDefeated', () => this.say('bossDefeated')),
            events.on('ultimateGained', () => this.say('ultimate')),
            events.on('planeEvolved', () => this.say('evolved')),
            events.on('biomeEntered', ({ home }) => this.say(home ? 'lap' : 'biome')),
        ];
    }
    say(event) {
        const cue = this.def.events[event];
        if ((this.next || this.showLeft > 0) && cue.priority < this.priority)
            return;
        this.call(cue.mood, cue.lines, cue.priority, true);
    }
    update(dt) {
        const s = this.state;
        const { def } = this;
        if (this.next && s.shown <= 0) {
            Object.assign(s, this.next, { poseTime: 0 });
            this.next = null;
            this.showLeft = def.showSec;
        }
        this.showLeft -= dt;
        s.poseTime += dt;
        const goal = this.next || this.showLeft <= 0 ? 0 : 1;
        const speed = this.next ? def.swapSpeed : def.moveSpeed;
        s.shown += Math.max(-speed * dt, Math.min(speed * dt, goal - s.shown));
        this.quiet = this.next || this.showLeft > 0 ? 0 : this.quiet + dt;
        if (this.quiet >= def.idleEverySec)
            this.call('cheer', def.idle, 0, false);
    }
    call(pose, lines, priority, loud) {
        this.next = { pose, line: this.pick(lines), loud };
        this.priority = priority;
    }
    /** 방금 한 말은 빼고 고른다. */
    pick(lines) {
        const fresh = lines.length > 1 ? lines.filter((l) => l !== this.lastLine) : lines;
        return (this.lastLine = fresh[Math.floor(this.random() * fresh.length)]);
    }
    dispose() {
        for (const off of this.offs)
            off();
    }
}
