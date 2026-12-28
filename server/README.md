# 서버

Firebase의 무료 요금제(Spark)에 있는 로그인(익명, Google)과 Firestore를 씁니다. 따로 돌리는 서버 프로그램은 없고, 무엇을 받아 줄지는 `firestore.rules`가 정합니다.

| 칸 | 내용 |
|---|---|
| `ranks/{계정 번호}` | 별명, 거리, 비행 시간, 비행기 모형, 올린 시각 |
| `names/{소문자로 적은 별명}` | 그 별명을 쓰는 계정 번호. 겹치는 별명을 막는다 |
| `reports/{알려진 사람}_{알린 사람}` | 나쁜 별명이라고 알린 것. 별명, 알려진 사람의 계정 번호, 때. 콘솔에서만 본다 |
| `saves/{계정 번호}` | Google을 이은 사람의 저장. 주인만 읽고 쓴다. `rev`는 올릴 때마다 1씩 늘어, 다른 기기가 먼저 올렸는지 알려 준다 |

`firestore.rules`는 `src/config`의 `rank.ts`, `bannedWords.ts`, `cloud.ts`로 만든 파일입니다(`npm run build:docs`). 수치나 별명 낱말을 고쳤으면 새로 만든 내용을 Firebase 콘솔의 규칙에 다시 붙여 넣습니다.

## 신고된 별명 막기

Firebase 콘솔의 Firestore Database에서 합니다.

1. `reports`를 열어 별명(`name`)과 계정 번호(`target`)를 본다. 멀쩡한 이름이면 그 신고만 지운다.
2. 나쁜 이름이면 `names`에서 그 별명을 찾아 `uid`의 값을 `blocked`로 바꾼다. 아무도 다시 쓸 수 없게 된다.
3. `ranks`에서 그 계정 번호의 문서를 지운다. 순위표에서 바로 사라진다.
4. 본 신고를 지운다.

막힌 사람의 골드와 기록은 그대로이고, 다음에 랭킹을 열면 새 별명을 정하게 됩니다. 정하면 기록도 다시 올라갑니다.

## 여는 순서

1. Firebase 콘솔에서 프로젝트를 만든다.
2. Authentication의 로그인 방법에서 익명과 Google을 켠다. 오래된 익명 계정을 자동으로 지우는 설정은 켜지 않는다.
3. Firestore Database를 프로덕션 모드로 만들고, 규칙에 `firestore.rules`의 내용을 붙여 넣고 게시한다.
4. 프로젝트 설정에서 웹 앱을 하나 더하고, 나오는 `projectId`와 `apiKey`를 `src/config/cloud.ts`의 `server`에 적는다. 비워 두면 랭킹과 계정 없이 열린다.
5. Google 로그인 설정의 '웹 클라이언트 ID'를 같은 곳의 `google`에 적는다. 비워 두면 게스트로만 한다.
6. Google Cloud 콘솔의 사용자 인증 정보에서 그 웹 클라이언트에, 웹 게임의 주소를 '승인된 리디렉션 URI'로 더한다.
7. 프로젝트 설정에서 안드로이드 앱(`com.kkachi123.paperplane`)을 더하고, 앱에 서명한 열쇠의 SHA-1을 적는다. 시험용 열쇠의 것은 `keytool -list -v -keystore android/app/test.keystore`로 본다. 스토어용 열쇠를 만들면 그것도 더한다.

여기 적는 값은 모두 앱에 들어가는 공개 값이라 비밀이 아닙니다.
