import type { Closet } from '../closet/Closet.js';
import type { Wallet } from '../economy/Wallet.js';
import type { SkillSummary } from '../skills/SkillInventory.js';
import type { BestRecord } from './BestRecord.js';
import type { Career } from './Career.js';
import type { RunCheckpoint } from './RunCheckpoint.js';

/** 판이 끝나도 남는 것. */
export interface RunEarnings {
  meters: number;
  gold: number;
  /** 쓰러뜨린 보스 id. 쓰러뜨린 순서대로 */
  bosses: readonly string[];
}

/** 한 판의 결과. */
export interface RunResult extends RunEarnings {
  /** 결과 화면 배경을 이어 그릴 거리(px) */
  distance: number;
  kills: number;
  skills: SkillSummary[];
}

export interface SettledRun extends RunResult {
  isNewBest: boolean;
  /** 이번 판을 던지기 전의 최고 기록 */
  previousBest: number;
}

/** 판이 끝나면(추락하든 그만두든) 골드와 기록을 남기고, 기록으로 얻은 것을 옷장에 넣는다. */
export class RunSettlement {
  constructor(
    private readonly best: BestRecord,
    private readonly career: Career,
    private readonly wallet: Wallet,
    private readonly closet: Closet,
    private readonly checkpoint: RunCheckpoint,
  ) {}

  settle(run: RunResult): SettledRun {
    return { ...run, ...this.keep(run) };
  }

  /** 지난번에 도중에 꺼진 판이 있으면 번 것을 넣고 돌려준다. */
  recover(): RunEarnings | null {
    const { saved } = this.checkpoint;
    if (saved) this.keep(saved);
    return saved;
  }

  private keep(run: RunEarnings): Pick<SettledRun, 'previousBest' | 'isNewBest'> {
    this.checkpoint.clear();
    this.wallet.add(run.gold);
    this.career.add(run.meters, run.bosses);
    const previousBest = this.best.value;
    const isNewBest = this.best.submit(run.meters);
    this.closet.collect();
    return { previousBest, isNewBest };
  }
}
