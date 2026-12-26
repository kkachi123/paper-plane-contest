/**
 * 체력과 피격 후 무적 시간. 기체와 적이 함께 쓴다(DRY).
 * 유니티에서는 같은 이름의 컴포넌트(MonoBehaviour)로 옮긴다.
 */
export class Health {
  private cooldown = 0;
  private shield = 0;
  /** 있으면 다음 피해를 대신 막고 한 번만 불린다 */
  guard: (() => void) | null = null;
  /** 쓰러지는 순간 앞에서부터 하나씩 쓰인다. 돌려준 체력으로 다시 일어난다 */
  private readonly rescues: (() => number)[] = [];

  /** invincibleSec은 함수로 받아 조절 패널의 변경이 바로 반영되게 한다. */
  constructor(
    public hp: number,
    private readonly invincibleSec: () => number = () => 0,
  ) {}

  get isDead(): boolean {
    return this.hp <= 0;
  }

  /** 남은 무적 시간(초). */
  get invincibleLeft(): number {
    return this.cooldown;
  }

  /** 피해를 받았으면 true(죽었거나 무적이면 false). */
  takeDamage(amount: number): boolean {
    if (this.isDead || this.cooldown > 0 || this.shield > 0) return false;
    this.cooldown = this.invincibleSec();
    if (this.guard) {
      const block = this.guard;
      this.guard = null;
      block();
      return false;
    }
    this.hp -= amount;
    if (this.isDead) this.hp = this.rescues.shift()?.() ?? this.hp;
    return true;
  }

  /** 쓰러졌을 때 한 번 다시 일어날 기회를 더한다. 여러 개면 차례로 쓰인다. */
  addRescue(rise: () => number): void {
    this.rescues.push(rise);
  }

  /** sec초 동안 다치지 않는다. 맞은 뒤의 무적과 따로 센다(깜빡이지 않는다). */
  protect(sec: number): void {
    this.shield = Math.max(this.shield, sec);
  }

  /** 최대치를 넘지 않게 회복한다. */
  heal(amount: number, max: number): void {
    this.hp = Math.min(max, this.hp + amount);
  }

  update(dt: number): void {
    this.cooldown = Math.max(0, this.cooldown - dt);
    this.shield = Math.max(0, this.shield - dt);
  }
}
