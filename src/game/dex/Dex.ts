import type { DexSort, CollectRuleDef } from '../../config/dex.js';
import type { IStorage } from '../../core/storage/IStorage.js';
import type { CollectRuleRegistry, ICollectRule } from './ICollectRule.js';
import { dexEntries, type DexEntry, type DexPages } from './dexPages.js';

const KEY = 'dex';

interface DexSave {
  /** 등록한 것들의 key */
  got: string[];
  /** 아직 등록하지 못한 것을 만난 횟수 */
  met: Record<string, number>;
}

/** 도감: 무엇을 등록했는지 기억한다. 언제 등록되는지는 규칙이, 어떻게 보이는지는 화면이 정한다. */
export class Dex {
  private readonly entries = new Map<string, { entry: DexEntry; rule: ICollectRule }>();
  private readonly got: Set<string>;
  private readonly met: Map<string, number>;

  constructor(
    private book: DexPages,
    defs: Readonly<Record<DexSort, CollectRuleDef>>,
    rules: CollectRuleRegistry,
    private readonly storage: IStorage,
    private readonly luck: () => number = Math.random,
  ) {
    for (const entry of dexEntries(book)) {
      const def = defs[entry.sort];
      this.entries.set(entry.key, { entry, rule: rules.get(def.kind)(def) });
    }
    const saved = storage.get<DexSave | null>(KEY, null);
    this.got = new Set(saved?.got.filter((key) => this.entries.has(key)));
    this.met = new Map(Object.entries(saved?.met ?? {}));
  }

  /** 책에 늘어놓는 순서대로의 목록 */
  get pages(): DexPages {
    return this.book;
  }

  /** 이름만 바뀐 같은 목록으로 다시 찍는다. 등록한 것은 그대로다. */
  reprint(pages: DexPages): void {
    this.book = pages;
    for (const entry of dexEntries(pages)) {
      const found = this.entries.get(entry.key);
      if (found) found.entry = entry;
    }
  }

  get total(): number {
    return this.entries.size;
  }

  get count(): number {
    return this.got.size;
  }

  has(key: string): boolean {
    return this.got.has(key);
  }

  /** 한 번 만났다. 이번에 등록되면 바로 저장하고 돌려준다. 날고 있는 동안 자주 부르므로 등록될 때만 저장한다. */
  meet(key: string): DexEntry | null {
    const found = this.entries.get(key);
    if (!found || this.got.has(key)) return null;
    const times = (this.met.get(key) ?? 0) + 1;
    this.met.set(key, times);
    if (!found.rule.accepts(times, this.luck())) return null;
    this.add(key);
    this.save();
    return found.entry;
  }

  /** 도감이 생기기 전에 만난 횟수를 넣어 준다. 도감을 처음 열 때 한 번만 넣는다. */
  bring(met: Readonly<Record<string, number>>): void {
    if (this.storage.get<DexSave | null>(KEY, null)) return;
    for (const [key, times] of Object.entries(met)) {
      const found = this.entries.get(key);
      if (!found || times <= 0) continue;
      this.met.set(key, times);
      if (times >= found.rule.sure) this.add(key);
    }
    this.save();
  }

  /** 모두 등록한다(테스트용). */
  fill(): void {
    for (const key of this.entries.keys()) this.add(key);
    this.save();
  }

  /** 만난 횟수까지 적어 둔다. */
  save(): void {
    this.storage.set<DexSave>(KEY, { got: [...this.got], met: Object.fromEntries(this.met) });
  }

  private add(key: string): void {
    this.got.add(key);
    this.met.delete(key);
  }
}
