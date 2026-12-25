/**
 * 조절 패널에서 바꿀 수 있는 수치 하나.
 * target 객체의 key 속성을 직접 바꾸므로, 그 값을 매 프레임 읽는 코드에 즉시 반영된다.
 */
export interface TuningParam {
  id: string;
  group: string;
  label: string;
  min: number;
  max: number;
  step: number;
  target: Record<string, unknown>;
  key: string;
  /** 보기, 소리처럼 게임 규칙과 무관한 수치면 true */
  neutral?: boolean;
}
