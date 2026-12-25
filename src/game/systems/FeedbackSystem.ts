import type { FeedbackCue, FeedbackMoment, SlowDef } from '../../config/feedback.js';
import type { EnemyTier } from '../../config/types.js';
import type { IAudio } from '../../core/audio/IAudio.js';
import type { EventBus } from '../../core/EventBus.js';
import type { IHaptics } from '../../core/haptics/Haptics.js';
import type { RunEvents } from '../RunEvents.js';

const killMoments: Record<EnemyTier, FeedbackMoment> = { normal: 'kill', elite: 'eliteKill', boss: 'bossKill' };

/** 판에서 벌어지는 일을 듣고 소리, 진동, 순간 느려짐으로 손맛을 준다. */
export class FeedbackSystem {
  private slow: SlowDef | null = null;
  private slowLeft = 0;

  constructor(
    events: EventBus<RunEvents>,
    private readonly cues: Record<FeedbackMoment, FeedbackCue>,
    private readonly audio: IAudio,
    private readonly haptics: IHaptics,
  ) {
    events.on('projectileHit', () => this.play('hit'));
    events.on('enemyKilled', ({ enemy }) => this.play(killMoments[enemy.tier]));
    events.on('playerHit', ({ hp }) => this.play(hp > 0 ? 'hurt' : 'crash'));
    events.on('levelUp', () => this.play('levelUp'));
    events.on('skillPicked', () => this.play('pick'));
    events.on('planeEvolved', () => this.play('evolve'));
    events.on('biomeEntered', () => this.play('arrive'));
    events.on('bossWarned', () => this.play('bossWarn'));
  }

  play(moment: FeedbackMoment): void {
    const cue = this.cues[moment];
    if (cue.sound) this.audio.play(cue.sound);
    if (cue.buzz) this.haptics.buzz(cue.buzz);
    if (cue.slow && cue.slow.sec > this.slowLeft) {
      this.slow = cue.slow;
      this.slowLeft = cue.slow.sec;
    }
  }

  /** 실제로 흐른 시간을 받아 게임에 흘려보낼 시간을 돌려준다. */
  stretch(dt: number): number {
    if (this.slowLeft <= 0 || !this.slow) return dt;
    this.slowLeft -= dt;
    return dt * this.slow.scale;
  }
}
