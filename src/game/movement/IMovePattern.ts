/** 움직이는 대상이 이동 패턴에 공개하는 상태. */
export interface Movable {
  x: number;
  y: number;
  speed: number;
  age: number;
}

/** 적의 이동 방식. 새 움직임은 이 인터페이스를 구현해 레지스트리에 등록한다. */
export interface IMovePattern {
  update(m: Movable, dt: number): void;
}

export type MovePatternFactory = () => IMovePattern;
