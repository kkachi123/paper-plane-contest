import type { FlairDef } from './flairs.js';

/** 기세 한 단계. 줄 하나를 더 적으면 단계와 막대의 칸이 하나 늘어난다. */
export interface MomentumStageDef {
  /** 기세(0~1)가 여기에 닿으면 오른다 */
  at: number;
  /** 이 단계에서 나는 속도의 배율 */
  boost: number;
  /** 막대에 채우는 색 */
  color: string;
  /** 비행기에 덧입히는 모습. 꼬리 불꽃으로 단계를 알아본다 */
  flair: FlairDef;
}

export interface MomentumDef {
  /** 낮은 단계부터 적는다 */
  stages: readonly MomentumStageDef[];
  /** 오른 단계는 기준보다 이만큼 더 떨어져야 내려간다. 경계에서 오락가락하지 않게 한다 */
  hold: number;
  /** 나타난 지 이만큼(초) 안에 잡아야 기세가 오른다. 빨리 잡을수록 많이 오른다 */
  swiftSec: number;
  /** 오르는 양(기세는 0~1): 적 하나를 나오자마자 잡음, 떼를 모두 잡음, 보스를 쓰러뜨림 */
  gain: { kill: number; squad: number; boss: number };
  /** 맞았을 때 잃는 비율 */
  hitLoss: number;
  /** 1초마다 줄어드는 양. 쉬지 않고 쓸어버려야 유지된다 */
  fade: number;
  /** 바뀐 단계의 속도를 따라가는 시간(초). 오를 때는 확 치고 나가고 내려갈 때는 천천히 잦아든다 */
  easeSec: { up: number; down: number };
  /** 가장 빠를 때 바람 줄기의 세기(0~1) */
  wind: number;
  /** 올랐다고 말한 단계는 이만큼(초) 지나야 다시 말한다. 불꽃과 막대는 늘 바뀐다 */
  sayEverySec: number;
}

/** 빨강은 적의 공격에만 쓰므로 쓰지 않는다 */
const flair = (scale: number, color: string, core: string, trail: FlairDef['trail']): FlairDef => ({ flame: { scale, color, core }, trail });

/** 기세: 적을 빨리 쓸어버릴수록 차올라 한 단계씩 빨라지고, 맞거나 머뭇거리면 줄어든다. */
export const momentum: MomentumDef = {
  stages: [
    { at: 0.3, boost: 1.5, color: '#5cc8ff', flair: flair(1.7, '#38b6ff', '#e6f8ff', { width: 1.8, long: 1.4, color: '#8fdcff' }) },
    { at: 0.6, boost: 2, color: '#ffc62e', flair: flair(2.7, '#ffb514', '#fff6c8', { width: 3, long: 2, color: '#ffd65c' }) },
    { at: 0.9, boost: 2.5, color: '#a873ff', flair: flair(3.9, '#9450ff', '#f3e6ff', { width: 4.4, long: 2.8, color: '#bb8cff' }) },
  ],
  hold: 0.1,
  swiftSec: 1,
  gain: { kill: 0.045, squad: 0.05, boss: 0.3 },
  hitLoss: 0.5,
  fade: 0.05,
  easeSec: { up: 0.2, down: 0.6 },
  wind: 0.75,
  sayEverySec: 12,
};
