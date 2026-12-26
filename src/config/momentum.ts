export interface MomentumDef {
  /** 기세가 가득 찼을 때 나는 속도의 배율 */
  boost: number;
  /** 나타난 지 이만큼(초) 안에 잡아야 기세가 오른다. 빨리 잡을수록 많이 오른다 */
  swiftSec: number;
  /** 오르는 양(기세는 0~1): 적 하나를 나오자마자 잡음, 떼를 모두 잡음, 보스를 쓰러뜨림 */
  gain: { kill: number; squad: number; boss: number };
  /** 맞았을 때 잃는 비율 */
  hitLoss: number;
  /** 1초마다 줄어드는 양. 쉬지 않고 쓸어버려야 유지된다 */
  fade: number;
  /** 속도가 바뀐 기세를 따라가는 시간(초). 갑자기 빨라지거나 멈칫하지 않게 한다 */
  easeSec: number;
  /** 가득 찼을 때 바람 줄기의 세기(0~1) */
  wind: number;
  /** 가득 찼다고 알린 뒤, 이 아래로 떨어졌다가 다시 차야 또 알린다 */
  rearm: number;
}

/** 기세: 적을 빨리 쓸어버릴수록 차올라 비행이 빨라지고, 맞거나 머뭇거리면 줄어든다. */
export const momentum: MomentumDef = {
  boost: 2.5,
  swiftSec: 1,
  gain: { kill: 0.045, squad: 0.05, boss: 0.3 },
  hitLoss: 0.5,
  fade: 0.05,
  easeSec: 0.6,
  wind: 0.75,
  rearm: 0.6,
};
