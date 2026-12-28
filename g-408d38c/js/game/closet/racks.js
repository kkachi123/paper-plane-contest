/** 코디 자리 하나의 것들. */
export class SlotRack {
    constructor(closet, slot) {
        this.closet = closet;
        this.slot = slot;
    }
    list() {
        return this.closet.list(this.slot);
    }
    isWorn(item) {
        return this.closet.worn(this.slot) === item;
    }
    wear(item) {
        return this.closet.wear(item);
    }
}
/** 비행기의 외형. 능력은 강화소에서 따로 고른다. */
export class LookRack {
    constructor(closet) {
        this.closet = closet;
    }
    list() {
        return this.closet.list('plane');
    }
    isWorn(item) {
        return this.closet.lookPlane === item;
    }
    wear(item) {
        return item.slot === 'plane' && this.closet.wearLook(item);
    }
}
