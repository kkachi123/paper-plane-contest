import type { LanguageDef } from '../../config/languages.js';
import type { IStorage } from '../../core/storage/IStorage.js';

const KEY = 'language';

/** 어느 언어로 열지 정하고, 고른 언어를 이 기기에 적어 둔다. 직접 고른 언어 → 기기의 첫 번째 언어 → 그 밖의 언어 순서로 본다. */
export class LanguageChoice {
  readonly current: LanguageDef;

  constructor(
    readonly list: readonly LanguageDef[],
    private readonly storage: IStorage,
    /** 기기(브라우저)가 알려 준 첫 번째 언어: ko-KR */
    device: string,
    other: string,
    /** 바꾼 언어로 게임을 처음부터 다시 여는 일 */
    private readonly restart: () => void,
  ) {
    const find = (id: string) => list.find((l) => l.id === id);
    this.current = find(storage.get(KEY, '')) ?? find(device.toLowerCase().split('-')[0]) ?? find(other) ?? list[0];
  }

  /** 다른 언어로 바꾼다. 지금 쓰는 언어면 false */
  choose(id: string): boolean {
    if (id === this.current.id) return false;
    this.storage.set(KEY, id);
    this.restart();
    return true;
  }
}
