import type { testSave } from '../../config/testSave.js';
import type { IStorage } from '../../core/storage/IStorage.js';
import type { Closet } from '../closet/Closet.js';
import type { Wallet } from '../economy/Wallet.js';

const OPENED = 'testOpened';

/** 테스트용 저장을 처음 열 때, 진짜 저장에서 정해진 것만 베껴 온다. 진짜 저장에는 쓰지 않는다. */
export const bringSave = (from: IStorage, to: IStorage, { bring }: typeof testSave): void => {
  if (to.get(OPENED, false)) return;
  for (const key of bring) {
    const value = from.get<unknown>(key, null);
    if (value !== null) to.set(key, value);
  }
  to.set(OPENED, true);
};

/** 골드를 가득 채우고 옷장을 모두 연다. */
export const fillSave = (wallet: Wallet, closet: Closet, { gold }: typeof testSave): void => {
  if (wallet.gold < gold) wallet.add(gold - wallet.gold);
  closet.openAll();
};
