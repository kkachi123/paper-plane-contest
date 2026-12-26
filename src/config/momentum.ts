import type { FlairDef } from './flairs.js';

/** 기세에 따라 달라지는 모습. 줄 하나를 더 적으면 색이 바뀌는 구간이 하나 늘어난다. */
export interface MomentumStageDef {
  /** 기세(0~1)가 여기에 닿으면 바뀐다 */
  at: number;
  /** 초속 숫자의 색 */
  color: string;
  /** 비행기에 덧입히는 모습. 꼬리 불꽃으로 단계를 알아본다 */
  flair: FlairDef;
}

export interface MomentumDef {
  /** 기세가 가득 찼을 때 나는 속도의 배율. 그 사이는 기세에 비례해 매끄럽게 이어진다 */
  maxBoost: number;
  /** 낮은 단계부터 적는다 */
  stages: readonly MomentumStageDef[];
  /** 오른 단계는 기준보다 이만큼 더 떨어져야 내려간다. 경계에서 오락가락하지 않게 한다 */
  hold: number;
  /** 나타난 지 이만큼(초) 안에 잡아야 기세가 오른다. 빨리 잡을수록 많이 오른다 */
  swiftSec: number;
  /** 오르는 양(기세는 0~1): 적 하나를 나오자마자 잡음, 떼를 모두 잡음, 보스를 쓰러뜨림 */
  gain: { kill: number; squad: number; boss: number };
  /** 맞았을 때 잃는 비율. 레벨로 빨라진 속도는 잃지 않고 기세로 빨라진 만큼에서만 깎인다 */
  hitLoss: number;
  /** 맞아서 속도 배율이 이만큼 넘게 떨어지면 주춤한다 */
  noticeLoss: number;
  /** 1초마다 줄어드는 양. 쉬지 않고 쓸어버려야 유지된다 */
  fade: number;
  /** 바뀐 속도를 따라가는 시간(초). 맞았을 때는 바로 떨어진다 */
  easeSec: number;
  /** 가장 빠를 때 바람 줄기의 세기(0~1) */
  wind: number;
  /** 최고 속도라고 말한 뒤 이만큼(초) 지나야 다시 말한다. 불꽃과 숫자는 늘 바뀐다 */
  sayEverySec: number;
}

/** 빨강은 적의 공격에만 쓰므로 쓰지 않는다 */
const flair = (scale: number, color: string, core: string, trail: FlairDef['trail']): FlairDef => ({ flame: { scale, color, core }, trail });

/** 기세: 적을 빨리 쓸어버릴수록 차올라 초속이 오르고, 맞거나 머뭇거리면 줄어 초속이 떨어진다. 화면에는 초속으로만 보인다. */
export const momentum: MomentumDef = {
  maxBoost: 2.5,
  stages: [
    { at: 0.3, color: '#5cc8ff', flair: flair(1.7, '#38b6ff', '#e6f8ff', { width: 1.8, long: 1.4, color: '#8fdcff' }) },
    { at: 0.6, color: '#ffc62e', flair: flair(2.7, '#ffb514', '#fff6c8', { width: 3, long: 2, color: '#ffd65c' }) },
    { at: 0.9, color: '#a873ff', flair: flair(3.9, '#9450ff', '#f3e6ff', { width: 4.4, long: 2.8, color: '#bb8cff' }) },
  ],
  hold: 0.1,
  swiftSec: 1,
  gain: { kill: 0.045, squad: 0.05, boss: 0.3 },
  hitLoss: 0.5,
  noticeLoss: 0.15,
  fade: 0.05,
  easeSec: 0.25,
  wind: 0.75,
  sayEverySec: 12,
};
