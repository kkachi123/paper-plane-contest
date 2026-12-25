import { createConfig } from './config/index.js';
import { createLayout, type LayoutDef } from './config/layout.js';
import { look } from './config/look.js';
import { text } from './config/text.js';
import { createTuningParams, volumeParams } from './config/tuning.js';
import { AudioDevice } from './core/audio/AudioDevice.js';
import { LoopMusic } from './core/audio/LoopMusic.js';
import { SynthAudio } from './core/audio/SynthAudio.js';
import { TrackRenderer } from './core/audio/TrackRenderer.js';
import { Game } from './core/Game.js';
import { BrowserHaptics } from './core/haptics/Haptics.js';
import { PointerInput } from './core/input/PointerInput.js';
import { Renderer } from './core/Renderer.js';
import { SceneManager } from './core/SceneManager.js';
import { BrowserStorage } from './core/storage/BrowserStorage.js';
import { TuningPanel } from './core/tuning/TuningPanel.js';
import { TuningStore } from './core/tuning/TuningStore.js';
import { UpgradeService } from './game/economy/UpgradeService.js';
import { Wallet } from './game/economy/Wallet.js';
import type { GameContext } from './game/GameContext.js';
import { MovePatternRegistry, registerMovePatterns } from './game/movement/MovePatternRegistry.js';
import { PlayLog } from './game/records/PlayLog.js';
import { RecordsPanel } from './game/records/RecordsPanel.js';
import { SurveyStore } from './game/records/SurveyStore.js';
import { PlayScene } from './game/scenes/PlayScene.js';
import { ResultScene } from './game/scenes/ResultScene.js';
import { SceneKeys } from './game/scenes/SceneKeys.js';
import { TitleScene } from './game/scenes/TitleScene.js';
import { UpgradeScene } from './game/scenes/UpgradeScene.js';
import { registerSkills, SkillRegistry } from './game/skills/SkillRegistry.js';
import { registerShotPatterns, ShotPatternRegistry } from './game/weapons/ShotPatternRegistry.js';
import { StageView } from './game/stage/StageView.js';

const FONT_WAIT_MS = 1500;

const element = <T extends HTMLElement>(id: string, type: new () => T): T => {
  const el = document.getElementById(id);
  if (!(el instanceof type)) throw new Error(`Missing #${id}`);
  return el;
};

/** 조립만 하는 곳(의존성 주입). 규칙이나 수치는 여기 두지 않는다. */
const boot = async (): Promise<void> => {
  const config = createConfig();
  const host = element('stage', HTMLElement);
  const canvas = element('ui', HTMLCanvasElement);
  const { width, minHeight, maxHeight, maxDt } = config.world;

  try {
    await Promise.race([document.fonts.load(`20px ${config.theme.font}`, `${text.titleTop}${text.titleBottom}`), new Promise((r) => setTimeout(r, FONT_WAIT_MS))]);
  } catch {
    /* 글꼴을 못 불러와도 기본 글꼴로 진행 */
  }

  const storage = new BrowserStorage('note-pilot:');
  const tuningStore = new TuningStore(createTuningParams(config), storage);
  const renderer = new Renderer(canvas, element('frame', HTMLElement), { width, minHeight, maxHeight, maxDpr: look.maxDpr, font: config.theme.font });
  const stage = new StageView(element('view', HTMLCanvasElement), config);
  let layout: LayoutDef = createLayout(renderer.height);
  renderer.onResize((cssW, cssH, logicalH) => {
    layout = createLayout(logicalH);
    stage.resize(cssW, cssH, logicalH);
  });

  const input = new PointerInput(canvas, (x, y) => renderer.toLogical(x, y), { tapMaxMove: 12, tapMaxSec: 0.4 });
  const scenes = new SceneManager();
  const game = new Game(scenes, renderer, maxDt);
  const pause = (open: boolean): void => game.setPaused(open);
  const panel = new TuningPanel(host, tuningStore, text.tuningPanel, pause);
  const wallet = new Wallet(storage);
  const upgrades = new UpgradeService(config.upgrades, storage, wallet);
  const playLog = new PlayLog(storage);
  const records = new RecordsPanel(host, { config, text, playLog, surveys: new SurveyStore(storage), wallet, upgrades }, pause);
  const volumes = volumeParams.map((id) => tuningStore.find(id));
  const device = new AudioDevice(window);
  const music = new LoopMusic(config.music, new TrackRenderer(config.music), device);
  tuningStore.onChange(() => music.refreshVolume());
  const moves = new MovePatternRegistry();
  registerMovePatterns(moves);
  const skills = new SkillRegistry();
  registerSkills(skills);
  const shotPatterns = new ShotPatternRegistry();
  registerShotPatterns(shotPatterns);

  const ctx: GameContext = {
    renderer,
    stage,
    input,
    storage,
    audio: new SynthAudio(config.sound, device),
    music,
    haptics: new BrowserHaptics(config.haptics),
    wallet,
    upgrades,
    playLog,
    scenes,
    config,
    text,
    layout: () => layout,
    moves,
    skills,
    shotPatterns,
    ui: {
      openTuning: () => panel.open(),
      openRecords: () => records.open(),
      soundOn: () => tuningStore.isOn(volumes),
      toggleSound: () => tuningStore.toggle(volumes),
      isTuned: () => tuningStore.rulesChanged,
      openDiagram: () => {
        location.href = 'diagram.html';
      },
    },
  };

  scenes.register(SceneKeys.title, new TitleScene(ctx)).register(SceneKeys.play, new PlayScene(ctx)).register(SceneKeys.result, new ResultScene(ctx)).register(SceneKeys.upgrade, new UpgradeScene(ctx));
  scenes.change(SceneKeys.title);
  game.start();
};

boot().catch((err: unknown) => {
  const box = document.getElementById('error');
  if (box) {
    box.hidden = false;
    box.textContent = `게임을 열지 못했어요. 새로고침해도 같으면 다른 브라우저에서 열어 주세요. (${err instanceof Error ? err.message : String(err)})`;
  }
});
