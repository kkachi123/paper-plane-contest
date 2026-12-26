import type { CheerCue, CheerDef, CheerEvent } from '../../config/cheer.js';
import type { EventBus } from '../../core/EventBus.js';
import type { PoseId } from '../character/poses.js';
import type { RunEvents } from '../RunEvents.js';

/** 응원석의 지금 모습. 화면은 이것만 읽어서 그린다. */
export interface CheerState {
  pose: PoseId;
  poseTime: number;
  line: string;
  /** 큰일이 나서 외치는 말인지(혼잣말은 작게) */
  loud: boolean;
  /** 0이면 화면 밖, 1이면 다 나온 상태 */
  shown: number;
}

/** 판에서 벌어지는 일을 듣고 응원 자세와 대사를 정한다. 응원할 때만 나왔다가 들어가고, 새 응원은 들어갔다가 다시 나와서 한다. */
export class CheerSystem {
  readonly state: CheerState = { pose: 'cheer', poseTime: 0, line: '', loud: false, shown: 0 };
  /** 다음에 나와서 할 응원 */
  private next: { pose: PoseId; line: string; loud: boolean } | null = null;
  /** 지금 응원이 들어갈 때까지 남은 시간 */
  private showLeft = 0;
  private priority = 0;
  private quiet = 0;
  private streak = 0;
  private lastLine = '';
  private readonly offs: (() => void)[];

  constructor(
    events: EventBus<RunEvents>,
    private readonly def: CheerDef,
    private readonly random: () => number = Math.random,
  ) {
    this.offs = [
      events.on('enemyKilled', ({ enemy }) => {
        if (enemy.tier === 'elite') this.say('eliteKilled');
        else if (enemy.tier === 'normal' && ++this.streak % def.streakKills === 0) this.say('streak');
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

  say(event: CheerEvent): void {
    const cue: CheerCue = this.def.events[event];
    if ((this.next || this.showLeft > 0) && cue.priority < this.priority) return;
    this.call(cue.mood, cue.lines, cue.priority, true);
  }

  update(dt: number): void {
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
    if (this.quiet >= def.idleEverySec) this.call('cheer', def.idle, 0, false);
  }

  private call(pose: PoseId, lines: readonly string[], priority: number, loud: boolean): void {
    this.next = { pose, line: this.pick(lines), loud };
    this.priority = priority;
  }

  /** 방금 한 말은 빼고 고른다. */
  private pick(lines: readonly string[]): string {
    const fresh = lines.length > 1 ? lines.filter((l) => l !== this.lastLine) : lines;
    return (this.lastLine = fresh[Math.floor(this.random() * fresh.length)]);
  }

  dispose(): void {
    for (const off of this.offs) off();
  }
}
