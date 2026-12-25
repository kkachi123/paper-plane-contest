import { createConfig } from './config/index.js';
import { layout } from './config/layout.js';
import { text } from './config/text.js';
import { createTuningParams } from './config/tuning.js';
import { Game } from './core/Game.js';
import { PointerInput } from './core/input/PointerInput.js';
import { Renderer } from './core/Renderer.js';
import { SceneManager } from './core/SceneManager.js';
import { BrowserStorage } from './core/storage/BrowserStorage.js';
import { TuningPanel } from './core/tuning/TuningPanel.js';
import { TuningStore } from './core/tuning/TuningStore.js';
import type { GameContext } from './game/GameContext.js';
import { MovePatternRegistry, registerMovePatterns } from './game/movement/MovePatternRegistry.js';
import { PlayScene } from './game/scenes/PlayScene.js';
import { ResultScene } from './game/scenes/ResultScene.js';
import { SceneKeys } from './game/scenes/SceneKeys.js';
import { TitleScene } from './game/scenes/TitleScene.js';
import { registerNotebookShapes } from './game/shapes/notebookShapes.js';
import { ShapeRegistry } from './game/shapes/ShapeRegistry.js';
import { registerSkills, SkillRegistry } from './game/skills/SkillRegistry.js';

/** 조립만 하는 곳(의존성 주입). 규칙이나 수치는 여기 두지 않는다. */
const boot = async (): Promise<void> => {
  const config = createConfig();
  const stage = document.getElementById('stage');
  const canvas = document.getElementById('game');
  if (!(stage instanceof HTMLElement) || !(canvas instanceof HTMLCanvasElement)) throw new Error('Missing #stage or #game');

  try {
    await Promise.race([document.fonts.load(`700 20px ${config.theme.font}`), new Promise((r) => setTimeout(r, 1500))]);
  } catch {
    /* 글꼴을 못 불러와도 기본 글꼴로 진행 */
  }

  const storage = new BrowserStorage('note-pilot:');
  const tuningStore = new TuningStore(createTuningParams(config), storage);
  const renderer = new Renderer(canvas, config.world.width, config.world.height, config.theme.font);
  const input = new PointerInput(canvas, (x, y) => renderer.toLogical(x, y), { tapMaxMove: 12, tapMaxSec: 0.4 });
  const scenes = new SceneManager();
  const game = new Game(scenes, renderer, config.world.maxDt);
  const panel = new TuningPanel(stage, tuningStore, text.tuningPanel, (open) => game.setPaused(open));

  const shapes = new ShapeRegistry();
  registerNotebookShapes(shapes);
  const moves = new MovePatternRegistry();
  registerMovePatterns(moves);
  const skills = new SkillRegistry();
  registerSkills(skills);

  const ctx: GameContext = {
    renderer,
    input,
    storage,
    scenes,
    config,
    text,
    layout,
    shapes,
    moves,
    skills,
    ui: {
      openTuning: () => panel.open(),
      openDiagram: () => {
        location.href = 'diagram.html';
      },
    },
  };

  scenes.register(SceneKeys.title, new TitleScene(ctx)).register(SceneKeys.play, new PlayScene(ctx)).register(SceneKeys.result, new ResultScene(ctx));
  scenes.change(SceneKeys.title);
  game.start();
};

boot().catch((err: unknown) => {
  const box = document.getElementById('error');
  if (box) {
    box.hidden = false;
    box.textContent = `오류: ${err instanceof Error ? err.message : String(err)}`;
  }
});
