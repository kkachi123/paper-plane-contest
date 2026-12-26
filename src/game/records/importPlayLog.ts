import type { IStorage } from '../../core/storage/IStorage.js';
import type { Career } from './Career.js';

const OLD_KEY = 'playLog';
/** 그때 보스가 나오던 순서 */
const OLD_ORDER = ['pigeonKing', 'queenBee', 'owlKing', 'octopus', 'snowmanKing', 'mothership'];

/** v0.4까지의 플레이 기록을 "내 기록"으로 한 번 옮긴다. 그때는 보스 수만 적었지만, 보스는 늘 같은 순서로 나와 누구였는지 알 수 있다. */
export const importPlayLog = (storage: IStorage, career: Career): void => {
  if (!career.isEmpty) return;
  const { runs } = storage.get<{ runs?: { meters: number; bosses: number }[] }>(OLD_KEY, {});
  if (!Array.isArray(runs)) return;
  for (const r of runs) career.add(r.meters, Array.from({ length: r.bosses }, (_, i) => OLD_ORDER[i % OLD_ORDER.length]));
};
