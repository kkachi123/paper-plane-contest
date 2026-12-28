/** 위치와 충돌 반경을 가진 모든 게임 오브젝트의 공통 부모. */
export class Entity {
    constructor(x, y, radius) {
        this.x = x;
        this.y = y;
        this.radius = radius;
        this.alive = true;
    }
}
