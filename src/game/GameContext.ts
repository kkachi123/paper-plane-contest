import type { UiMoment } from '../config/feedback.js';
import type { LayoutDef } from '../config/layout.js';
import type { TextDef } from '../config/text.js';
import type { GameConfig } from '../config/types.js';
import type { IAudio } from '../core/audio/IAudio.js';
import type { IMusic } from '../core/audio/IMusic.js';
import type { CuePlayer } from '../core/feedback/CuePlayer.js';
import type { IHaptics } from '../core/haptics/Haptics.js';
import type { IInput } from '../core/input/IInput.js';
import type { ITextInput } from '../core/input/ITextInput.js';
import type { Renderer } from '../core/Renderer.js';
import type { SceneManager } from '../core/SceneManager.js';
import type { SettingsStore } from '../core/settings/SettingsStore.js';
import type { WindowStack } from '../core/ui/WindowStack.js';
import type { AbilityRegistry } from './abilities/IAbility.js';
import type { Closet } from './closet/Closet.js';
import type { Membership } from './account/Membership.js';
import type { Hangar } from './closet/Hangar.js';
import type { UpgradeService } from './economy/UpgradeService.js';
import type { Wallet } from './economy/Wallet.js';
import type { Dex } from './dex/Dex.js';
import type { LanguageChoice } from './language/LanguageChoice.js';
import type { TipBook } from './guide/TipBook.js';
import type { ItemRegistry } from './items/IItemEffect.js';
import type { MovePatternRegistry } from './movement/MovePatternRegistry.js';
import type { RankClub } from './rank/RankClub.js';
import type { BestRecord } from './records/BestRecord.js';
import type { Career } from './records/Career.js';
import type { RunCheckpoint } from './records/RunCheckpoint.js';
import type { RunSettlement } from './records/RunSettlement.js';
import type { ShotFlightRegistry } from './weapons/ShotFlightRegistry.js';
import type { ShotPatternRegistry } from './weapons/ShotPatternRegistry.js';
import type { SkillRegistry } from './skills/SkillRegistry.js';
import type { IStageView } from './stage/StageFrame.js';

/** 씬들이 공유하는 서비스 묶음. app.ts에서 만들어 주입한다. */
export interface GameContext {
  /** 글자, 카드, 버튼을 그리는 앞쪽 화면 */
  renderer: Renderer;
  /** 풍경, 비행기, 적, 캐릭터를 그리는 뒤쪽 무대 */
  stage: IStageView;
  input: IInput;
  /** 키보드로 글자를 쓰는 칸 */
  typing: ITextInput;
  audio: IAudio;
  music: IMusic;
  haptics: IHaptics;
  /** 화면을 만질 때의 소리와 진동 */
  cues: CuePlayer<UiMoment>;
  settings: SettingsStore;
  /** 지금 언어와 바꾸는 일 */
  language: LanguageChoice;
  /** 씬 위에 뜨는 창(일시정지, 환경설정, 내 기록) */
  windows: WindowStack;
  wallet: Wallet;
  upgrades: UpgradeService;
  /** 가진 비행기와 코디, 지금 고른 것 */
  closet: Closet;
  /** 비행기 능력의 단계 */
  hangar: Hangar;
  abilities: AbilityRegistry;
  /** 비행 중에 내려오는 아이템의 동작 */
  items: ItemRegistry;
  /** 만난 몬스터와 얻은 스킬, 아이템의 도감 */
  dex: Dex;
  best: BestRecord;
  career: Career;
  /** 랭킹. 서버를 쓸 수 없는 곳(웹 페이지)이면 null이고 버튼도 나오지 않는다 */
  rank: RankClub | null;
  /** 누구로 하고 있는지. 서버를 쓸 수 없는 곳이면 null */
  members: Membership | null;
  /** 끝난 판의 골드와 기록을 남긴다 */
  settlement: RunSettlement;
  /** 끝나지 않은 판을 적어 둔다 */
  checkpoint: RunCheckpoint;
  /** 처음 한 번만 나오는 안내 */
  tips: TipBook;
  scenes: SceneManager;
  config: GameConfig;
  text: TextDef;
  /** 지금 화면 높이에 맞는 배치 */
  layout: () => LayoutDef;
  moves: MovePatternRegistry;
  skills: SkillRegistry;
  shotPatterns: ShotPatternRegistry;
  shotFlights: ShotFlightRegistry;
}
