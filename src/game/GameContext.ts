import type { IInput } from '../core/input/IInput.js';
import type { Renderer } from '../core/Renderer.js';
import type { SceneManager } from '../core/SceneManager.js';
import type { IStorage } from '../core/storage/IStorage.js';
import type { LayoutDef } from '../config/layout.js';
import type { TextDef } from '../config/text.js';
import type { GameConfig } from '../config/types.js';
import type { MovePatternRegistry } from './movement/MovePatternRegistry.js';
import type { ShapeRegistry } from './shapes/ShapeRegistry.js';
import type { SkillRegistry } from './skills/SkillRegistry.js';

/** 화면 밖 기능(조절 패널, 구조도 페이지)을 씬이 직접 알지 않게 하는 연결 고리. */
export interface UiHooks {
  openTuning(): void;
  openDiagram(): void;
}

/** 씬들이 공유하는 서비스 묶음. main.ts에서 만들어 주입한다. */
export interface GameContext {
  renderer: Renderer;
  input: IInput;
  storage: IStorage;
  scenes: SceneManager;
  config: GameConfig;
  text: TextDef;
  layout: LayoutDef;
  shapes: ShapeRegistry;
  moves: MovePatternRegistry;
  skills: SkillRegistry;
  ui: UiHooks;
}
