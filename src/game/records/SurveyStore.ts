import type { IStorage } from '../../core/storage/IStorage.js';

const KEY = 'survey';

/** 질문 id별 답(점수 또는 고른 말)과 메모. */
export type SurveyAnswers = Record<string, string>;

/** 설문 답을 적는 대로 저장한다. */
export class SurveyStore {
  constructor(private readonly storage: IStorage) {}

  get answers(): SurveyAnswers {
    return this.storage.get<SurveyAnswers>(KEY, {});
  }

  set(id: string, value: string): void {
    this.storage.set(KEY, { ...this.answers, [id]: value });
  }

  clear(): void {
    this.storage.remove(KEY);
  }
}
