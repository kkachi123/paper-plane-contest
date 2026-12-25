import type { IStorage } from './IStorage.js';

/**
 * localStorage 구현. 사생활 보호 모드 등으로 쓸 수 없으면 메모리에만 저장한다.
 * 키에는 게임별 접두사를 붙여 다른 게임과 섞이지 않게 한다.
 */
export class BrowserStorage implements IStorage {
  private readonly memory = new Map<string, string>();

  constructor(private readonly prefix: string) {}

  get<T>(key: string, fallback: T): T {
    const raw = this.read(this.prefix + key);
    if (raw === null) return fallback;
    try {
      return JSON.parse(raw) as T;
    } catch {
      return fallback;
    }
  }

  set<T>(key: string, value: T): void {
    const raw = JSON.stringify(value);
    this.memory.set(this.prefix + key, raw);
    try {
      localStorage.setItem(this.prefix + key, raw);
    } catch {
      /* 저장할 수 없는 환경: 메모리 값만 유지 */
    }
  }

  remove(key: string): void {
    this.memory.delete(this.prefix + key);
    try {
      localStorage.removeItem(this.prefix + key);
    } catch {
      /* 무시 */
    }
  }

  private read(fullKey: string): string | null {
    try {
      const v = localStorage.getItem(fullKey);
      if (v !== null) return v;
    } catch {
      /* 무시 */
    }
    return this.memory.get(fullKey) ?? null;
  }
}
