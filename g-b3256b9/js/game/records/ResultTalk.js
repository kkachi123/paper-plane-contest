import { resultTalk } from '../../config/resultTalk.js';
/** 판을 마친 기분을 고르는 규칙. 위에서부터 처음 맞는 것 하나를 쓴다. 새 기분은 줄만 추가한다. */
const moods = [
    { mood: 'outfit', when: (run) => run.earned.length > 0 },
    { mood: 'best', when: (run) => run.isNewBest },
    { mood: 'tried', when: () => true },
];
/** 결과 화면의 주인공이 할 말을 순서대로 들고 있다. 할 말이 떨어지면 조용히 있는다. */
export class ResultTalk {
    constructor(random = Math.random) {
        this.random = random;
        this.queue = [];
    }
    start(run) {
        const found = moods.find(({ when }) => when(run));
        this.queue = found ? [this.pick(found.mood)] : [];
    }
    /** 새 기록의 순위를 알게 됐다. */
    placed(place) {
        if (place <= resultTalk.topPlace)
            this.queue.push(this.pick('topPlace'));
    }
    /** 화면이 열린 지 time초일 때 하는 말. 없으면 빈 글자 */
    line(time) {
        return time < resultTalk.from ? '' : (this.queue[Math.floor((time - resultTalk.from) / resultTalk.sec)] ?? '');
    }
    pick(mood) {
        const lines = resultTalk.lines[mood];
        return lines[Math.floor(this.random() * lines.length)];
    }
}
