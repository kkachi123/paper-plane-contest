import { cloud as cloudDef } from './config/cloud.js';
import { createConfig } from './config/index.js';
import { uiFeedback } from './config/feedback.js';
import { contents } from './config/contents.js';
import { languages, otherLanguage, type LanguageDef } from './config/languages.js';
import { createLayout, type LayoutDef } from './config/layout.js';
import { look } from './config/look.js';
import { text as baseText, type TextDef } from './config/text.js';
import { transition } from './config/transition.js';
import { biomes } from './config/scenery.js';
import { createSettings } from './config/settings.js';
import { rank as rankDef } from './config/rank.js';
import { saveReset } from './config/saveReset.js';
import { testSave } from './config/testSave.js';
import type { GameConfig } from './config/types.js';
import { AudioDevice } from './core/audio/AudioDevice.js';
import { LoopMusic } from './core/audio/LoopMusic.js';
import { SynthAudio } from './core/audio/SynthAudio.js';
import { TrackRenderer } from './core/audio/TrackRenderer.js';
import { CuePlayer } from './core/feedback/CuePlayer.js';
import { Game } from './core/Game.js';
import { BrowserHost, type IHost } from './core/host/IHost.js';
import { BrowserHaptics } from './core/haptics/Haptics.js';
import { DomTextInput } from './core/input/DomTextInput.js';
import { PointerInput } from './core/input/PointerInput.js';
import { Renderer } from './core/Renderer.js';
import { SceneManager } from './core/SceneManager.js';
import { SettingsStore } from './core/settings/SettingsStore.js';
import { BrowserStorage } from './core/storage/BrowserStorage.js';
import type { IStorage } from './core/storage/IStorage.js';
import { MemoryStorage } from './core/storage/MemoryStorage.js';
import { Phrasebook } from './core/text/Phrasebook.js';
import { Wording } from './core/text/Wording.js';
import { WindowStack } from './core/ui/WindowStack.js';
import type { IGoogleLogin } from './game/account/IGoogleLogin.js';
import { Membership } from './game/account/Membership.js';
import { AbilityRegistry } from './game/abilities/IAbility.js';
import { registerAbilities } from './game/abilities/registerAbilities.js';
import { BackKey } from './game/BackKey.js';
import type { ICloud } from './game/cloud/ICloud.js';
import { SaveBox } from './game/cloud/SaveBox.js';
import { SaveKeeper } from './game/cloud/SaveKeeper.js';
import type { GameContext } from './game/GameContext.js';
import type { RunEarnings } from './game/records/RunSettlement.js';
import { dexKey, dexPages } from './game/dex/dexPages.js';
import { TipBook } from './game/guide/TipBook.js';
import { ItemRegistry } from './game/items/IItemEffect.js';
import { registerItems } from './game/items/registerItems.js';
import { MovePatternRegistry, registerMovePatterns } from './game/movement/MovePatternRegistry.js';
import { LanguageChoice } from './game/language/LanguageChoice.js';
import { openProgress, summarize } from './game/openProgress.js';
import { RankClub } from './game/rank/RankClub.js';
import { bringSave, fillSave, resetSaves } from './game/records/openSave.js';
import { importPlayLog } from './game/records/importPlayLog.js';
import { RunCheckpoint } from './game/records/RunCheckpoint.js';
import { RunSettlement } from './game/records/RunSettlement.js';
import { ClosetScene } from './game/scenes/ClosetScene.js';
import { DexScene } from './game/scenes/DexScene.js';
import { LoginScene } from './game/scenes/LoginScene.js';
import { PlayScene } from './game/scenes/PlayScene.js';
import { ResultScene } from './game/scenes/ResultScene.js';
import { SceneKeys } from './game/scenes/SceneKeys.js';
import { TitleScene } from './game/scenes/TitleScene.js';
import { UpgradeScene } from './game/scenes/UpgradeScene.js';
import { registerSkills, SkillRegistry } from './game/skills/SkillRegistry.js';
import { registerShotFlights, ShotFlightRegistry } from './game/weapons/ShotFlightRegistry.js';
import { registerShotPatterns, ShotPatternRegistry } from './game/weapons/ShotPatternRegistry.js';
import { PaperCurtain } from './game/view/PaperCurtain.js';
import { LinkWindow } from './game/windows/LinkWindow.js';
import { RemoveWindow } from './game/windows/RemoveWindow.js';
import { StageView } from './game/stage/StageView.js';

const FONT_WAIT_MS = 1500;
/** 이 게임의 저장이 쓰는 앞말 */
const SAVE = 'note-pilot:';

/** 개발용 도구가 끼어드는 자리. 출시용 빌드에는 도구가 들어가지 않는다. */
export interface DevTools {
  attach(host: HTMLElement, game: Game): void;
}

/** 게임을 어디에 어떻게 담을지. 적지 않은 것은 웹의 기본을 쓴다. */
export interface AppOptions {
  host?: IHost;
  /** false면 테스트용 저장이 켜져 있어도 진짜 저장으로 연다 */
  trial?: boolean;
  /** 서버를 잇는 일. 없거나 null을 주면 랭킹과 계정 없이 연다 */
  cloud?: (storage: IStorage) => ICloud | null;
  /** 구글 로그인 창. 없으면 게스트로만 한다 */
  google?: IGoogleLogin | null;
  tools?: (config: GameConfig, storage: IStorage) => DevTools;
}

const element = <T extends HTMLElement>(id: string, type: new () => T): T => {
  const el = document.getElementById(id);
  if (!(el instanceof type)) throw new Error(`Missing #${id}`);
  return el;
};

/** 조립만 하는 곳(의존성 주입). 규칙이나 수치는 여기 두지 않는다. */
const boot = async ({ host, trial, cloud: createCloud, google = null, tools: createTools, language }: AppOptions & { host: IHost; language: LanguageChoice }): Promise<void> => {
  const config = createConfig();
  const wording = new Wording<TextDef>(baseText, contents(config));
  const { text } = wording;
  const speak = (): void => {
    const { text: words, phrases } = language.current;
    wording.speak(words, phrases && new Phrasebook(phrases));
    namePageIn(language.current);
  };
  speak();
  const mainSave = new BrowserStorage(SAVE);
  const trialSave = new BrowserStorage(testSave.prefix);
  resetSaves(mainSave, [trialSave], saveReset);
  const box = new SaveBox(mainSave, cloudDef.save);
  const storage = trial ? trialSave : box;
  if (trial) bringSave(mainSave, trialSave, testSave);
  const tools = createTools?.(config, storage);
  const cloud = createCloud?.(storage) ?? null;
  const keeper = cloud && new SaveKeeper(cloud.saves, cloud.account, box, cloudDef.save, () => scenes.currentKey === SceneKeys.play);
  // 다른 기기에서 이어 했으면 그 저장으로 시작한다. 글꼴을 기다리는 동안 함께 묻는다
  const opening = keeper?.open();
  const canvas = element('ui', HTMLCanvasElement);
  const { width, minHeight, maxHeight, maxDt } = config.world;

  try {
    await Promise.race([document.fonts.load(`20px ${config.theme.font}`, `${text.titleTop}${text.titleBottom}`), new Promise((r) => setTimeout(r, FONT_WAIT_MS))]);
  } catch {
    /* 글꼴을 못 불러와도 기본 글꼴로 진행 */
  }
  await opening;

  const progress = openProgress(config, text, storage);
  const { wallet, best, career, marks, dex, upgrades, closet, hangar } = progress;
  const bossOrder = biomes.map((b) => config.encounters[b.id].boss);
  importPlayLog(storage, career);
  const rank = cloud ? new RankClub(cloud.board, storage, best, () => hangar.model(closet.lookPlane), rankDef, () => language.current.id) : null;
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
  const settings = new SettingsStore(createSettings(config, { haptics: haptics.supported }, text.settings.labels), storage);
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

  const members = cloud && keeper && rank ? new Membership({ cloud, keeper, box, club: rank, google, look: (data) => summarize(data === undefined ? progress : openProgress(config, text, new MemoryStorage(JSON.parse(data) as Record<string, unknown>))), restart: () => host.restart() }) : null;

  const ctx: GameContext = {
    renderer,
    stage,
    input,
    typing: new DomTextInput(element('frame', HTMLElement), element('stage', HTMLElement), width, config.theme.font),
    audio,
    music,
    haptics,
    cues: new CuePlayer(uiFeedback, audio, haptics),
    settings,
    language,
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
    members,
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

  /** 화면들은 만들어질 때 문구를 받아 가므로, 언어를 바꾸면 새로 만든다 */
  const openScenes = (news: RunEarnings | null): void => {
    scenes.clear();
    scenes.register(SceneKeys.title, new TitleScene(ctx, bossOrder, news)).register(SceneKeys.play, new PlayScene(ctx)).register(SceneKeys.result, new ResultScene(ctx)).register(SceneKeys.upgrade, new UpgradeScene(ctx)).register(SceneKeys.closet, new ClosetScene(ctx)).register(SceneKeys.dex, new DexScene(ctx));
    if (members && rank) scenes.register(SceneKeys.login, new LoginScene(ctx, members, rank));
  };
  openScenes(recovered);
  // 종이가 화면을 다 덮은 사이에 문구를 바꾼다. 저장, 계정, 음악은 그대로 이어진다
  language.onChoose((apply) => {
    const between = (): void => {
      apply();
      speak();
      dex.reprint(dexPages(config, biomes, text));
      windows.clear();
      openScenes(null);
    };
    scenes.change(scenes.currentKey, undefined, { between });
  });
  scenes.change(members && !members.started ? SceneKeys.login : SceneKeys.title);
  const returned = google?.returned();
  if (members && returned) windows.open(returned.errand === 'connect' ? new LinkWindow(ctx, members, returned.key) : new RemoveWindow(ctx, members, returned.key));
  tools?.attach(element('stage', HTMLElement), game);
  host.onBack(new BackKey(scenes, windows, ctx.cues, SceneKeys.title, [SceneKeys.login]).press);
  game.start();
  if (keeper && rank) keepInStep(keeper, rank, members?.isGoogle === true && !rank.name);
};

/** 저장과 기록을 서버와 맞춰 둔다: 지금, 인터넷이 다시 연결될 때, 화면을 떠날 때. recall이면 이 계정의 별명부터 받는다. */
const keepInStep = (keeper: SaveKeeper, rank: RankClub, recall: boolean): void => {
  const step = (): void => {
    void keeper.flush();
    void rank.report();
  };
  if (recall) void rank.recall().catch(() => undefined);
  step();
  window.addEventListener('online', step);
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) void keeper.flush();
  });
};

/** 페이지의 이름과 언어를 적는다. */
const namePageIn = ({ id, text }: LanguageDef): void => {
  document.documentElement.lang = id;
  document.title = `${text.titleTop} ${text.titleBottom}`;
  document.getElementById('ui')?.setAttribute('aria-label', document.title);
};

/** 게임을 연다. 실패하면 화면에 이유를 보여 준다. */
export const startApp = ({ host = new BrowserHost(), trial = testSave.on, ...rest }: AppOptions = {}): void => {
  const language = new LanguageChoice(languages, new BrowserStorage(SAVE), navigator.language, otherLanguage);
  const opened = boot({ host, trial, language, ...rest }).catch((err: unknown) => {
    const box = document.getElementById('error');
    if (!box) return;
    box.hidden = false;
    box.textContent = language.current.text.openFailed.replace('{why}', err instanceof Error ? err.message : String(err));
  });
  void opened.then(() => host.ready());
};
