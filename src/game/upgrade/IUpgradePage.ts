import type { Vec2 } from '../../core/math.js';
import type { Renderer } from '../../core/Renderer.js';
import type { Actor } from '../stage/StageFrame.js';

/** 강화소의 한 쪽. 강화소는 무엇을 키우는 쪽인지 모르고 골라서 펼치기만 한다. */
export interface IUpgradePage {
  /** 화면 전체를 쓰는 연출 중이다. 제목과 버튼을 가린다 */
  readonly covering: boolean;
  /** 아직 보지 못한 것이 있다 */
  readonly hasNews: boolean;
  /** show는 고른 채로 보여 줄 것의 id */
  open(show?: string): void;
  close(): void;
  /** tap은 강화소의 버튼이 쓰고 남은 것 */
  update(dt: number, tap: Vec2 | null): void;
  /** 연출에 나오는 주인공 */
  actor(): Actor | null;
  render(r: Renderer): void;
}
