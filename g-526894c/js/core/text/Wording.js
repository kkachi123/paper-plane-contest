/** 안에 든 문자열의 자리를 모두 모은다. 같은 것을 두 번 보지 않는다. */
const spotsIn = (data, seen = new Set()) => {
    if (typeof data !== 'object' || data === null || seen.has(data))
        return [];
    seen.add(data);
    const box = data;
    return Object.keys(box).flatMap((key) => {
        const value = box[key];
        return typeof value === 'string' ? [{ box, key, from: value }] : spotsIn(value, seen);
    });
};
/** 같은 뼈대의 문구를 그 자리에 옮겨 적는다. */
const pour = (from, into) => {
    const to = into;
    for (const [key, value] of Object.entries(from)) {
        if (typeof value === 'object' && value !== null)
            pour(value, to[key]);
        else
            to[key] = value;
    }
};
/**
 * 화면에 나오는 모든 문구. 언어를 바꾸면 그 자리에서 내용만 바꿔 적어서, 이 문구를 쥐고 있는 쪽은 다시 받지 않아도 된다.
 * 데이터의 원래 문구를 기억해 두므로 몇 번이고 바꿀 수 있다.
 */
export class Wording {
    constructor(base, contents) {
        this.text = JSON.parse(JSON.stringify(base));
        this.spots = spotsIn(contents);
    }
    /** 다른 언어로 바꿔 적는다. 낱말집이 없으면 데이터는 원래 문구로 돌아간다 */
    speak(text, book) {
        pour(text, this.text);
        for (const { box, key, from } of this.spots)
            box[key] = book?.find(from) ?? from;
    }
}
