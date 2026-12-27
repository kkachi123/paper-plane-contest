import type { FeedbackCue, FeedbackMoment, SlowDef } from '../../config/feedback.js';
import type { EnemyTier } from '../../config/types.js';
import type { IAudio } from '../../core/audio/IAudio.js';
import { CuePlayer } from '../../core/feedback/CuePlayer.js';
import type { EventBus } from '../../core/EventBus.js';
import type { IHaptics } from '../../core/haptics/Haptics.js';
import type { RunEvents } from '../RunEvents.js';

const killMoments: Record<EnemyTier, FeedbackMoment> = { normal: 'kill', elite: 'eliteKill', boss: 'bossKill' };

/** 판에서 벌어지는 일을 듣고 소리, 진동, 순간 느려짐으로 손맛을 준다. */
export class FeedbackSystem {
  private readonly cuePlayer: CuePlayer<FeedbackMoment>;
  private slow: SlowDef | null = null;
  private slowLeft = 0;

  constructor(
    events: EventBus<RunEvents>,
    private readonly cues: Record<FeedbackMoment, FeedbackCue>,
    audio: IAudio,
    haptics: IHaptics,
  ) {
    this.cuePlayer = new CuePlayer(cues, audio, haptics);
    events.on('projectileHit', () => this.play('hit'));
    events.on('enemyKilled', ({ enemy }) => this.play(killMoments[enemy.tier]));
    events.on('playerHit', ({ hp }) => this.play(hp > 0 ? 'hurt' : 'crash'));
    events.on('levelUp', () => this.play('levelUp'));
    events.on('dashed', () => this.play('dash'));
    events.on('planeEvolved', () => this.play('evolve'));
    events.on('bombFired', () => this.play('bombFire'));
    events.on('gusted', () => this.play('gust'));
    events.on('dashWaved', () => this.play('dashWave'));
    events.on('exploded', () => this.play('explode'));
    events.on('itemTaken', () => this.play('item'));
    events.on('surged', () => this.play('surge'));
    events.on('guarded', () => this.play('guard'));
    events.on('fireworked', () => this.play('firework'));
    events.on('zapped', () => this.play('zap'));
    events.on('splashed', ({ style }) => this.play(style));
    events.on('swung', () => this.play('swing'));
    events.on('ultimateGained', () => this.play('build'));
    events.on('ultimateUnleashed', () => this.play('ultimate'));
    events.on('buildRaised', () => this.play('build'));
    events.on('dexAdded', () => this.play('dexAdded'));
    events.on('squadSwept', () => this.play('sweep'));
    events.on('momentumRaised', ({ top }) => this.play(top ? 'momentum' : 'momentumUp'));
    events.on('momentumBroken', () => this.play('momentumLost'));
    events.on('revived', () => this.play('revive'));
    events.on('biomeEntered', () => this.play('arrive'));
    events.on('bossWarned', () => this.play('bossWarn'));
  }

  play(moment: FeedbackMoment): void {
    this.cuePlayer.play(moment);
    const { slow } = this.cues[moment];
    if (slow && slow.sec > this.slowLeft) {
      this.slow = slow;
      this.slowLeft = slow.sec;
    }
  }

  /** 실제로 흐른 시간을 받아 게임에 흘려보낼 시간을 돌려준다. */
  stretch(dt: number): number {
    if (this.slowLeft <= 0 || !this.slow) return dt;
    this.slowLeft -= dt;
    return dt * this.slow.scale;
  }
}
