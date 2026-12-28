/** 위에서 아래로 곧게 내려온다. */
export class StraightDown {
    update(m, dt) {
        m.y += m.speed * dt;
    }
}
