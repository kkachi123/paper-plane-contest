import type { Wallet } from '../economy/Wallet.js';
import type { BestRecord } from './BestRecord.js';
import type { Career } from './Career.js';

/** 한 판의 결과. */
export interface RunResult {
  meters: number;
  /** 결과 화면 배경을 이어 그릴 거리(px) */
  distance: number;
  time: number;
  kills: number;
  gold: number;
  /** 쓰러뜨린 보스 id. 쓰러뜨린 순서대로 */
  bosses: readonly string[];
  level: number;
  /** 마지막 비행기 이름 */
  plane: string;
  skills: { name: string; level: number }[];
}

export interface SettledRun extends RunResult {
  isNewBest: boolean;
}

/** 판이 끝나면(추락하든 그만두든) 골드와 기록을 남긴다. */
export class RunSettlement {
  constructor(
    private readonly best: BestRecord,
    private readonly career: Career,
    private readonly wallet: Wallet,
  ) {}

  settle(run: RunResult): SettledRun {
    this.wallet.add(run.gold);
    this.career.add(run.meters, run.bosses);
    return { ...run, isNewBest: this.best.submit(run.meters) };
  }
}
