/** 저장소 계약. 지금은 브라우저 저장소, 나중에 서버 저장소로 바꿔도 사용하는 쪽은 그대로다. */
export interface IStorage {
  get<T>(key: string, fallback: T): T;
  set<T>(key: string, value: T): void;
  remove(key: string): void;
}
