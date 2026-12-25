import type { LayoutDef } from '../config/layout.js';
import type { TextDef } from '../config/text.js';
import type { GameConfig } from '../config/types.js';
import type { IAudio } from '../core/audio/IAudio.js';
import type { IMusic } from '../core/audio/IMusic.js';
import type { IHaptics } from '../core/haptics/Haptics.js';
import type { IInput } from '../core/input/IInput.js';
import type { Renderer } from '../core/Renderer.js';
import type { SceneManager } from '../core/SceneManager.js';
import type { IStorage } from '../core/storage/IStorage.js';
import type { UpgradeService } from './economy/UpgradeService.js';
import type { Wallet } from './economy/Wallet.js';
import type { MovePatternRegistry } from './movement/MovePatternRegistry.js';
import type { PlayLog } from './records/PlayLog.js';
import type { ShotPatternRegistry } from './weapons/ShotPatternRegistry.js';
import type { SkillRegistry } from './skills/SkillRegistry.js';
import type { IStageView } from './stage/StageFrame.js';

/** 화면 밖 기능(조절 패널, 구조도 페이지)을 씬이 직접 알지 않게 하는 연결 고리. */
export interface UiHooks {
  openTuning(): void;
  openDiagram(): void;
  openRecords(): void;
  soundOn(): boolean;
  toggleSound(): void;
  /** 규칙에 영향을 주는 수치를 기본값에서 바꿨는지 */
  isTuned(): boolean;
}

/** 씬들이 공유하는 서비스 묶음. main.ts에서 만들어 주입한다. */
export interface GameContext {
  /** 글자, 카드, 버튼을 그리는 앞쪽 화면 */
  renderer: Renderer;
  /** 풍경, 비행기, 적, 캐릭터를 그리는 뒤쪽 무대 */
  stage: IStageView;
  input: IInput;
  storage: IStorage;
  audio: IAudio;
  music: IMusic;
  haptics: IHaptics;
  wallet: Wallet;
  upgrades: UpgradeService;
  playLog: PlayLog;
  scenes: SceneManager;
  config: GameConfig;
  text: TextDef;
  /** 지금 화면 높이에 맞는 배치 */
  layout: () => LayoutDef;
  moves: MovePatternRegistry;
  skills: SkillRegistry;
  shotPatterns: ShotPatternRegistry;
  ui: UiHooks;
}
