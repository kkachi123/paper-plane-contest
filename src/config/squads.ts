/** 떼가 늘어서는 모양 하나. 새 모양은 항목을 추가하고, 새 배치 방식이 필요할 때만 game/squads/formations.ts에 kind를 더한다. */
export interface SquadShapeDef {
  id: string;
  kind: string;
  /** 뽑힐 비중 */
  weight: number;
  params: Record<string, number>;
  /** 떼가 함께 쓰는 이동. 저마다의 이동 대신 써서 모양이 흐트러지지 않는다 */
  drill: { move: string; moveParams: Record<string, number> };
}

export interface SquadRuleDef {
  /** 한 떼의 수. 기세가 높을수록 max에 가까워진다 */
  size: { min: number; max: number };
  /** 기세가 가득 찼을 때 평소에 나오는 적의 몇 배를 떼로 더 내보내는지 */
  extra: number;
  /** 떼로 나온 적이 동시에 이보다 많아지면 다음 떼를 미룬다. 휴대폰에서 30마리까지 끊기지 않는 것을 재서 정했다 */
  maxAlive: number;
  /** 바탕 적의 속도에 곱한다. 기세가 높을수록 max에 가깝게 빨리 밀고 들어온다 */
  speedMul: { min: number; max: number };
  /** 화면 좌우 끝에서 띄우는 거리 */
  edge: number;
  /** 떼를 모두 잡았다는 말은 이만큼(초) 지나야 다시 띄운다. 소리는 잡을 때마다 난다 */
  praiseEverySec: number;
  shapes: readonly SquadShapeDef[];
}

const straight = { move: 'straightDown', moveParams: {} };

/** 적 떼: 빨리 날수록 많은 적이 무리를 지어 나온다. 기세가 없으면 나오지 않는다. */
export const squads: SquadRuleDef = {
  size: { min: 5, max: 10 },
  extra: 3,
  maxAlive: 30,
  speedMul: { min: 1.2, max: 2.4 },
  edge: 12,
  praiseEverySec: 8,
  shapes: [
    { id: 'vee', kind: 'vee', weight: 1, params: { gapX: 23, gapY: 26 }, drill: straight },
    { id: 'rows', kind: 'rows', weight: 1, params: { perRow: 5, gapX: 40, gapY: 42 }, drill: straight },
    { id: 'snake', kind: 'rows', weight: 1, params: { perRow: 1, gapX: 0, gapY: 34 }, drill: { move: 'winding', moveParams: { sway: 62, wave: 210 } } },
    { id: 'ring', kind: 'ring', weight: 1, params: { gap: 38 }, drill: straight },
  ],
};
