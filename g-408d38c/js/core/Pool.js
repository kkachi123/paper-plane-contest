/** 다 쓴 객체를 모아 두었다가 다시 내준다. 자주 만들고 버리는 것(탄, 효과 조각)이 메모리를 계속 늘리지 않게 한다. */
export class Pool {
    constructor(create) {
        this.create = create;
        this.spare = [];
    }
    /** 내준 객체에는 지난 값이 남아 있을 수 있으니 받는 쪽이 모두 새로 채운다. */
    take() {
        return this.spare.pop() ?? this.create();
    }
    give(item) {
        this.spare.push(item);
    }
    /** 끝난 것을 목록에서 빼며 돌려받는다. 남은 것의 순서는 그대로다. */
    sweep(list, alive) {
        let w = 0;
        for (const item of list) {
            if (alive(item))
                list[w++] = item;
            else
                this.give(item);
        }
        list.length = w;
    }
}
