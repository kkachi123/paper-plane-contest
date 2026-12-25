import { crowd as cfg, type Outfit } from '../../config/crowd.js';
import type { ActorSpot, CrowdArea } from '../../config/layout.js';
import type { IntroDef } from '../../config/types.js';
import { clamp, lerp, seeded, type Vec2 } from '../../core/math.js';
import { poses, type PoseId } from '../character/poses.js';
import type { Actor, PlaneLook } from '../stage/StageFrame.js';
import type { Reactions } from './Reactions.js';

interface Kid {
  x: number;
  y: number;
  size: number;
  /** 없으면 주인공의 옷차림 */
  outfit?: Outfit;
  /** 접어 온 비행기 모형과 종이 색 */
  plane: string;
  paper?: string;
  /** 비행기를 놓는 때(초) */
  release: number;
  idle: PoseId;
  /** 동작이 서로 어긋나게 하는 시간차 */
  phase: number;
  hero: boolean;
  seed: number;
}

/** 줄 서서 기다리는 동안의 자세. 앞에 있을수록 흔하다. */
const waiting: PoseId[] = ['ready', 'ready', 'ready', 'cheer', 'hype', 'think'];

/** 운동장에 모인 아이들과 주인공. 다 같이 던지고, 다른 비행기들은 얼마 못 가 하나씩 떨어진다. */
export class Crowd {
  private kids: Kid[] = [];
  private key = '';

  constructor(
    private readonly intro: IntroDef,
    /** 주인공이 고른 비행기 모형 */
    private readonly heroPlane: () => string,
  ) {}

  /** 던지기 전: 저마다 폼을 잡고 있다. 누른 아이는 반응한다. */
  waiting(time: number, hero: ActorSpot, area: CrowdArea, reactions: Reactions): Actor[] {
    return this.line(hero, area).map((k) => this.actor(k, k.y, reactions.pose(k.seed, poses[k.idle](time + k.phase)), !reactions.of(k.seed)?.def.throws));
  }

  /** 손가락이 닿은 아이. 겹쳐 있으면 앞에 선 아이를 고른다. */
  at(p: Vec2, hero: ActorSpot, area: CrowdArea): { id: number; hero: boolean } | null {
    const hit = this.line(hero, area).filter((k) => Math.abs(p.x - k.x) < k.size * cfg.touchX && p.y < k.y && p.y > k.y - k.size * cfg.touchUp).pop();
    return hit ? { id: hit.seed, hero: hit.hero } : null;
  }

  ids(hero: ActorSpot, area: CrowdArea): number[] {
    return this.line(hero, area).map((k) => k.seed);
  }

  /** 눌려서 먼저 날려 버린 비행기들. */
  slipped(hero: ActorSpot, area: CrowdArea, reactions: Reactions): PlaneLook[] {
    return this.line(hero, area).flatMap((k) => {
      const reaction = reactions.of(k.seed);
      return reaction?.def.throws ? this.flight(k, reaction.time) : [];
    });
  }

  /** 반응하는 아이의 말풍선 자리(정수리)와 대사. */
  speech(hero: ActorSpot, area: CrowdArea, reactions: Reactions): { x: number; y: number; line: string }[] {
    return this.line(hero, area).flatMap((k) => {
      const reaction = reactions.of(k.seed);
      return reaction?.line ? [{ x: k.x, y: k.y - k.size * cfg.speechUp, line: reaction.line }] : [];
    });
  }

  /** 던진 뒤: 땅에 남아 뒤로 멀어진다. scrolled는 출발점에서 날아온 거리, height는 화면 높이. */
  left(t: number, scrolled: number, height: number, hero: ActorSpot, area: CrowdArea): Actor[] {
    if (scrolled > height || scrolled < -height) return [];
    return this.line(hero, area).map((k) => this.actor(k, k.y + scrolled, this.throwing(k, t), t < k.release));
  }

  /** 지구를 한 바퀴 돌아왔을 때: 아직도 그 자리에서 환호하고 있다. */
  greeting(time: number, scrolled: number, height: number, hero: ActorSpot, area: CrowdArea): Actor[] {
    if (scrolled > height || scrolled < -height) return [];
    return this.line(hero, area).map((k) => this.actor(k, k.y + scrolled, poses.hype(time + k.phase), false));
  }

  /** 주인공이 비행기를 놓는 자리. */
  hand(hero: ActorSpot): Vec2 {
    return { x: hero.x + hero.size * 0.55, y: hero.y - hero.size * 3.7 };
  }

  /** 다른 아이들의 비행기. 솟아올랐다가 힘이 빠지면 빙글빙글 떨어진다. */
  flock(t: number, hero: ActorSpot, area: CrowdArea): PlaneLook[] {
    return this.line(hero, area).flatMap((k) => (k.hero ? [] : this.flight(k, t - k.release)));
  }

  /** 아이 하나가 던진 비행기. t는 손을 떠난 뒤의 시간. 날고 있지 않으면 비어 있다. */
  private flight(k: Kid, t: number): PlaneLook[] {
    const r = (i: number): number => seeded(k.seed, i);
    const u = t / lerp(cfg.flySec[0], cfg.flySec[1], r(30));
    if (u <= 0 || u >= 1) return [];
    const from = this.hand(k);
    const rise = 1 - (1 - Math.min(1, u / cfg.stallAt)) ** 2;
    const fall = clamp((u - cfg.stallAt) / (1 - cfg.stallAt), 0, 1);
    const side = r(31) * 2 - 1;
    return [{
      model: k.plane, tint: k.paper,
      x: from.x + side * cfg.drift * u + Math.sin(u * 9 + k.phase) * 6,
      y: from.y - lerp(cfg.reach[0], cfg.reach[1], r(32)) * rise + cfg.fallPx * fall * fall,
      bank: side * 0.8, climb: 1 - rise, roll: fall * fall * 16 * Math.sign(side),
      lift: -1 * fall, scale: 1 - fall * 0.35, alpha: Math.min(1, (1 - u) * 5), visible: true,
    }];
  }

  private throwing(k: Kid, t: number): Actor['pose'] {
    const since = t - k.release;
    if (since < 0) return poses.windup(t + k.phase);
    return since < this.intro.throwPoseSec ? poses.throw(since) : poses.watch(t + k.phase);
  }

  private actor(k: Kid, y: number, pose: Actor['pose'], holding: boolean): Actor {
    return { x: k.x, y, size: k.size, pose, outfit: k.outfit, podium: k.hero, ...(holding ? { holding: k.plane, paper: k.paper } : {}) };
  }

  /** 화면 배치에 맞춰 줄을 세운다. 배치가 그대로면 전에 세운 줄을 다시 쓴다. */
  private line(hero: ActorSpot, area: CrowdArea): Kid[] {
    const key = [hero.x, hero.y, hero.size, area.top, area.bottom, this.heroPlane()].join();
    if (key === this.key) return this.kids;
    this.key = key;
    const kids: Kid[] = [{
      ...hero, plane: this.heroPlane(), release: this.intro.releaseSec, idle: 'ready', phase: 0, hero: true, seed: 0,
    }];
    for (let row = 0; row < cfg.rows; row++) {
      const depth = row / (cfg.rows - 1);
      for (let i = 0; i < cfg.perRow; i++) {
        const seed = row * 31 + i + 7;
        const r = (n: number): number => seeded(seed, n);
        const pick = <T>(list: readonly T[], n: number): T => list[Math.floor(r(n) * list.length)];
        // 줄마다 반 칸씩 어긋나게 세운다
        const x = lerp(cfg.xMin, cfg.xMax, (i + (row % 2 ? 0.5 : 0)) / (cfg.perRow - 0.5)) + (r(1) - 0.5) * cfg.jitter;
        const y = lerp(area.top, area.bottom, depth) + (r(2) - 0.5) * cfg.jitter;
        const near = Math.abs(x - hero.x) < hero.size * cfg.heroGapX && y > hero.y - hero.size * cfg.heroGapUp && y < hero.y + hero.size * cfg.heroGapDown;
        if (near) continue;
        kids.push({
          x, y, size: lerp(cfg.sizeFar, cfg.sizeNear, depth), seed, hero: false,
          outfit: { skin: pick(cfg.skins, 3), hair: pick(cfg.hairs, 4), suit: pick(cfg.suits, 5), style: pick(cfg.styles, 6), ...(r(7) < cfg.bandChance ? { band: pick(cfg.bands, 8) } : {}) },
          plane: pick(cfg.planes, 9), paper: pick(cfg.papers, 10),
          release: this.intro.releaseSec + (r(11) - 0.5) * cfg.throwSpreadSec,
          idle: pick(waiting, 12), phase: r(13) * 6,
        });
      }
    }
    return (this.kids = kids.sort((a, b) => a.y - b.y));
  }
}
