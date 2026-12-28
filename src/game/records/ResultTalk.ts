import { resultTalk, type ResultMood } from '../../config/resultTalk.js';
import type { SettledRun } from './RunSettlement.js';

/** 판을 마친 기분을 고르는 규칙. 위에서부터 처음 맞는 것 하나를 쓴다. 새 기분은 줄만 추가한다. */
const moods: readonly { mood: ResultMood; when: (run: SettledRun) => boolean }[] = [
  { mood: 'outfit', when: (run) => run.earned.length > 0 },
  { mood: 'best', when: (run) => run.isNewBest },
  { mood: 'tried', when: () => true },
];

/** 결과 화면의 주인공이 할 말을 순서대로 들고 있다. 할 말이 떨어지면 조용히 있는다. */
export class ResultTalk {
  private queue: string[] = [];

  constructor(private readonly random: () => number = Math.random) {}

  start(run: SettledRun): void {
    const found = moods.find(({ when }) => when(run));
    this.queue = found ? [this.pick(found.mood)] : [];
  }

  /** 새 기록의 순위를 알게 됐다. */
  placed(place: number): void {
    if (place <= resultTalk.topPlace) this.queue.push(this.pick('topPlace'));
  }

  /** 화면이 열린 지 time초일 때 하는 말. 없으면 빈 글자 */
  line(time: number): string {
    return time < resultTalk.from ? '' : (this.queue[Math.floor((time - resultTalk.from) / resultTalk.sec)] ?? '');
  }

  private pick(mood: ResultMood): string {
    const lines = resultTalk.lines[mood];
    return lines[Math.floor(this.random() * lines.length)];
  }
}
