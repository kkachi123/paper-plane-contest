import { createConfig } from './config/index.js';
import { closet as closetItems } from './config/closet.js';
import { heroOutfit } from './config/crowd.js';
import { dexRules } from './config/dex.js';
import { uiFeedback } from './config/feedback.js';
import { createLayout, type LayoutDef } from './config/layout.js';
import { look } from './config/look.js';
import { transition } from './config/transition.js';
import { biomes } from './config/scenery.js';
import { createSettings } from './config/settings.js';
import { rank as rankDef } from './config/rank.js';
import { saveReset } from './config/saveReset.js';
import { testSave } from './config/testSave.js';
import { text } from './config/text.js';
import type { GameConfig } from './config/types.js';
import { AudioDevice } from './core/audio/AudioDevice.js';
import { LoopMusic } from './core/audio/LoopMusic.js';
import { SynthAudio } from './core/audio/SynthAudio.js';
import { TrackRenderer } from './core/audio/TrackRenderer.js';
import { CuePlayer } from './core/feedback/CuePlayer.js';
import { Game } from './core/Game.js';
import { BrowserHost, type IHost } from './core/host/IHost.js';
import { BrowserHaptics } from './core/haptics/Haptics.js';
import { PointerInput } from './core/input/PointerInput.js';
import { Renderer } from './core/Renderer.js';
import { SceneManager } from './core/SceneManager.js';
import { SettingsStore } from './core/settings/SettingsStore.js';
import { BrowserStorage } from './core/storage/BrowserStorage.js';
import type { IStorage } from './core/storage/IStorage.js';
import { WindowStack } from './core/ui/WindowStack.js';
import { AbilityRegistry } from './game/abilities/IAbility.js';
import { registerAbilities } from './game/abilities/registerAbilities.js';
import { Closet } from './game/closet/Closet.js';
import { Hangar } from './game/closet/Hangar.js';
import { UpgradeService } from './game/economy/UpgradeService.js';
import { Wallet } from './game/economy/Wallet.js';
import { BackKey } from './game/BackKey.js';
import type { GameContext } from './game/GameContext.js';
import { Dex } from './game/dex/Dex.js';
import { dexKey, dexPages } from './game/dex/dexPages.js';
import { CollectRuleRegistry } from './game/dex/ICollectRule.js';
import { registerCollectRules } from './game/dex/registerCollectRules.js';
import { TipBook } from './game/guide/TipBook.js';
import { ItemRegistry } from './game/items/IItemEffect.js';
import { registerItems } from './game/items/registerItems.js';
import { MovePatternRegistry, registerMovePatterns } from './game/movement/MovePatternRegistry.js';
import type { IRankBoard } from './game/rank/IRankBoard.js';
import { RankClub } from './game/rank/RankClub.js';
import { BestRecord } from './game/records/BestRecord.js';
import { BossMarks } from './game/records/BossMarks.js';
import { Career } from './game/records/Career.js';
import { bringSave, fillSave, resetSaves } from './game/records/openSave.js';
import { importPlayLog } from './game/records/importPlayLog.js';
import { RunCheckpoint } from './game/records/RunCheckpoint.js';
import { RunSettlement } from './game/records/RunSettlement.js';
import { ClosetScene } from './game/scenes/ClosetScene.js';
import { DexScene } from './game/scenes/DexScene.js';
import { PlayScene } from './game/scenes/PlayScene.js';
import { ResultScene } from './game/scenes/ResultScene.js';
import { registerUnlockRules } from './game/unlocks/registerUnlockRules.js';
import { UnlockRuleRegistry } from './game/unlocks/IUnlockRule.js';
import { SceneKeys } from './game/scenes/SceneKeys.js';
import { TitleScene } from './game/scenes/TitleScene.js';
import { UpgradeScene } from './game/scenes/UpgradeScene.js';
import { registerSkills, SkillRegistry } from './game/skills/SkillRegistry.js';
import { registerShotFlights, ShotFlightRegistry } from './game/weapons/ShotFlightRegistry.js';
import { registerShotPatterns, ShotPatternRegistry } from './game/weapons/ShotPatternRegistry.js';
import { PaperCurtain } from './game/view/PaperCurtain.js';
import { StageView } from './game/stage/StageView.js';

const FONT_WAIT_MS = 1500;

/** 개발용 도구가 끼어드는 자리. 출시용 빌드에는 도구가 들어가지 않는다. */
export interface DevTools {
  attach(host: HTMLElement, game: Game): void;
}

/** 게임을 어디에 어떻게 담을지. 적지 않은 것은 웹의 기본을 쓴다. */
export interface AppOptions {
  host?: IHost;
  /** false면 테스트용 저장이 켜져 있어도 진짜 저장으로 연다 */
  trial?: boolean;
  /** 순위표를 잇는 일. 없거나 null을 주면 랭킹 없이 연다 */
  board?: (storage: IStorage) => IRankBoard | null;
  tools?: (config: GameConfig, storage: IStorage) => DevTools;
}

const element = <T extends HTMLElement>(id: string, type: new () => T): T => {
  const el = document.getElementById(id);
  if (!(el instanceof type)) throw new Error(`Missing #${id}`);
  return el;
};

/** 조립만 하는 곳(의존성 주입). 규칙이나 수치는 여기 두지 않는다. */
const boot = async ({ host, trial, board: createBoard, tools: createTools }: AppOptions & { host: IHost }): Promise<void> => {
  const config = createConfig();
  const mainSave = new BrowserStorage('note-pilot:');
  const trialSave = new BrowserStorage(testSave.prefix);
  resetSaves(mainSave, [trialSave], saveReset);
  const storage = trial ? trialSave : mainSave;
  if (trial) bringSave(mainSave, trialSave, testSave);
  const tools = createTools?.(config, storage);
  const canvas = element('ui', HTMLCanvasElement);
  const { width, minHeight, maxHeight, maxDt } = config.world;

  try {
    await Promise.race([document.fonts.load(`20px ${config.theme.font}`, `${text.titleTop}${text.titleBottom}`), new Promise((r) => setTimeout(r, FONT_WAIT_MS))]);
  } catch {
    /* 글꼴을 못 불러와도 기본 글꼴로 진행 */
  }

  const wallet = new Wallet(storage);
  const best = new BestRecord(storage);
  const career = new Career(storage);
  const bossOrder = biomes.map((b) => config.encounters[b.id].boss);
  importPlayLog(storage, career);
  const marks = new BossMarks(storage);
  const collectRules = new CollectRuleRegistry();
  registerCollectRules(collectRules);
  const dex = new Dex(dexPages(config, biomes, text), dexRules, collectRules, storage);
  const unlockRules = new UnlockRuleRegistry();
  registerUnlockRules(unlockRules);
  const upgrades = new UpgradeService(config.upgrades, config.enhanceRule, storage, wallet);
  const closet = new Closet(closetItems, heroOutfit, { career, best, marks, dex, upgrades }, unlockRules, storage, wallet);
  const hangar = new Hangar(storage, wallet, (plane) => closet.owns(plane));
  const board = createBoard?.(storage);
  const rank = board ? new RankClub(board, storage, best, () => hangar.model(closet.lookPlane), rankDef) : null;
  const checkpoint = new RunCheckpoint(storage);
  const settlement = new RunSettlement(best, career, marks, wallet, closet, checkpoint);
  const recovered = settlement.recover();
  // 도감이 생기기 전에 이긴 보스도 센다
  dex.bring(Object.fromEntries(Object.entries(career.data.bosses).map(([id, times]) => [dexKey.monster(id), times])));
  closet.collect();
  if (trial) fillSave(wallet, closet, testSave);

  const renderer = new Renderer(canvas, element('frame', HTMLElement), { width, minHeight, maxHeight, maxDpr: look.maxDpr, font: config.theme.font });
  const stage = new StageView(element('view', HTMLCanvasElement), config, () => closet.outfit());
  let layout: LayoutDef = createLayout(renderer.height);
  renderer.onResize((cssW, cssH, logicalH) => {
    layout = createLayout(logicalH);
    stage.resize(cssW, cssH, logicalH);
  });

  const input = new PointerInput(canvas, (x, y) => renderer.toLogical(x, y), { tapMaxMove: 12, tapMaxSec: 0.4 });
  const scenes = new SceneManager(new PaperCurtain(config.theme), transition);
  const windows = new WindowStack();
  const game = new Game(scenes, windows, input, renderer, maxDt);

  const device = new AudioDevice(window);
  const audio = new SynthAudio(config.sound, device);
  const music = new LoopMusic(config.music, new TrackRenderer(config.music), device);
  const haptics = new BrowserHaptics(config.haptics);
  const settings = new SettingsStore(createSettings(config, { haptics: haptics.supported }), storage);
  settings.onChange(() => music.refreshVolume());

  const moves = new MovePatternRegistry();
  registerMovePatterns(moves);
  const skills = new SkillRegistry();
  registerSkills(skills);
  const shotPatterns = new ShotPatternRegistry();
  registerShotPatterns(shotPatterns);
  const shotFlights = new ShotFlightRegistry();
  registerShotFlights(shotFlights);

  const abilities = new AbilityRegistry();
  registerAbilities(abilities);
  const items = new ItemRegistry();
  registerItems(items);

  const ctx: GameContext = {
    renderer,
    stage,
    input,
    audio,
    music,
    haptics,
    cues: new CuePlayer(uiFeedback, audio, haptics),
    settings,
    windows,
    wallet,
    upgrades,
    closet,
    hangar,
    abilities,
    items,
    dex,
    best,
    career,
    rank,
    settlement,
    checkpoint,
    tips: new TipBook(storage),
    scenes,
    config,
    text,
    layout: () => layout,
    moves,
    skills,
    shotPatterns,
    shotFlights,
  };

  scenes.register(SceneKeys.title, new TitleScene(ctx, bossOrder, recovered)).register(SceneKeys.play, new PlayScene(ctx)).register(SceneKeys.result, new ResultScene(ctx)).register(SceneKeys.upgrade, new UpgradeScene(ctx)).register(SceneKeys.closet, new ClosetScene(ctx)).register(SceneKeys.dex, new DexScene(ctx));
  scenes.change(SceneKeys.title);
  tools?.attach(element('stage', HTMLElement), game);
  host.onBack(new BackKey(scenes, windows, ctx.cues, SceneKeys.title).press);
  game.start();
  // 지난번에 올리지 못한 기록을 올린다
  void rank?.report();
};

/** 게임을 연다. 실패하면 화면에 이유를 보여 준다. */
export const startApp = ({ host = new BrowserHost(), trial = testSave.on, ...rest }: AppOptions = {}): void => {
  const opened = boot({ host, trial, ...rest }).catch((err: unknown) => {
    const box = document.getElementById('error');
    if (!box) return;
    box.hidden = false;
    box.textContent = `게임을 열지 못했어요. 새로고침해도 같으면 다른 브라우저에서 열어 주세요. (${err instanceof Error ? err.message : String(err)})`;
  });
  void opened.then(() => host.ready());
};
