import { closet as closetItems } from '../config/closet.js';
import { heroOutfit } from '../config/crowd.js';
import { dexRules } from '../config/dex.js';
import { biomes } from '../config/scenery.js';
import type { TextDef } from '../config/text.js';
import type { GameConfig } from '../config/types.js';
import type { IStorage } from '../core/storage/IStorage.js';
import { Closet } from './closet/Closet.js';
import { Hangar } from './closet/Hangar.js';
import { Dex } from './dex/Dex.js';
import { dexPages } from './dex/dexPages.js';
import { CollectRuleRegistry } from './dex/ICollectRule.js';
import { registerCollectRules } from './dex/registerCollectRules.js';
import { UpgradeService } from './economy/UpgradeService.js';
import { Wallet } from './economy/Wallet.js';
import { BestRecord } from './records/BestRecord.js';
import { BossMarks } from './records/BossMarks.js';
import { Career } from './records/Career.js';
import { UnlockRuleRegistry } from './unlocks/IUnlockRule.js';
import { registerUnlockRules } from './unlocks/registerUnlockRules.js';

/** 판이 바뀌어도 이어지는 것들. */
export interface Progress {
  wallet: Wallet;
  best: BestRecord;
  career: Career;
  marks: BossMarks;
  dex: Dex;
  upgrades: UpgradeService;
  closet: Closet;
  hangar: Hangar;
}

/** 어느 저장을 이어 갈지 고를 때 보여 주는 것 */
export interface ProgressSummary {
  best: number;
  gold: number;
  planes: number;
  /** 도감을 채운 만큼(0~1) */
  dex: number;
  /** 던진 횟수. 0이면 아직 시작하지 않은 것으로 본다 */
  runs: number;
}

/** 저장소 하나에서 이어 할 것들을 연다. */
export const openProgress = (config: GameConfig, text: TextDef, storage: IStorage): Progress => {
  const wallet = new Wallet(storage);
  const best = new BestRecord(storage);
  const career = new Career(storage);
  const marks = new BossMarks(storage);
  const collectRules = new CollectRuleRegistry();
  registerCollectRules(collectRules);
  const dex = new Dex(dexPages(config, biomes, text), dexRules, collectRules, storage);
  const unlockRules = new UnlockRuleRegistry();
  registerUnlockRules(unlockRules);
  const upgrades = new UpgradeService(config.upgrades, config.enhanceRule, storage, wallet);
  const closet = new Closet(closetItems, heroOutfit, { career, best, marks, dex, upgrades }, unlockRules, storage, wallet);
  const hangar = new Hangar(storage, wallet, (plane) => closet.owns(plane));
  return { wallet, best, career, marks, dex, upgrades, closet, hangar };
};

export const summarize = ({ wallet, best, career, dex, closet }: Progress): ProgressSummary => ({
  best: best.value,
  gold: wallet.gold,
  planes: closet.list('plane').filter((i) => closet.owns(i)).length,
  dex: dex.count / dex.total,
  runs: career.data.runs,
});
