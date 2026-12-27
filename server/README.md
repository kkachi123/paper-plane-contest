# 랭킹 서버

Firebase의 무료 요금제(Spark)에 있는 익명 로그인과 Firestore를 씁니다. 따로 돌리는 서버 프로그램은 없고, 무엇을 받아 줄지는 `firestore.rules`가 정합니다.

| 칸 | 내용 |
|---|---|
| `ranks/{계정 번호}` | 별명, 거리, 비행 시간, 비행기 모형, 올린 시각 |
| `names/{별명}` | 그 별명을 쓰는 계정 번호. 겹치는 별명을 막는다 |

`firestore.rules`는 `src/config/rank.ts`로 만든 파일입니다(`npm run build:docs`). 수치나 별명 낱말을 고쳤으면 새로 만든 내용을 Firebase 콘솔의 규칙에 다시 붙여 넣습니다.

## 여는 순서

1. Firebase 콘솔에서 프로젝트를 만든다.
2. Authentication에서 익명 로그인을 켠다.
3. Firestore Database를 프로덕션 모드로 만들고, 규칙에 `firestore.rules`의 내용을 붙여 넣고 게시한다.
4. 프로젝트 설정에서 웹 앱을 하나 더하고, 나오는 `projectId`와 `apiKey`를 `src/config/rank.ts`의 `server`에 적는다. 앱에 들어가는 공개 값이라 비밀이 아니다. 비워 두면 랭킹 없이 열린다.
