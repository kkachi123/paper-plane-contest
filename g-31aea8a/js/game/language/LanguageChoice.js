const KEY = 'language';
/** 지금 언어를 기억하고, 고른 언어를 이 기기에 적어 둔다. 처음에는 직접 고른 언어 → 기기의 첫 번째 언어 → 그 밖의 언어 순서로 본다. */
export class LanguageChoice {
    constructor(list, storage, 
    /** 기기(브라우저)가 알려 준 첫 번째 언어: ko-KR */
    device, other) {
        this.list = list;
        this.storage = storage;
        /** 언어를 바꿀 때를 정하는 일. 때가 되면 apply를 부른다 */
        this.turn = (apply) => apply();
        const find = (id) => list.find((l) => l.id === id);
        this.now = find(storage.get(KEY, '')) ?? find(device.toLowerCase().split('-')[0]) ?? find(other) ?? list[0];
    }
    get current() {
        return this.now;
    }
    /** 언어를 고르면 곧바로 바꾸지 않고 turn에 맡긴다. 화면을 덮은 뒤에 바꾸려고 쓴다. */
    onChoose(turn) {
        this.turn = turn;
    }
    /** 다른 언어로 바꾼다. 지금 쓰는 언어면 false */
    choose(id) {
        const next = this.list.find((l) => l.id === id);
        if (!next || next === this.now)
            return false;
        this.storage.set(KEY, id);
        this.turn(() => {
            this.now = next;
        });
        return true;
    }
}
