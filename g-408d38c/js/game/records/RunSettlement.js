/** 판이 끝나면(추락하든 그만두든) 골드와 기록을 남기고, 기록으로 얻은 것을 옷장에 넣는다. */
export class RunSettlement {
    constructor(best, career, marks, wallet, closet, checkpoint) {
        this.best = best;
        this.career = career;
        this.marks = marks;
        this.wallet = wallet;
        this.closet = closet;
        this.checkpoint = checkpoint;
    }
    settle(run) {
        return { ...run, ...this.keep(run) };
    }
    /** 지난번에 도중에 꺼진 판이 있으면 번 것을 넣고 돌려준다. */
    recover() {
        const { saved } = this.checkpoint;
        if (saved)
            this.keep(saved);
        return saved;
    }
    keep(run) {
        this.checkpoint.clear();
        this.wallet.add(run.gold);
        this.career.add(run.meters, run.bosses);
        const previousBest = this.best.value;
        const isNewBest = this.best.submit(run.meters, run.sec);
        this.marks.submit(run.record);
        return { previousBest, isNewBest, earned: this.closet.collect(run.record) };
    }
}
