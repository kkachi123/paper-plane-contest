import type { Vec2 } from '../../core/math.js';

/** 돌진 예고: 어디까지 지나갈지와, sec초 가운데 얼마나 지났는지. */
export interface ChargeWarning {
  to: Vec2;
  time: number;
  sec: number;
}

/** 움직이는 대상이 이동 패턴에 공개하는 상태. */
export interface Movable {
  x: number;
  y: number;
  readonly radius: number;
  speed: number;
  age: number;
  /** 돌진 예고. 패턴이 켜고 끈다 */
  warning: ChargeWarning | null;
}

/** 패턴이 참고할 수 있는 주변 정보. */
export interface MoveContext {
  /** 기체 위치(살아 있는 참조) */
  target: Vec2;
  /** 화면 크기 */
  width: number;
  height: number;
}

/** 적의 이동 방식. 새 움직임은 이 인터페이스를 구현해 레지스트리에 등록한다. */
export interface IMovePattern {
  update(m: Movable, dt: number, ctx: MoveContext): void;
}

/** 적 하나마다 새 패턴을 만든다(패턴이 자기 상태를 가질 수 있게). params는 EnemyDef.moveParams. */
export type MovePatternFactory = (params: Record<string, number>) => IMovePattern;

/** 필수 값이 빠진 설정을 일찍 알아채기 위한 도우미. */
export const param = (params: Record<string, number>, key: string): number => {
  const v = params[key];
  if (v === undefined) throw new Error(`Missing move param '${key}'`);
  return v;
};
