# 천하제일 비행기 대회 구조도

v0.28 기준. 유니티로 만든다고 가정한 클래스 구조입니다. 그리기, 게임 루프, 충돌 감지, 씬 전환처럼 엔진이 해 주는 부분은 뺐습니다. 지금의 웹 코드와는 [대응표](#웹-코드와-유니티-대응표)로 이어집니다. 몬스터와 보스의 상태 전이도는 [행동 패턴 구조도](behavior.md)에 있습니다.

초록은 v0.28에서 새로 생긴 클래스, 주황은 바뀐 클래스입니다.

## 이번 버전에서 바뀐 구조

| 바뀐 점 | 클래스 | 왜 |
| --- | --- | --- |
| 커지는 값의 셈을 한곳에 | Growth | "표를 따르다가, 끝나면 차례마다 곱하고, 최고치에서 멈춘다"를 한 번만 적음. 보스와 일반 몬스터의 체력이 같은 셈을 씀 |
| 보스의 체력과 보상을 나눔 | BossRuleConfig, BossReward | 체력은 끝없이 늘고 보상은 여섯 가지를 되풀이함. 한 표에 묶여 있어서 바퀴가 바뀔 때 체력까지 처음으로 돌아가던 것을 나눠서 고침 |
| 몬스터 체력의 최고치 | SpawnConfig | 멈추는 값은 데이터 한 칸. 바꿀 때 코드를 고치지 않음 |

## 구조 점검

| 항목 | 결과 | 근거 |
|---|---|---|
| 하드코딩 없음 | 일부 예외 | 수치, 문구, 배치, 소리는 모두 `src/config`. 예외는 그림의 도형 치수와 자세 각도로, 유니티에서는 스프라이트와 애니메이션이 될 부분 |
| 기존 클래스 수정 없이 추가(OCP) | 통과 | 스킬, 분류, 빌드 스킬, 천하제일 기술, 아이템, 비행기, 강화, 소리, 배경음, 환경설정 항목은 데이터만 추가. 처음 보는 동작이면 클래스 하나와 등록 한 줄을 더함 |
| 잘못 적은 데이터를 일찍 알기 | 통과 | 빌드할 때마다 `scripts/check.mjs`가 스킬, 분류, 천하제일 기술, 아이템, 비행기를 하나씩 써 보고, 도감의 등록 규칙과 소개를 확인하고, 이름이 틀리거나 값이 빠지면 빌드를 멈춤. 번역은 `scripts/words.mjs`가 확인 |
| 클래스마다 책임 하나(SRP) | 통과 | 규칙, 창, 저장, 그리기, 손맛을 분리 |
| 구체 기술에 매이지 않음(DIP) | 통과 | 소리, 배경음, 진동, 저장, 입력, 계정과 서버, 구글 로그인은 모두 계약(인터페이스)으로 사용 |
| 중복 없음(DRY) | 통과 | 버튼을 누르고 소리 내는 처리는 ButtonGroup 하나. 창의 틀은 GameWindow 하나 |

## ① 판 진행과 전투

```mermaid
classDiagram
direction TB
class RunController {
  <<MonoBehaviour>>
  -phase : Launch, Fly, Crash
  +StartRun()
  +Pause()
  +Leave(scene)
  -OnLevelUp()
  -OnPlayerDied()
}
class RunEvents {
  <<ScriptableObject>>
  +EnemyKilled : event
  +ProjectileHit : event
  +PlayerHit : event
  +PlayerDied : event
  +LevelUp : event
  +PlaneEvolved : event
  +BiomeEntered : event
  +Dashed : event
  +BossWarned : event
  +BossArrived : event
  +BossDefeated : event
  +ShotFired : event
  +ItemTaken : event
  +Guarded : event
  +GoldGained : event
}
class EnemySpawner {
  <<MonoBehaviour>>
  -timer : float
  -eliteTimer : float
  -opened : int
  -PickRole(phase) EnemyRole
  -HasRoom(phase) bool
  -PickSpot(others) float
  +CurrentPhase(elapsed) SpawnPhase
  +GetDifficulty(phase) Difficulty
  +SpawnSquad(spots, pattern, speedMul) Enemy[]
  +Interval : float
  +Rush(speedMul)
}
class FlightLog {
  <<MonoBehaviour>>
  +Meters : int
  +Kills : int
  +Time : float
  +Advance(dt, power)
}
class EvolutionSystem {
  <<MonoBehaviour>>
  +Parts : int
}
class JourneySystem {
  <<MonoBehaviour>>
  +Encounter : EncounterConfig
  +Gate(section) float
}
class BossSystem {
  <<MonoBehaviour>>
  +Pace : float
  +Room(distance) float
  +Active : bool
  +Current : List~Enemy~
  +Defeated : EnemyConfig[]
  -phase : Cruise, Warn, Fight
}
class HeatRules {
  <<C# 클래스>>
  +Step(section) int
  +At(section, again) HeatStep
}
class PlayerStats {
  <<C# 클래스>>
  +damageMul : float
}
class LevelSystem {
  <<MonoBehaviour>>
  +Level : int
  +Xp : int
  +Need : int
  +TakePending() bool
}
class DragInput {
  <<MonoBehaviour>>
  +Delta : Vector2
}
class PlayerController {
  <<MonoBehaviour>>
  +MaxHp : int
  -OnTriggerEnter2D(other)
}
class PlayerMover {
  <<MonoBehaviour>>
  +Move(delta)
}
class Health {
  <<MonoBehaviour>>
  +Hp : int
  +TakeDamage(amount) bool
  +Heal(amount, max)
  +Guard : Action
  +AddRescue(rise)
  +Died : event
}
class IDamageable {
  <<interface>>
  +TakeDamage(amount) bool
}
class AutoWeapon {
  <<MonoBehaviour>>
  -cooldown : float
  +AddModifier(m)
}
class Bullet {
  <<MonoBehaviour>>
  +Tag : BulletTag
  +Spent : float
  +Launch(spec)
  +Bounce(velocity, keep)
  -OnTriggerEnter2D(other)
}
class BulletPool {
  <<MonoBehaviour>>
  -spare : ObjectPool
  +Fire(spec)
  +Release(bullet)
}
BulletPool o-- Bullet : 사라지면 거두어 다시 씀
class Enemy {
  <<MonoBehaviour>>
  +Tier : EnemyTier
  +HpRatio : float
  +IsEntering : bool
  +Tempo : float
  +Warning : ChargeWarning
  +Chill(sec, slow, weak)
  +Init(config, difficulty)
  -OnTriggerEnter2D(other)
}
class EnemyArsenal {
  <<MonoBehaviour>>
  -index : int
  +Target : Transform
}
class ShotFlight {
  <<abstract ScriptableObject>>
  +Steer(bullet, dt, target)*
}
class EnemyGun {
  <<C# 클래스>>
  -cooldown : float
  -burstLeft : int
  +Gathering : float
  +Tick(dt, from, target)
}
class IMovePattern {
  <<interface>>
  +Tick(enemy, dt, target)
}
class HudView {
  <<MonoBehaviour>>
}
class SkillInventory {
  <<C# 클래스>>
  +Summary() SkillSummary[]
}
class ResultView {
  <<MonoBehaviour>>
  +Show(result)
  -DrawDistance(result)
  -DrawCells(result)
  -DrawSkills(result)
}
RunController --> EnemySpawner
RunController --> FlightLog
RunController --> EvolutionSystem
RunController --> JourneySystem
RunController --> LevelSystem
RunController --> ResultView
RunController ..> RunEvents : 구독
DragInput --> PlayerMover : 이동량
PlayerController *-- PlayerMover
PlayerController *-- Health
PlayerController *-- AutoWeapon
PlayerController ..> RunEvents : PlayerHit, Died 발행
Enemy *-- Health
Enemy --> IMovePattern
Enemy o-- EnemyArsenal : 쏘는 적만
EnemyArsenal o-- EnemyGun : 번갈아 사용
RunController --> BossSystem
BossSystem ..> JourneySystem : 맵 끝 거리, 보스 읽기
BossSystem ..> Enemy : 보스 등장(3단계부터 둘)
BossSystem --> HeatRules : 보스 수, 새 공격
EnemySpawner --> HeatRules : 탄 빠르기, 발사와 돌진 빈도
BossSystem ..> RunEvents : BossWarned, BossDefeated 발행
BossSystem ..> FlightLog : 나아가는 속도 비율
EnemySpawner ..> BossSystem : 보스전이면 쉼
EnemySpawner ..> JourneySystem : 출연표 읽기
HudView ..> BossSystem : 보스 체력
EnemyGun ..> BulletPool : 적 탄 발사
EnemyGun --> ShotFlight : 쏜 탄이 나는 법
Enemy ..> IDamageable : 기체에 닿으면
Enemy ..> RunEvents : EnemyKilled 발행
IDamageable <|.. Health
Bullet ..> IDamageable : 맞히면
Bullet ..> RunEvents : ProjectileHit 발행
AutoWeapon ..> BulletPool : 꺼내 발사
EnemySpawner ..> Enemy : 풀에서 꺼내 Init
FlightLog ..> RunEvents : EnemyKilled 구독
EvolutionSystem ..> RunEvents : LevelUp 구독, PlaneEvolved 발행
EvolutionSystem ..> PlayerStats : 피해 배율 올림
AutoWeapon ..> PlayerStats : 배율 읽기
JourneySystem ..> FlightLog : 거리 읽기
JourneySystem ..> RunEvents : BiomeEntered 발행
LevelSystem ..> RunEvents : EnemyKilled 구독, LevelUp 발행
HudView ..> FlightLog
HudView ..> LevelSystem
HudView ..> SkillInventory : 가진 스킬
HudView ..> Health
class ChargeWarning {
  <<C# 구조체>>
  +to : Vector2
  +time, sec : float
}
Enemy o-- ChargeWarning : 돌진 직전에만
IMovePattern ..> ChargeWarning : 켜고 끔
AutoWeapon ..> RunEvents : ShotFired 발행
class CruiseSystem {
  <<MonoBehaviour>>
  -dashLeft : float
  +Power : float
  +Wind : float
  +Dash()
  +Surge(sec, boost)
  +Settle()
  +Add(source)
}
class IPaceSource {
  <<interface>>
  +Reach(pace) float
  +Wind : float
}
class MomentumSystem {
  <<MonoBehaviour>>
  +Value : float
  +Stage : int
  +XpMul : float
  -Gain(amount)
  -Lose()
}
class SquadSystem {
  <<MonoBehaviour>>
  -owed : float
  +Send(count, speedMul, formation)
  -OnEnemyKilled(enemy)
}
CruiseSystem o-- IPaceSource
IPaceSource <|.. MomentumSystem
MomentumSystem ..> RunEvents : EnemyKilled, PlayerHit 구독
MomentumSystem ..> RunEvents : MomentumRaised, MomentumBroken 발행
HudView ..> CruiseSystem : 초속
HudView ..> MomentumSystem : 초속의 색
LevelSystem ..> MomentumSystem : 경험치 배율
SquadSystem ..> MomentumSystem : 기세만큼 적을 모음
SquadSystem --> EnemySpawner : 떼 세우기
SquadSystem ..> RunEvents : SquadSwept 발행
RunController --> CruiseSystem : 카드를 고르면 질주
CruiseSystem ..> RunEvents : LevelUp, PlaneEvolved 구독, Dashed 발행
FlightLog ..> CruiseSystem : 속도 배율
```

## ② 화면과 환경설정

```mermaid
classDiagram
direction TB
class RunController {
  <<MonoBehaviour>>
  +Pause()
  +Leave(scene)
}
class WindowStack {
  <<MonoBehaviour>>
  +IsOpen : bool
  +Open(window)
  +Close()
  +Clear()
}
class GameWindow {
  <<abstract MonoBehaviour>>
  +OnOpen()
  #Content()*
}
class PauseWindow {
  <<MonoBehaviour>>
  -armed : Action
}
class CountdownWindow {
  <<MonoBehaviour>>
  -time : float
  +Done : event
}
class SettingsWindow {
  <<MonoBehaviour>>
}
class CareerWindow {
  <<MonoBehaviour>>
}
class BackKey {
  <<C# 클래스>>
  +Press() bool
}
class IBackTarget {
  <<interface>>
  +OnBack() bool
}
class IHost {
  <<interface>>
  +BackPressed : event
  +Ready()
  +Quit()
}
class AndroidHost {
  <<MonoBehaviour>>
}
AndroidHost ..|> IHost
IHost ..> BackKey : 뒤로 가기, false면 끔
BackKey --> WindowStack : ① 맨 위 창
BackKey --> IBackTarget : ② 지금 화면
BackKey --> SceneLoader : ③ 처음 화면으로
IBackTarget <|.. RunController : 멈춤
IBackTarget <|.. TitleView : 두 번 눌러야 끔
class TitleView {
  <<MonoBehaviour>>
}
class SettingsStore {
  <<C# 클래스>>
  +Step(setting) int
  +Shift(setting, by)
  +Changed : event
}
class SettingConfig {
  <<ScriptableObject>>
  +label : string
  +steps : float[]
  +initial : int
  +target : SettingTarget
}
class CuePlayer {
  <<C# 클래스>>
  +Play(moment)
}
class UiFeedbackConfig {
  <<ScriptableObject>>
  +cues : Cue[]
}
class MusicPlayer {
  <<MonoBehaviour>>
  +Duck(on)
}
class ISaveStore {
  <<interface>>
}
TitleView --> WindowStack : 환경설정, 내 기록
RunController --> WindowStack : 일시정지, 앱을 나갈 때
RunController --> MusicPlayer : 멈춘 동안 작게
WindowStack o-- GameWindow : 맨 위 창만 동작
WindowStack o-- CountdownWindow
GameWindow <|-- PauseWindow
GameWindow <|-- SettingsWindow
GameWindow <|-- CareerWindow
PauseWindow ..> RunController : 계속, 다시, 그만
PauseWindow --> SettingsWindow
SettingsWindow --> SettingsStore
SettingsStore --> SettingConfig
SettingsStore --> ISaveStore
SettingsStore ..> MusicPlayer : 음량 바로 반영
GameWindow --> CuePlayer : 누르는 소리
CountdownWindow --> CuePlayer : 셋 세는 소리
CuePlayer --> UiFeedbackConfig
class SceneLoader {
  <<MonoBehaviour>>
  +Change(scene, cover, between)
}
class ICurtain {
  <<interface>>
  +Show(progress)
}
class PaperCurtain {
  <<MonoBehaviour>>
}
RunController --> SceneLoader : 결과, 다시 던지기
TitleView --> SceneLoader
SceneLoader --> ICurtain : 덮은 뒤에 바꿈
ICurtain <|.. PaperCurtain
class RankWindow {
  <<MonoBehaviour>>
}
class RankNameWindow {
  <<MonoBehaviour>>
}
GameWindow <|-- RankWindow
GameWindow <|-- RankNameWindow
class LoginView {
  <<MonoBehaviour>>
}
class LinkWindow {
  <<MonoBehaviour>>
}
class PickWindow {
  <<MonoBehaviour>>
}
class RemoveWindow {
  <<MonoBehaviour>>
}
IBackTarget <|.. LoginView
LoginView --> SceneLoader : 처음 한 번만
LoginView ..> LinkWindow : 구글로 계속하기
LoginView ..> RankNameWindow : 별명 정하기
class ReportWindow {
  <<MonoBehaviour>>
}
SettingsWindow ..> RankNameWindow : 별명 바꾸기
RankWindow ..> ReportWindow : 다른 사람의 줄
SettingsWindow ..> LinkWindow : 구글 연결
SettingsWindow ..> RemoveWindow : 계정 삭제
LinkWindow ..> PickWindow : 양쪽에 저장이 있을 때
TitleView ..> RankNameWindow : 참가하기 전
TitleView ..> RankWindow : 참가한 뒤
class LanguageSwitch {
  <<MonoBehaviour>>
  -rows : LanguageConfig
}
SettingsWindow --> LanguageSwitch : 첫 화면에서 열었을 때만
LoginView --> LanguageSwitch
```

## ③ 캐릭터와 연출

연출은 이벤트를 듣기만 하고 규칙을 바꾸지 않습니다.

```mermaid
classDiagram
direction TB
class RunEvents {
  <<ScriptableObject>>
}
class RunController {
  <<MonoBehaviour>>
}
class CheerDirector {
  <<MonoBehaviour>>
  -priority : int
  -showLeft : float
  -next : Cheer
  +Say(cheerEvent)
  -PickLine(lines) string
}
class CharacterActor {
  <<MonoBehaviour>>
  +Play(pose)
  +Hold(planePrefab)
}
class SpeechBubbleView {
  <<MonoBehaviour>>
  +Show(line, tone)
}
class LaunchDirector {
  <<MonoBehaviour>>
  +Play()
  +Released : event
  +Finished : event
}
class CrowdDirector {
  <<MonoBehaviour>>
  -kids : CharacterActor[]
  +Gather()
  +ThrowAll()
  +Greet()
}
class CrowdConfig {
  <<ScriptableObject>>
  +rows, perRow : int
  +outfits : Outfit[]
  +throwSpreadSec : float
}
class PlaneView {
  <<MonoBehaviour>>
  -bank, climb : float
  +Lean(moved, dt)
  +Kick()
  +Wear(stage)
  +Launch()
  +Crash()
}
class LandscapeStreamer {
  <<MonoBehaviour>>
  -chunks : ObjectPool
  +Scroll(distance)
  -PlaceLandmarks(biome)
}
class FxDirector {
  <<MonoBehaviour>>
  -OnEnemyKilled(enemy)
  -OnPlayerHit()
  -OnDashed()
  -AttachPart(part)
}
class FxPlayer {
  <<MonoBehaviour>>
  -pool : ObjectPool
  +Add(fx)
  +HitScreen(kind, power)
  +Count(kind, size) int
  +Later(sec, action)
}
class ScreenFxView {
  <<MonoBehaviour>>
  +edge, white : float
}
class WeatherView {
  <<MonoBehaviour>>
  +Show(weather, power)
}
class GuideView {
  <<MonoBehaviour>>
  -left : float
  +StartGuide()
  +Moved(delta)
}
class BannerView {
  <<MonoBehaviour>>
  +Show(sub, main)
}
class LevelUpView {
  <<MonoBehaviour>>
  +Show(offers)
  +Picked : event
}
class ResultView {
  <<MonoBehaviour>>
  +Show(result)
}
class FlightLog {
  <<MonoBehaviour>>
}
class CheerConfig {
  <<ScriptableObject>>
}
RunController --> LaunchDirector : 시작할 때
RunController --> PlaneView : 기울기, 추락
LaunchDirector --> CharacterActor : 던지는 동작
LaunchDirector --> CrowdDirector : 다 같이 던지기
CrowdDirector --> CharacterActor : 아이들
CrowdDirector --> CrowdConfig
CrowdDirector ..> RunEvents : 한 바퀴 돌아오면 환호
LaunchDirector --> PlaneView : 손에서 떠남
CheerDirector ..> RunEvents : 처치, 피격, 보스, 진화, 풍경 구독
CheerDirector --> CharacterActor : 응원, 호들갑
CheerDirector --> SpeechBubbleView
CheerDirector --> CheerConfig
LevelUpView --> CharacterActor : 고민, 알겠다
ResultView --> CharacterActor : V
PlaneView ..> RunEvents : PlaneEvolved 구독
BannerView ..> RunEvents : 풍경 구독
FxDirector ..> RunEvents : 처치, 피격, 질주, 진화, 보스 구독
FxDirector --> FxPlayer : 조각을 뿌림
FxDirector --> ScreenFxView : 붉은 가장자리, 번쩍임
LandscapeStreamer --> WeatherView : 지금 맵의 날씨
RunController --> GuideView : 던질 때마다
LandscapeStreamer ..> FlightLog : 거리 읽기
class FeedbackPlayer {
  <<MonoBehaviour>>
  -slowLeft : float
  +Play(moment)
}
class CuePlayer {
  <<C# 클래스>>
  +Play(moment)
}
class FeedbackConfig {
  <<ScriptableObject>>
  +cues : FeedbackCue[]
}
class IAudio {
  <<interface>>
  +Play(id)
}
class IHaptics {
  <<interface>>
  +Buzz(pattern)
}
FeedbackPlayer ..> RunEvents : 처치, 피격, 보스 구독
FeedbackPlayer --> FeedbackConfig
FeedbackPlayer --> CuePlayer : 소리와 진동
CuePlayer --> IAudio
CuePlayer --> IHaptics
class MusicPlayer {
  <<MonoBehaviour>>
  -current : AudioSource
  +Play(clip, delay)
  +Duck(on)
}
class MusicConfig {
  <<ScriptableObject>>
  +home, boss : AudioClip
  +fadeOutSec : float
}
class JourneySystem {
  <<MonoBehaviour>>
  +Biome : BiomeConfig
  +NextBiome : BiomeConfig
}
MusicPlayer ..> RunEvents : 보스 예고와 처치, 추락 구독
MusicPlayer --> JourneySystem : 풍경의 곡 읽기
MusicPlayer --> MusicConfig
class ReactionDirector {
  <<C# 클래스>>
  -pokes : float[]
  +Poke(actor, set) Reaction
}
class ReactionConfig {
  <<ScriptableObject>>
  +pose : AnimationClip
  +cue : UiMoment
  +lines : string[]
  +throws : bool
}
class TitleView {
  <<MonoBehaviour>>
}
TitleView --> CrowdDirector : 누구를 눌렀는지
TitleView --> ReactionDirector
ResultView --> ReactionDirector
ReactionDirector --> ReactionConfig
ReactionDirector ..> CharacterActor : 반응 동작
ReactionDirector ..> SpeechBubbleView : 한마디
ReactionDirector ..> CuePlayer : 소리와 진동
class ResultTalk {
  <<C# 클래스>>
  -moods : MoodRule[]
  +Begin(settledRun)
  +Placed(place)
  +Line(time) string
}
class MoodRule {
  <<readonly struct>>
  +mood : ResultMood
  +when : Func~SettledRun, bool~
}
class ResultTalkConfig {
  <<ScriptableObject>>
  +from, sec : float
  +topPlace : int
  +lines : MoodLines[]
}
ResultView --> ResultTalk : 저절로 하는 한마디
ResultTalk *-- MoodRule : 처음 맞는 기분 하나
ResultTalk --> ResultTalkConfig
LevelUpView ..> CuePlayer : 카드를 누른 순간
class EnemyView {
  <<MonoBehaviour>>
  -DrawGathering(amount)
}
class ChargeLaneView {
  <<MonoBehaviour>>
  +Show(warning)
}
class FlairPlayer {
  <<MonoBehaviour>>
  -flair : FlairConfig
  -OnDeparted()
  -OnExploded(at)
}
FlairPlayer --> FxPlayer : 흩날리는 조각
PlaneView ..> FlairPlayer : 같은 겉모습 값
class BulletView {
  <<MonoBehaviour>>
  -trail : TrailRenderer
  +Wear(shotConfig)
  -Fade(travelled, angle)
}
class ShotFigure {
  <<MonoBehaviour>>
  +Show(shotConfig)*
}
class MineLookConfig {
  <<ScriptableObject>>
  +farFrom, farTo, farMin : float
  +sideFrom, sideTo, sideBy : float
}
BulletView --> ShotFigure : 스킬마다 다른 프리팹
BulletView --> MineLookConfig : 멀리 가면 옅게
class ShotConfig {
  <<ScriptableObject>>
  +color, light : Color
  +size, tail, spin : float
  +fades : bool
  +head : Sprite
}
EnemyView --> ChargeLaneView : 돌진 예고
BulletView --> ShotConfig
FxDirector --> ShotConfig : 명중 불꽃의 색
PlaneView ..> RunEvents : ShotFired 구독, 반동
class HeroSwarmView {
  <<MonoBehaviour>>
  +Show(actor, power)
}
LevelUpView --> HeroSwarmView
ResultView --> HeroSwarmView : 최고 기록일 때
class ItemView {
  <<MonoBehaviour>>
  +ShowBalloon(item)
  +ShowRing(item, left)
}
ItemView ..> RunEvents : ItemTaken 구독
```

## ④ 스킬

스킬 종류마다 SkillConfig 에셋이 실제 동작(ISkill)을 만듭니다. 에셋을 목록에 넣으면 카드에 나옵니다. 분류(SkillGroupConfig)는 같은 분류의 스킬 레벨을 모은 점수로 빌드 스킬을 켜고 키웁니다. 빌드 스킬은 단계마다 켜지는 부분(BuildPart)의 묶음이고, 부분 하나하나가 똑같은 ISkill입니다. 다섯 칸을 한 분류로 채우고 모두 Lv 3까지 올린 뒤 보스를 6마리 이기면 그 분류의 천하제일 기술(Ultimate)이 열립니다.

```mermaid
classDiagram
direction TB
class LevelUpView {
  <<MonoBehaviour>>
  +Show(offers)
  +Picked, Skipped : event
}
class SkillInventory {
  <<MonoBehaviour>>
  +LevelOf(id) int
  +CanLearn(config) bool
  +Groups() GroupState[]
  +Learn(config)
  +Tune(partId, extra)
}
class SkillDraft {
  <<C# 클래스>>
  +RerollsLeft : int
  +Slots : SkillSummary[]
  +Deal() SkillOffer[]
  +Reroll(shown) SkillOffer[]
  +Favor(group)
  +OpenWith(group, hands)
}
class SkillRuleConfig {
  <<ScriptableObject>>
  +slots, rerolls : int
  +stagePoints : int
  +ultimateLevel : int
  +ultimateBosses : int
  +closeRange : CloseRange
}
class SkillGroupConfig {
  <<ScriptableObject>>
  +displayName : string
  +color : Color
  +buildName : string
  +stages : string[]
}
class UltimateData {
  <<Serializable>>
  +displayName : string
  +interval : float
  +bossShare : float
  +CreateRuntime(ctx) ISkill
}
class BuildPart {
  <<Serializable>>
  +fromStage : int
  +CreateRuntime(ctx) ISkill
}
class GroupBarsView {
  <<MonoBehaviour>>
  +Show(groups)
}
class SkillCardView {
  <<MonoBehaviour>>
  +Show(offer)
}
class SkillConfig {
  <<abstract ScriptableObject>>
  +displayName : string
  +description : string
  +maxLevel : int
  +CreateRuntime(ctx) ISkill*
}
class ISkill {
  <<interface>>
  +OnLevel(level)
  +Tick(dt)
  +Dispose()
}
class SkillContext {
  <<C# 클래스>>
  +player, stats
  +events, pools
}
class PlayerStats {
  <<C# 클래스>>
  +damageMul : float
  +fireRateMul : float
  +goldMul : float
  +xpMul : float
  +bonusMaxHp : int
  +chillSecMul, bonusWeak : float
}
class IProjectileModifier {
  <<interface>>
  +Apply(specs) specs
}
class AutoWeapon {
  <<MonoBehaviour>>
}
class StatBoostSkill {
  <<C# 클래스>>
}
class HeavyShotSkill {
  <<C# 클래스>>
}
class PierceSkill {
  <<C# 클래스>>
}
class SplitSkill {
  <<C# 클래스>>
}
class OrbitSkill {
  <<C# 클래스>>
}
class HomingSkill {
  <<C# 클래스>>
}
class LightningSkill {
  <<C# 클래스>>
}
class IceSkill {
  <<C# 클래스>>
}
class BoomerangSkill {
  <<C# 클래스>>
}
class TornadoSkill {
  <<C# 클래스>>
}
class Focus {
  <<C# 클래스>>
  -aims : Dictionary
  -Press(bullet, enemy)
  -HandedOver(full) int
}
class CloseHit {
  <<static C# 클래스>>
  +Closeness(rule, at) float
}
class ThunderSpear {
  <<C# 클래스>>
}
class SnowBurst {
  <<C# 클래스>>
}
class Squadron {
  <<C# 클래스>>
}
class Typhoon {
  <<C# 클래스>>
}
class RicochetSkill {
  <<C# 클래스>>
}
class HailSkill {
  <<C# 클래스>>
}
class RainCloudSkill {
  <<C# 클래스>>
}
class PaperBladeSkill {
  <<C# 클래스>>
}
class WaterBalloonSkill {
  <<C# 클래스>>
}
class PaperFleet {
  <<C# 클래스>>
}
class Blizzard {
  <<C# 클래스>>
}
class GreatSword {
  <<C# 클래스>>
}
class Ultimate {
  <<abstract C# 클래스>>
  +Charge : float
  #Release()*
  #Hurt(enemy)
}
class PeriodicSkill {
  <<abstract C# 클래스>>
  -timer : float
  #Release()*
}
class HitBurst {
  <<abstract C# 클래스>>
  -wait : float
  #Burst(bullet, enemy)*
}
class ReshapeModifier {
  <<C# 클래스>>
  +shape : ShotConfig
}
HitBurst --> ReshapeModifier : 탄 모습 바꾸기
class Orb {
  <<MonoBehaviour>>
  -OnTriggerStay2D(other)
}
class HomingMissile {
  <<MonoBehaviour>>
  +turnRate : float
}
class RunEvents {
  <<ScriptableObject>>
}
LevelUpView ..> SkillInventory : 고른 카드 전달
LevelUpView --> SkillDraft : 카드 받기, 다시 뽑기
LevelUpView *-- SkillCardView
SkillDraft --> SkillInventory : 무엇을 가졌는지
SkillDraft --> SkillRuleConfig
SkillInventory ..> SkillConfig : 카드 후보
SkillInventory --> SkillGroupConfig : 점수를 세고 단계 올리기
SkillConfig --> SkillGroupConfig : 분류
SkillGroupConfig *-- BuildPart
BuildPart ..> ISkill : 생성
SkillGroupConfig *-- UltimateData
UltimateData ..> ISkill : 생성
SkillInventory ..> RunEvents : BossDefeated 구독, BuildRaised와 UltimateGained 발행
LevelUpView *-- GroupBarsView
SkillConfig ..> ISkill : 생성
SkillInventory o-- ISkill
ISkill ..> SkillContext
SkillContext --> PlayerStats
ISkill <|.. StatBoostSkill
ISkill <|.. HeavyShotSkill
ISkill <|.. PierceSkill
ISkill <|.. SplitSkill
ISkill <|.. OrbitSkill
ISkill <|.. PeriodicSkill
PeriodicSkill <|-- HomingSkill
PeriodicSkill <|-- LightningSkill
PeriodicSkill <|-- BoomerangSkill
PeriodicSkill <|-- TornadoSkill
PeriodicSkill <|-- HailSkill
PeriodicSkill <|-- RainCloudSkill
PeriodicSkill <|-- PaperBladeSkill
PeriodicSkill <|-- WaterBalloonSkill
PeriodicSkill <|-- Squadron
PeriodicSkill <|-- Typhoon
ISkill <|.. RicochetSkill
ISkill <|.. Ultimate
Ultimate <|-- PaperFleet
Ultimate <|-- Blizzard
Ultimate <|-- GreatSword
RicochetSkill ..> RunEvents : ProjectileHit, ProjectileSpent 구독
HailSkill ..> RunEvents : ProjectileSpent 구독
Ultimate ..> RunEvents : UltimateUnleashed 발행
ISkill <|.. IceSkill
ISkill <|.. Focus
Focus --> ReshapeModifier : 탄 모습 바꾸기
Focus ..> RunEvents : ProjectileHit 구독, Focused 발행
HomingSkill ..> CloseHit : 가까울수록 세게
BoomerangSkill ..> CloseHit
WaterBalloonSkill ..> CloseHit
Squadron ..> CloseHit
CloseHit ..> SkillRuleConfig
ISkill <|.. HitBurst
HitBurst <|-- ThunderSpear
HitBurst <|-- SnowBurst
IProjectileModifier <|.. IceSkill
IProjectileModifier <|.. ReshapeModifier
HitBurst ..> RunEvents : ProjectileHit 구독
IProjectileModifier <|.. HeavyShotSkill
IProjectileModifier <|.. PierceSkill
AutoWeapon o-- IProjectileModifier
AutoWeapon ..> PlayerStats : 배율 읽기
StatBoostSkill ..> PlayerStats
SplitSkill ..> RunEvents : ProjectileHit 구독
OrbitSkill ..> Orb : 생성
HomingSkill ..> HomingMissile : 발사
class BadgeConfig {
  <<ScriptableObject>>
  +art : Sprite
  +color : Color
}
SkillConfig --> BadgeConfig : 카드 아이콘
UltimateData --> BadgeConfig : 비행 화면 아이콘
```

## ⑤ 설정 데이터

```mermaid
classDiagram
direction LR
class PlayerConfig {
  <<ScriptableObject>>
  +maxHp : int
  +invincibleSec : float
  +dragSensitivity : float
  +verticalSensitivity : float
  +moveTopRatio : float
}
class WeaponConfig {
  <<ScriptableObject>>
  +fireRate : float
  +bulletSpeed : float
  +damage : int
}
class EnemyConfig {
  <<ScriptableObject>>
  +holds : bool
  +hp : int
  +speed : float
  +xp : int
  +contactDamage : int
  +gold : int
  +role, tier : enum
  +movePattern : MovePattern
  +guns : EnemyGunData[]
  +switchSec : float
  +prefab : Enemy
}
class EnemyGunData {
  <<Serializable>>
  +pattern : ShotPattern
  +flight : ShotFlight
  +shot : ShotConfig
  +burstCount : int
  +interval : float
  +bulletSpeed : float
  +warmupSec : float
}
class EliteConfig {
  <<ScriptableObject>>
  +role : EnemyRole
  +hpMul : float
  +radiusMul : float
  +xpMul, goldMul : float
  +movePattern : MovePattern
  +Resolve(enemy) EnemyStats
}
class SpawnConfig {
  <<ScriptableObject>>
  +opening : EnemyRole[]
  +phases : SpawnPhase[]
  +hpByMap : Growth
  +maxHolders : int
}
class SpawnPhase {
  <<Serializable>>
  +fromSec : float
  +interval : float
  +speedMul : float
  +weights : RoleWeight[]
  +elites : EliteConfig[]
  +eliteEverySec : float
  +maxHolders : int
}
class LevelConfig {
  <<ScriptableObject>>
  +firstXp, stepXp : int
  +offerCount : int
  +decidedSec : float
}
class SkillConfig {
  <<abstract ScriptableObject>>
}
class MovePattern {
  <<abstract ScriptableObject>>
  +Tick(enemy, dt, target)*
}
class StraightDownPattern {
  <<ScriptableObject>>
}
class ZigZagPattern {
  <<ScriptableObject>>
  +amplitude : float
  +frequency : float
}
class WindingPattern {
  <<ScriptableObject>>
  +sway : float
  +wave : float
}
MovePattern <|-- WindingPattern
class HoldPattern {
  <<ScriptableObject>>
  +stopY : float
  +sway : float
}
class HoldChargePattern {
  <<ScriptableObject>>
  +chargeEverySec : float
  +windupSec : float
  +chargeSpeed : float
  -aim : Vector2
}
class FlightConfig {
  <<ScriptableObject>>
  +flySpeed : float
  +unitsPerMeter : float
  +releaseSec, flySec, crashSec : float
}
class EvolutionConfig {
  <<ScriptableObject>>
  +everyLevels : int
  +damagePerPart : float
  +parts : PlanePartConfig[]
}
class PlanePartConfig {
  <<ScriptableObject>>
  +mount : MountId
  +prefab : GameObject
}
class JourneyConfig {
  <<ScriptableObject>>
  +biomes : BiomeConfig[]
  +biomeLength : float
  +blend : float
}
class BiomeConfig {
  <<ScriptableObject>>
  +displayName : string
  +colors : BiomeColors
  +riverWidth : float
  +density : float
  +props : PropWeight[]
  +encounter : EncounterConfig
  +music : AudioClip
  +weather : BiomeWeather[]
  +landmarks : LandmarkConfig[]
  +propTint : Color
  +shadow : float
}
class EncounterConfig {
  <<ScriptableObject>>
  +rusher, weaver, gunner : EnemyConfig
  +boss : EnemyConfig
  +again : HeatDef
}
class BossReward {
  <<Serializable>>
  +xp, gold : int
}
class Growth {
  <<Serializable>>
  +table : float[]
  +beyond, cap : float
  +At(turn) float
}
class LandmarkConfig {
  <<Serializable>>
  +prefab : GameObject
  +at, x : float
  +clearArea : Vector2
}
class BossRuleConfig {
  <<ScriptableObject>>
  +warnSec : float
  +hpByTurn : Growth
  +rewards : BossReward[]
  +together : BossSpot[]
}
class ShotPattern {
  <<abstract ScriptableObject>>
  +Lines(moment)* ShotLine[]
}
class ShotFlight {
  <<abstract ScriptableObject>>
  +Steer(bullet, dt, target)*
}
class SwirlFlight {
  <<ScriptableObject>>
  +turnDeg, straightSec : float
}
class ComebackFlight {
  <<ScriptableObject>>
  +turnSec : float
}
class FireworkFlight {
  <<ScriptableObject>>
  +fuseSec, speed : float
  +count : int
}
class BounceFlight {
  <<ScriptableObject>>
  +times : int
}
class StopGoFlight {
  <<ScriptableObject>>
  +goSec, waitSec : float
  +boost : float
}
class ChaseFlight {
  <<ScriptableObject>>
  +turnDeg, chaseSec : float
}
class FanPattern {
  <<ScriptableObject>>
  +count : int
  +spreadDeg : float
}
class RingPattern {
  <<ScriptableObject>>
  +count : int
  +turnDeg : float
}
class LateBossPatterns {
  <<ScriptableObject 6종>>
  Curtain : 빈 곳이 옮겨 가는 막
  Bloom : 느리고 빠른 꽃
  Pincer : 양쪽 끝에서 협공
  Twin : 맞물린 소용돌이
  Lance : 길게 이어진 창
  Sweep : 좌우로 쓸기
}
class HeatRuleConfig {
  <<ScriptableObject>>
  +everyMaps : int
  +table : HeatStep[]
  +beyond, cap : HeatDef
}
class HeatStep {
  <<Serializable>>
  +bulletSpeedMul : float
  +fireRateMul : float
  +chargeRateMul : float
  +moveMul : float
  +bosses : int
  +lateGuns : bool
}
class BouncePattern {
  <<ScriptableObject>>
}
class ChasePattern {
  <<ScriptableObject>>
}
class PlungePattern {
  <<ScriptableObject>>
}
class HopPattern {
  <<ScriptableObject>>
}
class CheerConfig {
  <<ScriptableObject>>
  +idleLines : string[]
  +showSec : float
  +cues : CheerCue[]
}
class CheerCue {
  <<Serializable>>
  +trigger : CheerEvent
  +mood : CheerMood
  +priority : int
  +lines : string[]
}
EnemyConfig *-- EnemyGunData
EnemyConfig --> MovePattern
EliteConfig --> MovePattern : 이동 덮어쓰기
SpawnConfig *-- SpawnPhase
SpawnPhase --> EliteConfig
MovePattern <|-- StraightDownPattern
MovePattern <|-- ZigZagPattern
MovePattern <|-- HoldPattern
HoldPattern <|-- HoldChargePattern
EvolutionConfig *-- PlanePartConfig
JourneyConfig --> BiomeConfig
CheerConfig *-- CheerCue
class CrowdConfig {
  <<ScriptableObject>>
  +rows, perRow : int
  +papers : Color[]
  +throwSpreadSec : float
}
class Outfit {
  <<Serializable>>
  +skin, hair, suit, band : Color
  +hairStyle : Sprite
}
CrowdConfig *-- Outfit
BiomeConfig --> EncounterConfig
EncounterConfig --> EnemyConfig : 역할별 적, 보스
EnemyGunData --> ShotPattern
EnemyGunData --> ShotFlight
ShotFlight <|-- SwirlFlight
ShotFlight <|-- ComebackFlight
ShotFlight <|-- FireworkFlight
ShotFlight <|-- BounceFlight
ShotFlight <|-- StopGoFlight
ShotFlight <|-- ChaseFlight
BossRuleConfig *-- BossReward
BossRuleConfig *-- Growth : 보스 체력
SpawnConfig *-- Growth : 몬스터 체력
BiomeConfig *-- LandmarkConfig
ShotPattern <|-- FanPattern
ShotPattern <|-- RingPattern
ShotPattern <|-- LateBossPatterns
HeatRuleConfig *-- HeatStep
MovePattern <|-- BouncePattern
MovePattern <|-- ChasePattern
MovePattern <|-- PlungePattern
MovePattern <|-- HopPattern
class BiomeWeather {
  <<Serializable>>
  +config : WeatherConfig
  +from, to : float
}
class WeatherConfig {
  <<ScriptableObject>>
  +prefab : ParticleSystem
  +alpha : float
}
class CruiseConfig {
  <<ScriptableObject>>
  +perLevel : float
  +dashSec, dashBoost : float
  +windPerPart : float
}
BiomeConfig *-- BiomeWeather
BiomeWeather --> WeatherConfig
class MomentumConfig {
  <<ScriptableObject>>
  +stages : MomentumStage[]
  +topSpeed : float
  +hold : float
  +risePerSec, risePerKill : float
  +hitLoss : float
  +xpSlow, xpFast : float
}
class MomentumStage {
  <<Serializable>>
  +at : float
  +color : Color
  +flair : PlaneFlair
}
MomentumConfig *-- MomentumStage
class SquadConfig {
  <<ScriptableObject>>
  +sizeMin, sizeMax : int
  +speedMin, speedMax : float
  +extra : float
  +maxAlive : int
}
class Formation {
  <<abstract ScriptableObject>>
  +weight : float
  +Spots(count)* Vector2[]
}
SquadConfig o-- Formation
Formation --> MovePattern : 떼가 함께 쓰는 이동
Formation <|-- VeeFormation
Formation <|-- RowsFormation
Formation <|-- RingFormation
cssClass "Growth,BossReward" added
classDef added fill:#dff3e4,stroke:#2f8f57,color:#1b2a41
cssClass "BossRuleConfig,SpawnConfig" changed
classDef changed fill:#fdebd3,stroke:#c77712,color:#1b2a41
```

## ⑥ 성장과 기록

판이 끝나도 남는 것들입니다. 강화는 다음 판의 PlayerStats에 더해집니다.

```mermaid
classDiagram
direction TB
class RunController {
  <<MonoBehaviour>>
}
class RunEvents {
  <<ScriptableObject>>
}
class PlayerStats {
  <<C# 클래스>>
}
class GoldSystem {
  <<MonoBehaviour>>
  +Total : int
}
class RunSettlement {
  <<C# 클래스>>
  +Settle(result) SettledRun
  +Recover() RunEarnings
}
class RunCheckpoint {
  <<C# 클래스>>
  +Save(earnings)
  +Saved : RunEarnings
  +Clear()
}
class TipBook {
  <<C# 클래스>>
  +IsNew(tip) bool
  +Take(tip) bool
}
class Wallet {
  <<C# 클래스>>
  +Gold : int
  +Add(amount)
  +Spend(amount) bool
}
class BestRecord {
  <<C# 클래스>>
  +Value : int
  +Submit(meters) bool
}
class Career {
  <<C# 클래스>>
  +Runs, Meters : int
  +Bosses : Counts
  +Add(meters, bosses)
}
class UpgradeService {
  <<C# 클래스>>
  +Level(config) int
  +Next(config) UpgradeStep
  +Odds(config) Odds
  +Attempt(config) Attempt
  +ApplyTo(stats)
}
class EnhanceRule {
  <<ScriptableObject>>
  +failBonus : float
  +sureAfter : float
}
class UpgradeStep {
  <<Serializable>>
  +chance : float
  +cost : int
  +show : ShowKind
  +gain : float
}
class Attempt {
  <<C# 클래스>>
  +success : bool
  +level : int
  +odds : Odds
}
class EnhanceView {
  <<MonoBehaviour>>
  +Open(attempt)
  -Strike(beat)
  -Reveal(attempt)
}
class ShowConfig {
  <<ScriptableObject>>
  +sec, holdSec : float
  +beats : Beat[]
  +failWord : string
}
class EnhanceAct {
  <<abstract>>
  +Play(state)*
}
class FoldAct
class HammerAct
class AssembleAct {
  +parts : PartConfig[]
}
class UpgradeConfig {
  <<ScriptableObject>>
  +displayName : string
  +stat : StatKey
  +unit : Percent | Count
  +steps : UpgradeStep[]
}
class UpgradeView {
  <<MonoBehaviour>>
  -pages : IUpgradePage[]
  -OnTurn(page)
}
class IUpgradePage {
  <<interface>>
  +HasNews : bool
  +Open()
  +Close()
}
class BasicPage {
  <<MonoBehaviour>>
  -OnAttempt(config)
}
class AbilityPage {
  <<MonoBehaviour>>
  -OnPick(plane)
  -OnAct() 보러 가기, 쓰기, 강화
}
class PlaneVisit {
  <<readonly struct>>
  +plane : string
}
class Closet {
  <<C# 클래스>>
  +NewAbilities : List~PlaneItemConfig~
}
class Hangar {
  <<C# 클래스>>
  +Raise(plane) bool
}
class RaiseShow {
  <<MonoBehaviour>>
  -sequence : PlayableDirector
  +Play(at, grand)
}
class ResultView {
  <<MonoBehaviour>>
  +Show(settledRun)
}
class CareerWindow {
  <<MonoBehaviour>>
}
class ISaveStore {
  <<interface>>
}
class PlayerPrefsStore {
  <<C# 클래스>>
  -Copy(key)
}
RunController --> GoldSystem
RunController --> RunSettlement : 추락하거나 그만둘 때
RunController --> ResultView : 정산한 결과
RunController ..> UpgradeService : 시작할 때 능력치 적용
RunSettlement --> Wallet
RunSettlement --> BestRecord
RunSettlement --> Career
RunSettlement --> RunCheckpoint : 정산하면 지움
RunController --> RunCheckpoint : 보스 처치, 앱을 나갈 때
RunCheckpoint --> ISaveStore
RunController --> TipBook : 첫 카드, 첫 돌진 예고
ResultView --> TipBook : 첫 추락
TipBook --> ISaveStore
GoldSystem ..> RunEvents : EnemyKilled 구독, GoldGained 발행
GoldSystem ..> PlayerStats : 골드 배율
UpgradeView o-- IUpgradePage : 골라서 펼치기
IUpgradePage <|.. BasicPage : 기본 강화
IUpgradePage <|.. AbilityPage : 특수 능력
BasicPage --> UpgradeService
AbilityPage --> Closet : 쓸 능력 고르기
AbilityPage --> Hangar : 별 올리기
AbilityPage ..> PlaneVisit : 그 비행기를 보러 꾸미기로
UpgradeView ..> PlaneVisit : 꾸미기에서 받음
AbilityPage --> RaiseShow : 별이 채워지는 순간
Hangar --> Wallet : 단계 값
UpgradeService --> Wallet
UpgradeService --> UpgradeConfig
UpgradeService ..> PlayerStats
CareerWindow --> Career
CareerWindow --> BestRecord
Wallet --> ISaveStore
BestRecord --> ISaveStore
Career --> ISaveStore
UpgradeService --> ISaveStore
ISaveStore <|.. PlayerPrefsStore
class BadgeConfig {
  <<ScriptableObject>>
  +art : Sprite
  +color : Color
}
UpgradeConfig --> BadgeConfig : 강화소 아이콘
UpgradeConfig *-- UpgradeStep
UpgradeService --> EnhanceRule
UpgradeService ..> Attempt : 결과를 먼저 저장
BasicPage --> EnhanceView : 결과를 보여 줌
EnhanceView ..> Attempt
EnhanceView --> ShowConfig : 구간별 박자
EnhanceView --> EnhanceAct : 구간별 그림
EnhanceAct <|-- FoldAct
EnhanceAct <|-- HammerAct
EnhanceAct <|-- AssembleAct : 부품 합체, 최종 합체
```

## ⑦ 비행기와 코디

비행기는 특수 능력이 있고 골드로 세 단계까지 키웁니다. 주인공의 모자·옷·머리·얼굴·등은 겉모습만 바꿉니다.

```mermaid
classDiagram
direction TB
class ClosetView {
  <<MonoBehaviour>>
  -OnTile(item)
  -OnBuy()
  -OnRaise()
}
class IRack {
  <<interface>>
  +List() ClosetItemConfig[]
  +IsWorn(item) bool
  +Wear(item) bool
}
class SlotRack {
  <<C# 클래스>>
}
class LookRack {
  <<C# 클래스>>
}
class ScrollSnap {
  <<MonoBehaviour>>
  +Page : int
  +Open(count, page)
}
class Hangar {
  <<C# 클래스>>
  +Level(plane) int
  +Raise(plane) bool
  +Abilities(plane) AbilityConfig[]
  +Flair(plane) FlairConfig
  +Model(plane) Mesh
}
class PlaneTierConfig {
  <<Serializable>>
  +recolor : Material[]
  +parts : GameObject[]
  +tip : Transform
}
class AbilityStep {
  <<Serializable>>
  +cost : int
  +abilities : AbilityConfig[]
  +flair : FlairConfig
}
class FlairConfig {
  <<Serializable>>
  +flame, trail, dust, glow
}
class Closet {
  <<C# 클래스>>
  +Plane : PlaneItemConfig
  +LookPlane : PlaneItemConfig
  +WearLook(plane) bool
  +Outfit : Outfit
  +HasNews : bool
  +NewAbilities : List~PlaneItemConfig~
  +Owns(item) bool
  +Buy(item) bool
  +Wear(item) bool
  +Collect(run) List~ClosetItemConfig~
  +Progress(item) UnlockProgress
}
class ClosetItemConfig {
  <<abstract ScriptableObject>>
  +slot : SlotId
  +displayName : string
  +unlock : UnlockCondition
}
class PlaneItemConfig {
  <<ScriptableObject>>
  +prefab : GameObject
  +abilityName : string
  +abilityIcon : Sprite
  +steps : AbilityStep[]
}
class WearItemConfig {
  <<ScriptableObject>>
  +look : OutfitPart
}
class UnlockCondition {
  <<Serializable>>
  +rules : List~IUnlockRule~
  +IsMet(context) bool
  +Progress(context) UnlockProgress
}
class IUnlockRule {
  <<interface>>
  +IsMet(context) bool
  +Progress(context) UnlockProgress
}
class UnlockContext {
  <<readonly struct>>
  +Run : RunRecord
  +Career, Best, Marks, Dex, Upgrades
}
class TotalRule {
  <<Serializable>>
  +amount : int
}
class BossRule {
  <<abstract Serializable>>
  +order : int
  #Accepts(boss) bool
}
class ClearBossRule {
  <<Serializable>>
  +meters : int
}
class AtMostRule {
  <<Serializable>>
  +field : Sec | Hits | FightHits
  +most : float
}
class DexShareRule {
  <<Serializable>>
  +percent : int
}
class Dex {
  <<C# 클래스>>
  +Count, Total : int
}
class RunRecorder {
  <<C# 클래스>>
  +Hits : int
  +Record : RunRecord
}
class RunRecord {
  <<Serializable>>
  +bosses : List~BossRecord~
}
class BossMarks {
  <<C# 클래스>>
  +At(order) BossRecord
}
class Wallet {
  <<C# 클래스>>
}
class Career {
  <<C# 클래스>>
  +BossKills : int
}
class BestRecord {
  <<C# 클래스>>
}
class ISaveStore {
  <<interface>>
}
class RunController {
  <<MonoBehaviour>>
}
class CharacterActor {
  <<MonoBehaviour>>
}
class RunSettlement {
  <<C# 클래스>>
}
class PlaneAbility {
  <<abstract>>
  +Begin(context)
  +Tick(dt)
}
class StatsAbility {
  +stats : StatAmount[]
}
class HeadStartAbility {
  +picks : int
  +group : SkillGroupConfig
}
class GroupCardAbility {
  +group : SkillGroupConfig
}
class BuildBoostAbility {
  +part : BuildPart
  +extra : StatAmount[]
}
class SkillDraft {
  <<C# 클래스>>
  +Favor(group)
  +OpenWith(group, hands)
}
class SkillInventory {
  <<MonoBehaviour>>
  +Tune(partId, extra)
}
class RamAbility {
  +interval, damage : float
}
class ReviveAbility {
  <<C# 클래스>>
  -Rise() int
}
class BombAbility {
  +interval, damage, blast : float
  +count : int
}
class GustAbility {
  +reach : float
}
class DashWaveAbility {
  +damage, reach : float
}
class PlayerStats {
  <<C# 클래스>>
}
class LevelSystem {
  <<MonoBehaviour>>
  +GrantPicks(count)
}
class CruiseSystem {
  <<MonoBehaviour>>
  +Dash()
}
class CombatService {
  <<C# 클래스>>
  +Chill(enemy, sec, slow, weak)
}
ClosetView --> Closet
ClosetView --> IRack : 칸에 늘어놓기
IRack <|.. SlotRack : 코디
IRack <|.. LookRack : 비행기의 모습
SlotRack --> Closet
LookRack --> Closet
ClosetView --> ScrollSnap : 옆으로 넘기기
ClosetView ..> Hangar : 단계마다의 모습
ClosetView ..> FlairPlayer : 불꽃과 비행운
Hangar --> PlaneTierConfig : 단계마다의 모습
Hangar --> Wallet : 단계 값
Hangar --> ISaveStore
Hangar --> PlaneItemConfig
PlaneItemConfig *-- AbilityStep
AbilityStep *-- FlairConfig
RunRecorder --> RunRecord : 보스마다 시간과 피격을 적음
RunSettlement ..> RunRecord : 판이 끝나면 받음
RunSettlement --> BossMarks : 가장 잘한 기록 갱신
RunSettlement ..> Closet : 판이 끝나면 Collect
Closet --> ClosetItemConfig
Closet --> Wallet : 골드로 사기
Closet ..> UnlockContext : 만들어서 조건에 넘김
UnlockContext --> RunRecord : 방금 끝난 한 판
UnlockContext --> Career : 지금까지 이긴 보스 수
UnlockContext --> BestRecord : 최고 거리
UnlockContext --> BossMarks : 화면에 보여 줄 기록
Closet --> ISaveStore
ClosetItemConfig <|-- PlaneItemConfig
ClosetItemConfig <|-- WearItemConfig
ClosetItemConfig *-- UnlockCondition
UnlockCondition o-- IUnlockRule : 모두 참이면 달성
IUnlockRule ..> UnlockContext : 읽기만 함
IUnlockRule <|.. TotalRule : 보스 수, 강화 합계, 최고 거리
IUnlockRule <|.. DexShareRule : 도감을 채운 만큼
IUnlockRule <|.. BossRule
UnlockContext --> Dex : 등록한 수
UnlockContext --> UpgradeService : 강화 단계의 합
class UpgradeService {
  <<C# 클래스>>
  +Total : int
}
BossRule <|-- ClearBossRule : 그 보스까지 이기기
BossRule <|-- AtMostRule : 제한 시간, 피격 수
AbilityStep --> PlaneAbility
CharacterActor ..> Closet : 지금 옷차림
RunController ..> Closet : 능력과 외형의 비행기
RunController ..> Hangar : 지금 단계의 능력들
RunController --> PlaneAbility : 시작할 때 만들고 매 프레임 실행
PlaneAbility <|-- GustAbility : 글라이더 3단계
PlaneAbility <|-- DashWaveAbility : 제트 3단계
PlaneAbility <|-- StatsAbility : 글라이더, 천하제일, 탐험의 비행기
PlaneAbility <|-- HeadStartAbility : 그냥 종이비행기, 빌드 비행기 3단계
PlaneAbility <|-- GroupCardAbility : 빌드 비행기
PlaneAbility <|-- BuildBoostAbility : 명사수, 발명가
PlaneAbility <|-- RamAbility : 제트
PlaneAbility <|-- BombAbility : 로켓
PlaneAbility <|-- ReviveAbility : 불사조
StatsAbility ..> PlayerStats
HeadStartAbility ..> LevelSystem
HeadStartAbility ..> SkillDraft : 정한 분류의 카드만
GroupCardAbility ..> SkillDraft : 늘 한 장 보장
BuildBoostAbility ..> SkillInventory : 빌드 스킬의 숫자에 더하기
CombatService ..> PlayerStats : 느려지는 시간과 피해
RamAbility ..> CruiseSystem
RamAbility ..> CombatService
BombAbility ..> CombatService
ReviveAbility ..> CombatService
class Rammer {
  <<C# 클래스>>
  +Start()
  +Strike(at, reach, damage)
}
RamAbility *-- Rammer
```

## ⑧ 비행 중 아이템

풍선을 띄우고 시간을 재는 ItemDirector는 아이템이 무엇을 하는지 모릅니다. 효과는 ItemEffect를 상속한 클래스가 하나씩 맡습니다.

```mermaid
classDiagram
direction TB
class ItemDirector {
  <<MonoBehaviour>>
  -wait : float
  -running : Dictionary
  +Balloon : ItemBalloon
  +Active : ActiveItem[]
  -Launch()
  -Take(item)
  -MeetBoss()
}
class ItemRuleConfig {
  <<ScriptableObject>>
  +first : ItemConfig
  +firstSec, everySec : float
  +earlyMaps : int
}
class ItemConfig {
  <<ScriptableObject>>
  +displayName : string
  +icon : Sprite
  +color : Color
  +sec : float
  +weight, earlyWeight : float
  +room : float
}
class ItemBalloon {
  <<MonoBehaviour>>
  -OnTriggerEnter2D(other)
}
class ItemEffect {
  <<abstract C# 클래스>>
  +Spent : bool
  +Useful : bool
  +Start()*
  +Tick(dt)
  +End()
}
class BoostEffect {
  <<C# 클래스>>
}
class ShieldEffect {
  <<C# 클래스>>
}
class FireworkEffect {
  <<C# 클래스>>
}
class TwinsEffect {
  <<C# 클래스>>
  +Wingmen : Vector2[]
}
class ClockEffect {
  <<C# 클래스>>
}
class HealEffect {
  <<C# 클래스>>
}
class Rammer {
  <<C# 클래스>>
  +Start()
  +Strike(at, reach, damage)
}
class FoeClock {
  <<C# 클래스>>
  +Pace : float
}
class CruiseSystem {
  <<MonoBehaviour>>
}
class EnemySpawner {
  <<MonoBehaviour>>
}
class Health {
  <<MonoBehaviour>>
}
class BulletPool {
  <<MonoBehaviour>>
}
class BossSystem {
  <<MonoBehaviour>>
}
ItemDirector --> ItemRuleConfig
ItemRuleConfig --> ItemConfig
ItemDirector --> ItemBalloon : 한 번에 하나
ItemDirector *-- ItemEffect : 아이템마다 하나
ItemDirector ..> BossSystem : 보스까지 남은 거리
ItemEffect --> ItemConfig
ItemEffect <|-- BoostEffect
ItemEffect <|-- ShieldEffect
ItemEffect <|-- FireworkEffect
ItemEffect <|-- TwinsEffect
ItemEffect <|-- ClockEffect
ItemEffect <|-- HealEffect
HealEffect ..> Health : 체력 채우기
BoostEffect *-- Rammer
BoostEffect ..> CruiseSystem : 돌진
BoostEffect ..> EnemySpawner : 적을 몰아 보냄
ShieldEffect ..> Health : 한 번 막기
FireworkEffect ..> BulletPool : 적 탄 지우기
TwinsEffect ..> BulletPool : 따라 쏘기
ClockEffect ..> FoeClock
```

## ⑨ 도감

만난 몬스터와 얻은 스킬, 아이템을 모읍니다. 책장에서 책을 꺼내 봅니다. 몬스터는 잡을 때마다 운을 시험하고, 정해진 수를 잡으면 반드시 등록됩니다.

```mermaid
classDiagram
direction TB
class DexRecorder {
  <<C# 클래스>>
  +Added : int
  -Meet(key)
}
class Dex {
  <<C# 클래스>>
  +Count, Total : int
  +Has(key) bool
  +Meet(key) DexEntryConfig
  +Bring(met)
  +Save()
}
class DexCatalog {
  <<ScriptableObject>>
  +volumes : DexVolumeConfig[]
}
class DexVolumeConfig {
  <<ScriptableObject>>
  +displayName : string
  +books : DexBook[]
}
class DexShelfView {
  <<MonoBehaviour>>
  -OnBook(id)
  -OnBack()
}
class BookShow {
  <<MonoBehaviour>>
  +IsOpen, IsMoving : bool
  +Open()
  +Close()
  +Skip()
}
class DexEntryConfig {
  <<ScriptableObject>>
  +displayName, line, place : string
  +art : Sprite
  +rule : ICollectRule
}
class ICollectRule {
  <<interface>>
  +Sure : int
  +Accepts(times, luck) bool
}
class LuckyRule {
  <<Serializable>>
  +chance : float
  +sure : int
}
class FirstRule {
  <<Serializable>>
}
class DexView {
  <<MonoBehaviour>>
  +Show(book)
  -OnTile(entry)
}
class DexToast {
  <<MonoBehaviour>>
  -waiting : Queue~string~
  +Show(name)
}
class ScrollSnap {
  <<MonoBehaviour>>
}
class RunEvents {
  <<C# 클래스>>
  +EnemyKilled, ItemTaken
  +SkillLearned, BuildRaised
  +UltimateGained, DexAdded
}
class RunController {
  <<MonoBehaviour>>
}
class ISaveStore {
  <<interface>>
}
class DexShareRule {
  <<Serializable>>
}
RunController --> DexRecorder : 판마다 새로 만듦
DexRecorder --> RunEvents : 듣고, 등록되면 알림
DexRecorder --> Dex : 만났다고 알림
RunController ..> Dex : 판이 끝나면 저장
Dex --> DexCatalog
Dex --> ISaveStore
DexCatalog *-- DexVolumeConfig : 한 탄에 하나
DexVolumeConfig *-- DexEntryConfig
DexShelfView --> DexCatalog : 칸마다 책을 꽂음
DexShelfView --> BookShow : 꺼내고 꽂기
DexShelfView --> DexView : 펼치면 보여 줌
DexEntryConfig o-- ICollectRule
ICollectRule <|.. LuckyRule : 몬스터, 보스
ICollectRule <|.. FirstRule : 스킬, 아이템
DexView --> Dex : 무엇을 모았는지
DexView --> ScrollSnap : 옆으로 넘기기
DexToast --> RunEvents : 등록되면 작게 알림
DexShareRule ..> Dex : 보상 코디의 조건
```

## ⑩ 랭킹

최고 거리를 서버에 올려 겨룹니다. 이름 칸은 겹치는 별명을 막는 데만 쓰고, 사람은 계정 번호로 구분합니다. 받아 줄지는 서버 규칙이 정합니다.

```mermaid
classDiagram
direction TB
class RankClub {
  <<C# 클래스>>
  +Name : string
  +RenameWait : int
  +Join(name) JoinResult
  +Rename(name) RenameResult
  +Flag(row)
  +IsHidden(row) bool
  +Report() int?
  +Load() RankSheet
  +Recall()
  +Leave()
}
class NameRule {
  <<C# 클래스>>
  +Draw() string
  +IsDrawn(name) bool
  +Fault(name) NameFault?
  +Numbered(name) string
}
class BannedWords {
  <<ScriptableObject>>
}
class ITextInput {
  <<interface>>
  +Value : string
  +Focused : bool
  +Blur()
}
class TextInput {
  <<MonoBehaviour>>
}
class ReportWindow {
  <<MonoBehaviour>>
}
class IRankBoard {
  <<interface>>
  +Join(entry) JoinResult
  +Submit(entry) SubmitResult
  +Top(count) RankRow[]
  +PlaceOf(meters) int
  +Mine() RankRow
  +Rename(from, to) RenameResult
  +Flag(row)
  +Leave(name)
}
class FirestoreBoard {
  <<C# 클래스>>
}
class IAccount {
  <<interface>>
}
class RankConfig {
  <<ScriptableObject>>
  +top : int
  +check : RankCheck
  +names : string[]
}
class RankNameWindow {
  <<MonoBehaviour>>
}
class RankWindow {
  <<MonoBehaviour>>
}
class Membership {
  <<C# 클래스>>
}
class Firestore {
  <<C# 클래스>>
}
class ResultView {
  <<MonoBehaviour>>
}
class BestRecord {
  <<C# 클래스>>
  +Value : int
  +Sec : float
}
class ISaveStore {
  <<interface>>
}
RankNameWindow --> RankClub : 참가, 별명 바꾸기
RankNameWindow --> ITextInput : 직접 쓰기
ITextInput <|.. TextInput
RankClub --> NameRule
NameRule --> RankConfig : 낱말, 글자 수
NameRule --> BannedWords
RankWindow ..> ReportWindow
ReportWindow --> RankClub : 신고
RankWindow --> RankClub : 순위 받기
ResultView --> RankClub : 새 기록 올리고 순위 묻기
Membership --> RankClub : 계정이 바뀌면 별명을 잇거나 지우기
RankClub --> IRankBoard
RankClub --> BestRecord : 올릴 기록
RankClub --> RankConfig
RankClub --> ISaveStore : 별명, 올린 거리
IRankBoard <|.. FirestoreBoard
FirestoreBoard --> Firestore : 읽고 쓰기
FirestoreBoard --> IAccount : 내 번호
```

## ⑪ 계정과 저장 보관

게스트의 저장은 기기에만 있고, 구글을 이으면 서버에도 둡니다. 기기에 먼저 저장하고 서버에는 뒤따라 올리므로 인터넷이 없어도 게임은 그대로입니다.

### 누구로 하는지

```mermaid
classDiagram
direction TB
class Membership {
  <<C# 클래스>>
  +Started : bool
  +IsGoogle : bool
  +StartAsGuest()
  +Connect(key) ConnectResult
  +Choices : SaveChoice[]
  +Choose(side)
  +Logout() bool
  +Remove(key) RemoveResult
}
class IGoogleLogin {
  <<interface>>
  +Ask(errand) GoogleKey
  +Returned() Errand
  +Forget()
}
class WebGoogleLogin {
  <<C# 클래스>>
}
class AndroidGoogleLogin {
  <<C# 클래스>>
}
class IAccount {
  <<interface>>
  +Id : string
  +IsGoogle : bool
  +Enter() Pass
  +Link(key) bool
  +Open(key) Session
  +Remove()
}
class FirebaseAccount {
  <<C# 클래스>>
}
class SaveKeeper {
  <<C# 클래스>>
}
class RankClub {
  <<C# 클래스>>
}
class LoginView {
  <<MonoBehaviour>>
}
class LinkWindow {
  <<MonoBehaviour>>
}
class PickWindow {
  <<MonoBehaviour>>
}
class RemoveWindow {
  <<MonoBehaviour>>
}
class SettingsWindow {
  <<MonoBehaviour>>
}
LoginView --> Membership : 게스트로 시작
LinkWindow --> Membership : 구글 잇기
PickWindow --> Membership : 이어 갈 저장 고르기
SettingsWindow --> Membership : 로그아웃
RemoveWindow --> Membership : 계정 삭제
Membership --> IGoogleLogin
Membership --> IAccount
Membership --> SaveKeeper : 불러오기, 덮어쓰기
Membership --> RankClub : 별명 잇기, 지우기
IGoogleLogin <|.. WebGoogleLogin
IGoogleLogin <|.. AndroidGoogleLogin
IAccount <|.. FirebaseAccount
```

### 저장 맞추기

```mermaid
classDiagram
direction TB
class SaveKeeper {
  <<C# 클래스>>
  +State : KeepState
  +Waiting : CloudCopy
  +Open() bool
  +Flush() bool
  +Take(copy)
  +Overwrite(copy) bool
}
class SaveBox {
  <<C# 클래스>>
  +Pack() string
  +Unpack(data)
  +Wipe()
  +OnChange : event
}
class ISaveStore {
  <<interface>>
}
class ICloudSave {
  <<interface>>
  +Read() CloudCopy
  +Write(copy) WriteResult
  +Remove()
}
class FirestoreSave {
  <<C# 클래스>>
}
class Firestore {
  <<C# 클래스>>
  +Commit(writes) Reply
  +Find(folder, id) Fields
}
class IAccount {
  <<interface>>
}
class CloudConfig {
  <<ScriptableObject>>
  +openSec : float
  +quietSec : float
  +deviceOnly : string[]
}
class Progress {
  <<C# 클래스>>
  +Summarize() ProgressSummary
}
ISaveStore <|.. SaveBox : 감싸기
Progress --> ISaveStore : 골드, 기록, 강화, 코디, 도감
SaveKeeper --> SaveBox : 묶고 풀기
SaveKeeper --> ICloudSave : 읽고 올리기
SaveKeeper --> IAccount : 구글을 이었는지
SaveKeeper --> CloudConfig
ICloudSave <|.. FirestoreSave
FirestoreSave --> Firestore
Firestore --> IAccount : 출입증
```

## ⑫ 언어

언어를 고르면 종이가 화면을 다 덮은 순간에 문구만 그 언어로 바꿔 적고 화면을 새로 만듭니다. 저장, 계정, 음악은 그대로 이어집니다. 유니티에서는 Localization 패키지의 표(String Table)가 문구와 낱말집을 맡습니다.

```mermaid
classDiagram
direction TB
class LanguageChoice {
  <<C# 클래스>>
  +Current : LanguageConfig
  +Choose(id) bool
  +Chosen : event
}
class Wording {
  <<C# 클래스>>
  +Text : TextConfig
  +Speak(language)
}
class SceneLoader {
  <<MonoBehaviour>>
}
class Dex {
  <<C# 클래스>>
  +Reprint(pages)
}
class LanguageConfig {
  <<ScriptableObject>>
  +Id : string
  +Name : string
  +Text : TextConfig
  +TitleSize : Vector2
}
class TextConfig {
  <<ScriptableObject>>
}
class Phrasebook {
  <<ScriptableObject>>
  +Find(phrase) string
}
class LanguageSwitch {
  <<MonoBehaviour>>
}
class SettingsWindow {
  <<MonoBehaviour>>
}
class LoginView {
  <<MonoBehaviour>>
}
class ISaveStore {
  <<interface>>
}
LanguageChoice o-- LanguageConfig : 고를 수 있는 언어
LanguageConfig --> TextConfig : 버튼과 안내
LanguageConfig --> Phrasebook : 몬스터, 스킬, 대사
LanguageChoice --> ISaveStore : 이 기기에만 저장
LanguageSwitch --> LanguageChoice : 고르기
SettingsWindow --> LanguageSwitch
LoginView --> LanguageSwitch
NameRule ..> LanguageChoice : 별명을 뽑을 언어
LanguageChoice ..> SceneLoader : 고르면 화면을 덮기
SceneLoader ..> Wording : 다 덮은 순간에 바꾸기
Wording --> LanguageConfig
Wording ..> Dex : 이름 다시 찍기
```

## 웹 코드와 유니티 대응표

| 웹 코드 | 유니티에서 | 구조도 |
|---|---|---|
| PlayScene, Run | RunController | 구조도 ① |
| Health, ResultScene | Health, ResultView | 구조도 ① |
| WindowStack, GameWindow, PauseWindow, CountdownWindow, SettingsWindow, CareerWindow | 같은 이름(Canvas 프리팹) | 구조도 ② |
| LanguageChoice, config/languages | LanguageChoice와 LanguageConfig. Localization 패키지의 Locale 고르기 | 구조도 ⑫ |
| Wording | LocalizeStringEvent와 LocalizationSettings.SelectedLocaleChanged | Wording (구조도 ⑫) |
| Phrasebook, config/en | Localization 패키지의 String Table | Phrasebook, TextConfig (구조도 ⑫) |
| LanguageSwitch | 같은 이름(Canvas 프리팹) | 구조도 ②, ⑫ |
| SettingsStore, config/settings | SettingsStore, SettingConfig. 음량은 AudioMixer | 구조도 ② |
| TitleScene, SceneManager | TitleView, SceneManagement | 구조도 ② |
| BackKey, IHost, AndroidHost, IScene의 onBack | BackKey, IHost, IBackTarget. 뒤로 가기는 Input System의 Cancel, 끄기는 Application.Quit | 구조도 ② |
| Capacitor, android 폴더, scripts/app | 유니티의 안드로이드 빌드 설정 | 생략 |
| CuePlayer, FeedbackSystem, SynthAudio, BrowserHaptics | CuePlayer, FeedbackPlayer와 AudioSource, 모바일 진동 플러그인, Time.timeScale | 구조도 ②, ③ |
| GoldSystem, Wallet, UpgradeService, UpgradeScene | GoldSystem, Wallet, UpgradeService, UpgradeView | 구조도 ⑥ |
| BasicPage, AbilityPage, AbilityView | 쪽마다의 프리팹과 같은 이름의 컴포넌트 | BasicPage, AbilityPage (구조도 ⑥) |
| RunSettlement, RunCheckpoint, BestRecord, Career, TipBook | 같은 이름 | 구조도 ⑥ |
| Renderer, CanvasButton, ButtonGroup, icons, label, layout | uGUI, TextMeshPro, Button, RectTransform 앵커 | 생략 |
| importPlayLog | 생략(웹 v0.4까지의 기록을 옮기는 코드) | 생략 |
| dev 폴더(수치 조절 판) | 플레이 중 인스펙터 수정 | 생략 |
| Game (루프) | MonoBehaviour의 Update | 생략 |
| StageView, sprites | URP 2D 렌더러, SpriteRenderer와 Sorting Layer | 생략 |
| openSave, config/testSave, config/saveReset | 개발용 테스트 저장 슬롯, 저장 한 번 초기화 | PlayerPrefs.DeleteAll |
| sprites의 지나간 맵 그림 지우기 | 맵별 스프라이트 아틀라스를 Addressables로 불러오고 해제 | 생략 |
| Pool | `UnityEngine.Pool.ObjectPool` | BulletPool (구조도 ①), FxPlayer |
| enemySprites, enemyArts, propSprites, planes, faces | 스프라이트 이미지와 프리팹 | 생략 |
| ShotView, shotArts, config/effects의 shots | 탄 프리팹의 SpriteRenderer와 TrailRenderer, ShotConfig | BulletView, ShotConfig (구조도 ③) |
| ChargeLaneView | 띠 스프라이트와 화살표가 흐르는 셰이더 | 구조도 ③ |
| EnemyView, EffectView, FxSystem, FxDirector, ScreenFxView | SpriteRenderer, 파티클 프리팹, Cinemachine Impulse, 화면을 덮는 Image | EnemyView, FxDirector, FxPlayer, ScreenFxView (구조도 ③) |
| weatherArts, config/weather | 날씨 파티클 프리팹과 WeatherConfig | WeatherView (구조도 ③), WeatherConfig (구조도 ⑤) |
| SceneManager의 가리개, PaperCurtain | SceneLoader와 전환용 Canvas | 구조도 ② |
| CruiseSystem, config/cruise | 같은 이름 | 구조도 ①, ⑤ |
| LandView, Scenery | 풍경 조각 프리팹을 이어 붙이는 LandscapeStreamer | 구조도 ③ |
| landmarkArts | 볼거리 프리팹 (성벽은 Sprite Shape) | LandmarkConfig (구조도 ⑤) |
| PlaneView, PlaneMotion | PlaneView (기울기, 레벨 부품 붙이기) | 구조도 ③ |
| CharacterView, poses | 캐릭터 프리팹과 Animator 클립 | CharacterActor (클립 재생만) |
| CheerSystem, CheerView, SpeechBubble | CheerDirector와 말풍선 UI | 구조도 ③ |
| Reactions, config/reactions | ReactionDirector, ReactionConfig | 구조도 ③ |
| ResultTalk, config/resultTalk | ResultTalk, ResultTalkConfig | 구조도 ③ |
| badge, badgeArts, config/badges | BadgeConfig와 스프라이트 이미지 | 구조도 ④, ⑥ |
| Crowd | CrowdDirector (캐릭터 프리팹 배치), LaunchDirector (Timeline 재생) | 구조도 ③ |
| Closet, ClosetScene, config/closet | 같은 이름과 ScriptableObject | 구조도 ⑦ |
| SlotRack, LookRack | 같은 이름의 C# 클래스 | 구조도 ⑦ |
| unlocks/* (UnlockCondition, IUnlockRule, UnlockRuleRegistry) | `[SerializeReference] List<IUnlockRule>`를 가진 UnlockCondition. 등록 대신 인스펙터에서 규칙을 고름 | 구조도 ⑦ |
| RunRecorder, RunRecord, BossMarks | 같은 이름의 C# 클래스 | 구조도 ⑦ |
| RankClub, IRankBoard, config/rank | 같은 이름의 C# 클래스, RankConfig | 구조도 ⑩ |
| android/main, site/main, openCloud | 빌드 대상(Android, WebGL)마다의 첫 씬. 같은 서버를 이음 | 생략 |
| Firestore, FirestoreBoard, FirestoreSave, FirebaseAccount, core/net | Firebase Unity SDK(Auth, Firestore)를 쓰는 같은 이름의 클래스 | 구조도 ⑩, ⑪ |
| Membership, SaveKeeper, SaveBox, config/cloud | 같은 이름의 C# 클래스, CloudConfig | 구조도 ⑪ |
| openProgress | Progress | 구조도 ⑪ |
| WebGoogleLogin, AndroidGoogleLogin, GoogleLoginPlugin.java | 같은 이름의 C# 클래스. 앱은 Google Sign-In Unity 플러그인으로 바꿀 수 있음 | 구조도 ⑪ |
| LoginScene, TitleYard, LeavePrompt | LoginView. TitleYard는 두 씬이 함께 쓰는 프리팹 | 구조도 ② |
| NameRule, config/bannedWords | NameRule, BannedWords | 구조도 ⑩ |
| ITextInput, DomTextInput | ITextInput, TMP_InputField를 감싼 TextInput | 구조도 ⑩ |
| RankNameWindow, RankWindow, ReportWindow | 같은 이름의 창 프리팹 | 구조도 ②, ⑩ |
| Scroller | ScrollRect | 생략 |
| Dex, DexRecorder, dex/registerCollectRules | 같은 이름의 C# 클래스, `[SerializeReference]` ICollectRule | 구조도 ⑨ |
| dexPages, config/dex | DexCatalog와 DexEntryConfig | 구조도 ⑨ |
| DexScene, BookshelfView, config/bookshelf | DexShelfView | 구조도 ⑨ |
| DexView, DexToast, BookShow | 같은 이름. BookShow는 Animator로 바꿀 수 있음 | 구조도 ⑨ |
| dexVolumes(config/dex) | DexVolumeConfig | 구조도 ⑨ |
| Hangar | 같은 이름의 C# 클래스 | 구조도 ⑦ |
| config/planeTiers | 단계마다의 비행기 프리팹 변형 | PlaneTierConfig (구조도 ⑦) |
| ItemSystem, config/items | ItemDirector와 풍선 프리팹, ItemConfig, ItemRuleConfig | 구조도 ⑧ |
| items/* | ItemEffect를 상속한 클래스. 등록 대신 ItemConfig에서 참조 연결 | 구조도 ⑧ |
| World.foePace | FoeClock. 적과 적 탄이 deltaTime에 곱해서 씀 | 구조도 ⑧ |
| ItemView, ItemToast | 풍선 프리팹, 원형으로 줄어드는 Image, 떠오르는 TextMeshPro | ItemView (구조도 ③) |
| components/Rammer | 같은 이름 | 구조도 ⑦, ⑧ |
| RaiseShow | 강화 순간의 Timeline과 파티클 | 구조도 ⑥ |
| FlairDust | 비행기 프리팹의 파티클 (비행 중과 꾸미기 화면이 함께 씀) | FlairPlayer (구조도 ③) |
| Pager, PickGrid | Grid Layout Group, ScrollRect와 쪽 맞춤 컴포넌트 | ScrollSnap (구조도 ⑦) |
| FlairSystem, config/flairs | 비행기 프리팹의 파티클과 TrailRenderer 설정 | FlairPlayer (구조도 ③), FlairConfig (구조도 ⑦) |
| wearArts | 코디마다의 스프라이트를 캐릭터 뼈대 자리에 붙임 | CharacterActor (구조도 ③) |
| abilities/* | PlaneAbility를 상속한 클래스 | 구조도 ⑦ |
| EnhanceShow, enhance/acts | 강화 화면 프리팹과 연출별 Timeline | EnhanceView, EnhanceAct (구조도 ⑥) |
| SwarmView | 주인공 둘레를 도는 프리팹과 Animator 클립 | HeroSwarmView (구조도 ③) |
| GuideView | 손가락 그림과 Animator 클립 | 구조도 ③ |
| Banner, HeadMark | BannerView, 캐릭터 프리팹의 느낌표·점 오브젝트 | BannerView |
| CollisionSystem (원 충돌 계산) | Collider2D 트리거, 물리 레이어(적 탄은 비행기만 맞힘) | 충돌 뒤 처리만 Bullet, Enemy, PlayerController, Orb에 |
| CombatService | Health.TakeDamage와 Died 이벤트 | Health |
| World (엔티티 목록·정리, 탄 쏘기) | 씬 계층과 ObjectPool | BulletPool |
| Registry, MovePatternRegistry, SkillRegistry | 인스펙터에서 에셋 참조 연결, SkillConfig 하위 클래스 | 생략 |
| EntityFactory (엘리트 배율, 공격 묶음 조립) | 프리팹과 오브젝트 풀, EliteConfig.Resolve | EnemySpawner, EliteConfig |
| EnemyGunSystem, EnemyArsenal, EnemyGun | 쏘는 적 프리팹에 붙은 EnemyArsenal 컴포넌트 | 구조도 ① |
| Growth, grown(core/math) | Growth | 구조도 ⑤ |
| HeatRules, config/heat | HeatRules, HeatRuleConfig | 구조도 ①, ⑤ |
| ShotPatternRegistry (fan, ring, 보스의 새 공격 6종) | ShotPattern (ScriptableObject)와 하위 클래스 | 구조도 ⑤ |
| ShotFlightRegistry (swirl, comeback, firework, bounce, stopGo, chase) | ShotFlight (ScriptableObject)와 하위 클래스 | 구조도 ①, ⑤ |
| BossSystem | 같은 이름 | 구조도 ① |
| MusicSystem, LoopMusic, AudioDevice | MusicPlayer와 반복 재생 AudioSource, AudioMixer | MusicPlayer (구조도 ③) |
| score, TrackRenderer (악보를 파형으로) | 작곡해 넣은 음원 파일(AudioClip) | 생략 |
| Projectile의 steer(유도) | 미사일 프리팹의 HomingMissile 컴포넌트 | HomingMissile |
| PointerInput, IInput | Input System 터치 | DragInput (이동량 전달만) |
| BrowserStorage, IStorage | PlayerPrefs | ISaveStore, PlayerPrefsStore |
| EventBus, RunEvents | ScriptableObject 이벤트 채널 | RunEvents |
| config/*.ts | ScriptableObject 에셋 | 구조도 ⑤ |
| Player | PlayerController, PlayerMover, Health, AutoWeapon | 구조도 ① |
| Enemy, Projectile, Weapon | Enemy, Bullet, AutoWeapon | 구조도 ① |
| MomentumSystem, config/momentum, PaceSource | MomentumSystem, MomentumConfig, IPaceSource | 구조도 ①, ⑤ |
| SquadSystem, config/squads, squads/formations | SquadSystem, SquadConfig, Formation과 하위 클래스 | 구조도 ①, ⑤ |
| SpawnSystem, LevelSystem, FlightLog | EnemySpawner, LevelSystem, FlightLog | 구조도 ① |
| EvolutionSystem, JourneySystem | 같은 이름 | 구조도 ① |
| SkillInventory, SkillDraft, PlayerStats, skills/*, skills/builds/* | 같은 이름(OrbitSkill은 Orb 프리팹을 만들어 씀) | 구조도 ④ |
| LevelUpOverlay, SkillCard, GroupBars | LevelUpView와 카드 프리팹의 SkillCardView, GroupBarsView | 구조도 ④ |
| config/groups, config/skills의 skillRule | SkillGroupConfig와 BuildPart, SkillRuleConfig | 구조도 ④ |
| skills/targeting, rearmEvery | Physics2D.OverlapCircle, 닿아 있는 동안의 OnTriggerStay2D | 생략 |
| figures, figures/* | 회오리, 부메랑, 눈꽃 같은 탄 프리팹의 ShotFigure | 구조도 ③ |
| config/look의 mine | MineLookConfig | 구조도 ③ |
| 효과의 under | 효과 프리팹의 Sorting Layer | FxPlayer (구조도 ③) |
| skills/reshape | ReshapeModifier | 구조도 ④ |
| scripts/check | EditMode 테스트 | 생략 |
| IMovePattern, StraightDown, ZigZag, Winding, Bounce, Chase, Plunge, Hop, Hold, HoldCharge | MovePattern (ScriptableObject)와 하위 클래스 | 구조도 ⑤ |
