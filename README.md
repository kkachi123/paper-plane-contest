# 천하제일 비행기 대회 (Paper Plane Showdown)

"나는 천하제일로 비행기를 저 멀리 날릴 수 있을까?"

운동장에서 종이비행기를 던져 얼마나 멀리 날아가는지 겨루는 세로 슈팅 게임입니다. 한 손으로 끌어서 피하고, 자동으로 쏘고, 레벨이 오르면 스킬 3개 중 하나를 고릅니다. 스킬 칸은 5개이고, 같은 분류(사격, 날씨, 무기)의 레벨을 모을수록 그 분류의 빌드 스킬이 강해집니다. 다섯 칸을 한 분류로 채워 모두 Lv 3까지 올리고 보스를 6마리 이기면 '천하제일 기술'이 열립니다. 맵 끝마다 보스가 길을 막고, 모은 골드로 다음 판을 위한 강화를 삽니다.

- 상태: v0.28. 프로토타입(1차 마일스톤)을 마치고 플레이스토어 출시(v1.0)를 목표로 제작 중
- 언어: 한국어, 영어. 기기의 언어로 열리고 환경설정에서 바꿈
- 플레이: https://kkachi123.github.io/paper-plane-contest/ (휴대폰과 컴퓨터의 브라우저)
- 테스트용: https://claude.ai/artifact/Mp3wKnsS3nT9o4WPJqTfir (만든 사람만 열 수 있고, 골드를 가득 채운 채 시작)
- 개발기록: [CHANGELOG.md](CHANGELOG.md)
- 구조도: [docs/architecture.md](docs/architecture.md) (유니티로 만든다고 가정한 클래스 구조)
- 행동 패턴: [docs/behavior.md](docs/behavior.md) (몬스터와 보스의 상태 전이도. 게임 설정에서 만들어짐)

## 만든 방식

AI(Claude Code)와 대화하며 만드는 방식(바이브코딩)으로 제작하고 있습니다. 코드는 AI가 작성하고, 저는 기획 방향과 우선순위를 정하고, 직접 해 본 뒤 고칠 점을 결정합니다.

1. **계획 먼저 확인**: 바로 만들지 않고 계획서로 범위와 확인할 가설을 맞춥니다.
2. **작게 만들고 플레이**: 버전마다 폰에서 열 수 있는 웹 빌드를 받아 직접 해 봅니다.
3. **느낀 점을 그대로 전달**: "좌우만 움직이니 답답하다"처럼 플레이 느낌을 말하면 AI가 원인을 찾아 고칩니다. 수정은 버전마다 최대 2번으로 제한합니다.
4. **구조는 규칙으로 관리**: SOLID·OCP·DRY와 하드코딩 금지를 조건으로 걸고, 버전마다 클래스 구조도를 받아 확인합니다.

커밋 메시지에는 단계마다 무엇을 요청했고, 무엇이 바뀌었고, 어떤 판단을 했는지 적었습니다.

## 실행

```bash
npm install
npm run build
cd dist && python3 -m http.server 8000
```

브라우저에서 `http://localhost:8000`을 엽니다. 타입 검사만 하려면 `npm run typecheck`를 씁니다. 밸런스를 만질 때는 수치 조절 판이 붙은 `npm run build:dev`(결과는 `dist-dev`)를 씁니다. 확대해서 보는 구조도 페이지는 `npm run build:docs`로 만듭니다.

누구나 여는 웹 게임은 `npm run build:site`로 만들고, 커밋한 뒤 `npm run publish:site`로 `gh-pages` 가지에 올립니다(GitHub Pages).

itch.io에 올릴 파일은 `npm run build:itch`로 만듭니다(결과는 `dist-itch-zip`의 ZIP). itch.io는 게임을 자기 페이지 안의 창에 넣고 구글은 그런 창에서 로그인을 막으므로, 이 빌드는 구글 로그인 없이 게스트로만 엽니다.

안드로이드 앱 파일은 `npm run build:app`으로 만듭니다(결과는 `dist-apk`). 안드로이드 SDK(플랫폼 36)와 JDK 21이 필요합니다. `android/app/test.keystore`는 시험용 앱에만 쓰는 서명이고, 스토어용 서명은 저장소에 넣지 않습니다. 아이콘과 시작 화면의 그림은 `npm run icons`로 다시 그립니다(Playwright 필요).

## 폴더

| 폴더 | 내용 |
|---|---|
| `src/config` | 수치, 문구, 적, 보스, 맵 출연표, 스킬, 강화, 효과음, 배경음 악보 등 모든 설정 데이터 |
| `src/config/en` | 영어 문구(`text.ts`)와 데이터의 문구를 옮기는 낱말집(`phrases.ts`) |
| `src/core` | 게임 루프, 입력, 저장, 효과음과 배경음, 진동, 화면 크기, 창과 버튼, 환경설정 저장 |
| `src/game` | 게임 규칙, 스킬, 연출, 골드와 강화(`economy`), 강화소의 쪽(`upgrade`), 비행기와 코디(`closet`), 비행기 능력(`abilities`), 코디를 얻는 규칙(`unlocks`), 도감(`dex`), 기록(`records`), 랭킹(`rank`), 계정(`account`), 서버(`cloud`), 창(`windows`), 그리기(`stage`) |
| `src/dev`, `dev` | 개발용 빌드에만 들어가는 수치 조절 판 |
| `src/site` | 누구나 여는 웹 게임의 시작점 |
| `src/itch` | itch.io에 올리는 웹 게임의 시작점(게스트만) |
| `src/android`, `app`, `android` | 앱에만 들어가는 연결 코드와 페이지, 안드로이드 프로젝트(Capacitor) |
| `server` | 랭킹과 저장을 두는 서버(Firebase)의 규칙과 여는 방법 |
| `public` | 게임 페이지와 글꼴(Jua, SIL Open Font License) |
| `docs` | 구조도 문서와 페이지 틀 |
| `scripts` | 빌드 스크립트, 빌드할 때마다 모든 스킬·분류·천하제일 기술·아이템·비행기를 써 보고 도감 등록을 확인하는 콘텐츠 검사, 빠진 번역을 찾는 검사 |
| `scripts/balance` | 사람처럼 날리는 가상 플레이어로 강화별 기대 거리를 재고 분석하는 도구. `bash scripts/balance/run.sh 폴더`로 다시 잰다 |
| `docs/balance` | 버전마다 잰 판의 자료와 분석 결과 |

새 적, 스킬, 풍경은 `src/config`에 항목을 더하는 방식으로 넣고, 규칙 코드는 그리기 방식을 모르게 나눠 둡니다.

### 새 콘텐츠를 넣는 곳

| 넣을 것 | 데이터 | 처음 보는 동작일 때만 |
|---|---|---|
| 스킬 | `config/skills.ts`의 `skills` | `game/skills`에 클래스 하나, `SkillRegistry`에 한 줄 |
| 분류와 빌드 스킬 | `config/groups.ts` | `game/skills/builds`에 클래스 하나, `SkillRegistry`에 한 줄 |
| 천하제일 기술 | `config/groups.ts`의 `ultimate` | `game/skills/ultimates`에 클래스 하나, `SkillRegistry`에 한 줄 |
| 적 떼의 모양 | `config/squads.ts`의 `shapes` | `game/squads/formations.ts`에 배치 함수 하나 |
| 아이템 | `config/items.ts` | `game/items/registerItems.ts`에 효과 하나 |
| 비행기 | `config/closet.ts`, 모습은 `planes.ts`와 `planeTiers.ts` | `game/abilities`에 클래스 하나, `registerAbilities`에 한 줄 |
| 코디를 얻는 규칙 | `config/closet.ts`의 `rules` | 새 종류일 때만 `game/unlocks`에 클래스를 두고 `registerUnlockRules`에 한 줄 |
| 도감 | 1탄을 낸 뒤 더하는 몬스터와 스킬은 2탄으로 나눔(퍼센트와 보상도 따로). 몬스터, 스킬, 아이템을 넣으면 저절로 들어감. 한 줄 소개는 `config/dex.ts`의 `dexLines` | 새 등록 규칙일 때만 `game/dex/registerCollectRules.ts`에 규칙 하나 |
| 문구 | `config/text.ts`와 언어마다의 `text.ts`. 데이터에 적은 문구는 언어마다의 `phrases.ts`에 한 줄. 빠지면 빌드가 멈춤 | 없음 |
| 새 언어 | `config/languages.ts`에 항목 하나와 문구 파일 둘, `config/rank.ts`의 `names.drawn`에 별명 낱말 | 없음 |
| 새 아이콘, 새 탄 모습 | `config/badges.ts`, `config/effects.ts`의 `shots` | `game/view/badgeArts.ts`, `game/stage/figures`에 그림 하나와 `figures.ts`에 한 줄 |
