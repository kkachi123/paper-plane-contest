import type { CheerCue, CheerDef, CheerEvent } from '../../config/cheer.js';
import type { EventBus } from '../../core/EventBus.js';
import type { Vec2 } from '../../core/math.js';
import type { PoseId } from '../character/poses.js';
import type { RunEvents } from '../RunEvents.js';

export type CheerSpot = 'corner' | 'pop';

/** 응원석의 지금 모습. 화면은 이것만 읽어서 그린다. */
export interface CheerState {
  spot: CheerSpot;
  pose: PoseId;
  poseTime: number;
  line: string | null;
  /** 0이면 화면 밖, 1이면 다 나온 상태 */
  shown: number;
}

/** 판에서 벌어지는 일을 듣고 응원 자세, 자리, 대사를 정한다. 평소엔 좌하단, 큰일이면 좌상단. */
export class CheerSystem {
  readonly state: CheerState = { spot: 'corner', pose: 'cheer', poseTime: 0, line: null, shown: 0 };
  private popLeft = 0;
  private priority = 0;
  private idleTimer = 0;
  private streak = 0;
  private lastLine = '';
  private wanted: { spot: CheerSpot; pose: PoseId; line: string | null } = { spot: 'corner', pose: 'cheer', line: null };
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
      events.on('planeEvolved', () => this.say('evolved')),
      events.on('biomeEntered', ({ home }) => this.say(home ? 'lap' : 'biome')),
    ];
  }

  say(event: CheerEvent): void {
    const cue: CheerCue = this.def.events[event];
    if (this.popLeft > 0 && cue.priority < this.priority) return;
    this.priority = cue.priority;
    this.popLeft = this.def.popSec;
    this.wanted = { spot: 'pop', pose: cue.mood, line: this.pick(cue.lines) };
  }

  update(dt: number, player: Vec2, corner: Vec2): void {
    const s = this.state;
    if (this.popLeft > 0) {
      this.popLeft -= dt;
      if (this.popLeft <= 0) this.wanted = { spot: 'corner', pose: 'cheer', line: null };
    } else {
      this.idleTimer += dt;
      if (this.wanted.line === null && this.idleTimer > this.def.idleEverySec) {
        this.idleTimer = 0;
        this.wanted.line = this.pick(this.def.idle);
      } else if (this.wanted.line !== null && this.idleTimer > this.def.idleShowSec) this.wanted.line = null;
    }
    // 자리를 옮길 때는 먼저 쏙 들어갔다가 새 자리에서 튀어나온다
    const moving = s.spot !== this.wanted.spot;
    const duck = s.spot === 'corner' && Math.hypot(player.x - corner.x, player.y - corner.y) < this.def.duckDistance;
    const goal = moving || duck ? 0 : 1;
    const speed = moving ? this.def.swapSpeed : this.def.moveSpeed;
    s.shown += Math.max(-speed * dt, Math.min(speed * dt, goal - s.shown));
    if (moving && s.shown <= 0) s.spot = this.wanted.spot;
    if (s.spot === this.wanted.spot) {
      if (s.pose !== this.wanted.pose) s.poseTime = 0;
      s.pose = this.wanted.pose;
      s.line = duck ? null : this.wanted.line;
    } else s.line = null;
    s.poseTime += dt;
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
