# 행동 패턴 구조도

몬스터와 보스의 행동은 모두 상태 기계(FSM)입니다. 행동 트리는 쓰지 않습니다. 이동과 공격은 따로 돌아가는 상태 기계라서, 보스는 돌진하는 동안에도 쏩니다.

유니티에서는 이동이 MovePattern, 공격이 EnemyArsenal과 EnemyGun입니다([구조도](architecture.md)의 ①과 ⑤). 이 문서는 게임 설정을 읽어 만들므로 수치가 게임과 같습니다(`npm run build:docs`).

## 모든 적의 공통 흐름

```mermaid
stateDiagram-v2
direction TB
state "행동<br/>이동과 공격이 함께 돌아감" as act
state "처치<br/>경험치와 골드를 줌" as dead
state "퇴장<br/>보상 없음" as gone
[*] --> act : 화면 위에서 등장
act --> dead : 체력 0
act --> gone : 화면 아래로 나감
act --> gone : 비행기와 부딪힘(일반만)
dead --> [*]
gone --> [*]
```

엘리트와 보스는 부딪혀도 사라지지 않습니다.

## 공격 하나의 흐름

```mermaid
stateDiagram-v2
direction TB
state "첫 준비" as ready
state "기운 모으기<br/>쏘기 전 0.45초" as gather
state "발사" as fire
state "연사 사이" as gap
state "쉬기" as rest
[*] --> ready
ready --> gather
gather --> fire : 다 모음
fire --> gap : 연사가 남음
gap --> fire
fire --> rest : 연사 끝
rest --> gather
```

발사 간격이 0.9초보다 짧은 공격은 기운 모으기 없이 계속 쏩니다(고장 난 위성, 왕문어와 외계 모선의 일부 공격).

## 일반 몬스터

| 맵 | 몬스터 | 역할 | 이동 | 공격 | 탄 |
| --- | --- | --- | --- | --- | --- |
| 운동장 | 비둘기 | 돌격 | 직진 | 몸통만 | 없음 |
| 운동장 | 피구공 | 변칙 | 튕기기 | 몸통만 | 없음 |
| 운동장 | 심술 먹구름 | 사격 | 버티기 | 비행기를 향해 1발, 1.7초마다 | 번개 |
| 이집트 | 쇠똥구리 | 돌격 | 낙하 | 몸통만 | 없음 |
| 이집트 | 날개 코브라 | 변칙 | 지그재그 | 몸통만 | 없음 |
| 이집트 | 미라 고양이 | 사격 | 버티기 | 부채꼴 2발(20°), 2.1초마다 | 붕대 |
| 들판 | 무당벌레 | 돌격 | 쫓기 | 몸통만 | 없음 |
| 들판 | 꿀벌 | 변칙 | 지그재그 | 몸통만 | 없음 |
| 들판 | 민들레 | 사격 | 버티기 | 부채꼴 3발(44°), 2.4초마다 | 홀씨 |
| 파리 | 바게트 | 돌격 | 낙하 | 몸통만 | 없음 |
| 파리 | 마카롱 | 변칙 | 튕기기 | 몸통만 | 없음 |
| 파리 | 커피잔 | 사격 | 버티기 | 부채꼴 3발(34°), 2번 연달아, 2.9초마다 | 커피 방울 |
| 달밤의 숲 | 솔방울 | 돌격 | 낙하 | 몸통만 | 없음 |
| 달밤의 숲 | 날다람쥐 | 변칙 | 쫓기 | 몸통만 | 없음 |
| 달밤의 숲 | 부엉이 | 사격 | 버티기 | 비행기를 향해 1발, 3번 연달아, 2.6초마다 | 도토리 |
| 만리장성 | 만두 | 돌격 | 쫓기 | 몸통만 | 없음 |
| 만리장성 | 연 | 변칙 | 지그재그 | 몸통만 | 없음 |
| 만리장성 | 폭죽 상자 | 사격 | 버티기 | 사방 6발, 매번 30° 돌림, 2.3초마다 | 불꽃 |
| 비바람 바다 | 날치 | 돌격 | 튕기기 | 몸통만 | 없음 |
| 비바람 바다 | 갈매기 | 변칙 | 지그재그 | 몸통만 | 없음 |
| 비바람 바다 | 복어 | 사격 | 버티기 | 사방 8발, 매번 22° 돌림, 2.7초마다 | 가시 |
| 호주 | 앵무새 | 돌격 | 낙하 | 몸통만 | 없음 |
| 호주 | 부메랑 | 변칙 | 지그재그 | 몸통만 | 없음 |
| 호주 | 코알라 | 사격 | 버티기 | 부채꼴 3발(46°), 2번 연달아, 2.5초마다 | 유칼립투스 잎 |
| 눈 내리는 설산 | 눈덩이 | 돌격 | 낙하 | 몸통만 | 없음 |
| 눈 내리는 설산 | 펭귄 | 변칙 | 튕기기 | 몸통만 | 없음 |
| 눈 내리는 설산 | 눈사람 | 사격 | 버티기 | 부채꼴 2발(26°), 2번 연달아, 2.5초마다 | 눈뭉치 |
| 뉴욕 | 노란 택시 | 돌격 | 낙하 | 몸통만 | 없음 |
| 뉴욕 | 도넛 | 변칙 | 튕기기 | 몸통만 | 없음 |
| 뉴욕 | 핫도그 | 사격 | 버티기 | 부채꼴 2발(18°), 4번 연달아, 2.5초마다 | 머스터드 |
| 우주 | 운석 | 돌격 | 낙하 | 몸통만 | 없음 |
| 우주 | 비행접시 | 변칙 | 옆으로 튀기 | 몸통만 | 없음 |
| 우주 | 고장 난 위성 | 사격 | 버티기 | 사방 3발, 매번 23° 돌림, 0.55초마다 | 나사 |
| 서울 | 붕어빵 | 돌격 | 튕기기 | 몸통만 | 없음 |
| 서울 | 까치 | 변칙 | 옆으로 튀기 | 몸통만 | 없음 |
| 서울 | 떡볶이 | 사격 | 버티기 | 부채꼴 4발(60°), 1.5초마다 | 떡 |

### 직진: 비둘기

```mermaid
stateDiagram-v2
direction TB
state "곧게 내려오기" as go
[*] --> go
go --> [*] : 화면 아래로 나감
```

### 튕기기: 피구공, 마카롱, 날치, 펭귄, 도넛, 붕어빵

```mermaid
stateDiagram-v2
direction TB
state "왼쪽 아래로" as left
state "오른쪽 아래로" as right
state "넓은 쪽 고르기" as side
[*] --> side
side --> left
side --> right
left --> right : 왼쪽 벽에 닿음
right --> left : 오른쪽 벽에 닿음
left --> [*] : 화면 아래로 나감
right --> [*] : 화면 아래로 나감
```

### 버티기: 심술 먹구름, 미라 고양이, 민들레, 커피잔, 부엉이, 폭죽 상자, 복어, 코알라, 눈사람, 핫도그, 고장 난 위성, 떡볶이

```mermaid
stateDiagram-v2
direction TB
state "내려오기" as enter
state "버티기<br/>좌우 18px로 흔들림" as hold
[*] --> enter
enter --> hold : 정해진 높이에 닿음
```

### 낙하: 쇠똥구리, 바게트, 솔방울, 앵무새, 눈덩이, 노란 택시, 운석

```mermaid
stateDiagram-v2
direction TB
state "내려오기" as enter
state "멈춰서 부르르 떨기" as shake
state "점점 빠르게 떨어지기" as fall
[*] --> enter
enter --> shake : 정해진 높이에 닿음
shake --> fall : 기다린 시간이 끝남
fall --> [*] : 화면 아래로 나감
```

### 지그재그: 날개 코브라, 꿀벌, 연, 갈매기, 부메랑

```mermaid
stateDiagram-v2
direction TB
state "물결치며 내려오기" as wave
[*] --> wave
wave --> [*] : 화면 아래로 나감
```

### 쫓기: 무당벌레, 날다람쥐, 만두

```mermaid
stateDiagram-v2
direction TB
state "비행기 쪽으로 옆걸음치며 내려오기" as chase
state "곧게 내려오기" as pass
[*] --> chase
chase --> pass : 비행기보다 아래로 내려감
pass --> [*] : 화면 아래로 나감
```

### 옆으로 튀기: 비행접시, 까치

```mermaid
stateDiagram-v2
direction TB
state "내려오기" as down
state "옆으로 휙 옮기기" as dash
[*] --> down
down --> dash : 0.9초마다
dash --> down : 목표 자리에 닿음(다음에는 반대쪽)
down --> [*] : 화면 아래로 나감
```

## 엘리트

지금 맵의 몬스터를 키우고, 아래로 지나가지 않는 이동으로 바꾼 것입니다.

### 돌진형: 돌격, 변칙 몬스터의 엘리트

```mermaid
stateDiagram-v2
direction TB
state "내려오기" as enter
state "버티기<br/>좌우 70px로 흔들림" as hold
[*] --> enter
enter --> hold : 정해진 높이에 닿음
state "예고<br/>지나갈 자리에 화살표 띠" as windup
state "돌진<br/>알린 자리로만 지나감" as charge
state "제자리로 돌아가기" as back
hold --> windup : 2.2초 버팀
windup --> charge : 1초 지남
charge --> back : 띠 끝에 닿음
back --> hold : 제자리에 닿음
```

쏘지 않습니다. 체력은 5배입니다.

### 사격형: 사격 몬스터의 엘리트

```mermaid
stateDiagram-v2
direction TB
state "내려오기" as enter
state "버티기<br/>좌우 50px로 흔들림" as hold
[*] --> enter
enter --> hold : 정해진 높이에 닿음
```

공격은 바탕 몬스터의 것을 그대로 씁니다. 체력은 5배입니다.

## 보스

### 보스전의 흐름

```mermaid
stateDiagram-v2
direction TB
state "비행<br/>거리가 늘어남" as cruise
state "등장 예고<br/>거리 멈춤, 새 적 없음" as warn
state "보스전" as fight
[*] --> cruise
cruise --> warn : 맵 끝에 닿음
warn --> fight : 1.6초 지남
fight --> cruise : 보스 처치, 다음 맵으로
```

### 멀리 갈수록 더해지는 것

맵 6곳을 지날 때마다 한 단계씩 오릅니다. 처음에 만나는 쉬운 맵(운동장, 이집트, 들판)은 2단계부터 적이 1.5배 빠르게 움직이고 1.25배 자주 쏩니다.

| 단계 | 적의 탄 빠르기 | 발사 빈도 | 돌진 빈도 | 맵 끝의 보스 | 보스의 새 공격 |
| --- | --- | --- | --- | --- | --- |
| 1단계 | 1배 | 1배 | 1배 | 1마리 | 안 씀 |
| 2단계 | 1.15배 | 1.1배 | 1.3배 | 1마리 | 씀 |
| 3단계 | 1.25배 | 1.2배 | 1.5배 | 2마리 | 씀 |
| 4단계부터 | 단계마다 +0.1배, 최대 1.6배 | 단계마다 +0.1배, 최대 1.6배 | 단계마다 +0.2배, 최대 2.2배 | 2마리 | 씀 |

보스가 둘이면 그 맵의 보스와 앞 맵의 보스가 함께 나오고, 겹치지 않게 덜 흔들리며 발사 빈도는 0.75배로 줄어듭니다. 맞았을 때의 피해는 언제나 1입니다.

### 운동장: 비둘기 대왕

탄: 깃털

```mermaid
stateDiagram-v2
direction TB
state "비둘기 대왕" as boss {
state "이동" as moving {
state "내려오기" as enter
state "버티기<br/>좌우 90px로 흔들림" as hold
[*] --> enter
enter --> hold : 정해진 높이에 닿음
state "예고<br/>지나갈 자리에 화살표 띠" as windup
state "돌진<br/>알린 자리로만 지나감" as charge
state "제자리로 돌아가기" as back
hold --> windup : 4.5초 버팀
windup --> charge : 1초 지남
charge --> back : 띠 끝에 닿음
back --> hold : 제자리에 닿음
}
--
state "공격" as attacking {
state "공격 1<br/>부채꼴 3발(40°)<br/>1.5초마다" as gun0
state "공격 2<br/>비행기를 향해 1발, 4번 연달아<br/>2초마다" as gun1
state "새 공격(2단계부터)<br/>가로로 늘어선 막 11칸 중 4칸이 빔, 빈 곳이 옮겨 감<br/>1.5초마다" as late0
[*] --> gun0 : 1단계
[*] --> late0 : 2단계부터
gun0 --> gun1 : 4.2초
gun1 --> gun0 : 1단계
gun1 --> late0 : 2단계부터
late0 --> gun0 : 4.2초
}
--
state "기분" as mood {
state "보통" as calm
state "분노<br/>공격과 전환이 1.45배 빠름" as rage
[*] --> calm
calm --> rage : 체력 40% 아래
}
}
```

### 이집트: 파라오 고양이

탄: 모래, 붕대

```mermaid
stateDiagram-v2
direction TB
state "파라오 고양이" as boss {
state "이동" as moving {
state "내려오기" as enter
state "버티기<br/>좌우 85px로 흔들림" as hold
[*] --> enter
enter --> hold : 정해진 높이에 닿음
}
--
state "공격" as attacking {
state "공격 1<br/>사방 9발, 매번 14° 돌림, 휘어 나가는 탄<br/>1.35초마다" as gun0
state "공격 2<br/>부채꼴 3발(36°), 2번 연달아<br/>2초마다" as gun1
state "새 공격(2단계부터)<br/>느린 탄과 빠른 탄이 번갈아 사방 20발, 휘어 나가는 탄<br/>1.2초마다" as late0
[*] --> gun0 : 1단계
[*] --> late0 : 2단계부터
gun0 --> gun1 : 4.2초
gun1 --> gun0 : 1단계
gun1 --> late0 : 2단계부터
late0 --> gun0 : 4.2초
}
--
state "기분" as mood {
state "보통" as calm
state "분노<br/>공격과 전환이 1.45배 빠름" as rage
[*] --> calm
calm --> rage : 체력 40% 아래
}
}
```

### 들판: 여왕벌

탄: 벌침

```mermaid
stateDiagram-v2
direction TB
state "여왕벌" as boss {
state "이동" as moving {
state "내려오기" as enter
state "버티기<br/>좌우 95px로 흔들림" as hold
[*] --> enter
enter --> hold : 정해진 높이에 닿음
}
--
state "공격" as attacking {
state "공격 1<br/>사방 10발, 매번 18° 돌림<br/>1.5초마다" as gun0
state "공격 2<br/>부채꼴 5발(70°)<br/>1.4초마다" as gun1
state "새 공격(2단계부터)<br/>느린 탄과 빠른 탄이 번갈아 사방 16발<br/>1.5초마다" as late0
[*] --> gun0 : 1단계
[*] --> late0 : 2단계부터
gun0 --> gun1 : 4.2초
gun1 --> gun0 : 1단계
gun1 --> late0 : 2단계부터
late0 --> gun0 : 4.2초
}
--
state "기분" as mood {
state "보통" as calm
state "분노<br/>공격과 전환이 1.45배 빠름" as rage
[*] --> calm
calm --> rage : 체력 40% 아래
}
}
```

### 파리: 불도그 제빵사

탄: 크루아상, 커피 방울

```mermaid
stateDiagram-v2
direction TB
state "불도그 제빵사" as boss {
state "이동" as moving {
state "내려오기" as enter
state "버티기<br/>좌우 90px로 흔들림" as hold
[*] --> enter
enter --> hold : 정해진 높이에 닿음
state "예고<br/>지나갈 자리에 화살표 띠" as windup
state "돌진<br/>알린 자리로만 지나감" as charge
state "제자리로 돌아가기" as back
hold --> windup : 4.5초 버팀
windup --> charge : 1초 지남
charge --> back : 띠 끝에 닿음
back --> hold : 제자리에 닿음
}
--
state "공격" as attacking {
state "공격 1<br/>부채꼴 4발(78°), 1.8초에 멈췄다 되돌아오는 탄<br/>1.9초마다" as gun0
state "공격 2<br/>부채꼴 5발(80°), 2번 연달아<br/>2초마다" as gun1
state "새 공격(2단계부터)<br/>부채꼴 7발(120°), 1.7초에 멈췄다 되돌아오는 탄<br/>1.7초마다" as late0
[*] --> gun0 : 1단계
[*] --> late0 : 2단계부터
gun0 --> gun1 : 4.2초
gun1 --> gun0 : 1단계
gun1 --> late0 : 2단계부터
late0 --> gun0 : 4.2초
}
--
state "기분" as mood {
state "보통" as calm
state "분노<br/>공격과 전환이 1.45배 빠름" as rage
[*] --> calm
calm --> rage : 체력 40% 아래
}
}
```

### 달밤의 숲: 밤샘 부엉이

탄: 초승달

```mermaid
stateDiagram-v2
direction TB
state "밤샘 부엉이" as boss {
state "이동" as moving {
state "내려오기" as enter
state "버티기<br/>좌우 90px로 흔들림" as hold
[*] --> enter
enter --> hold : 정해진 높이에 닿음
state "예고<br/>지나갈 자리에 화살표 띠" as windup
state "돌진<br/>알린 자리로만 지나감" as charge
state "제자리로 돌아가기" as back
hold --> windup : 4.5초 버팀
windup --> charge : 1초 지남
charge --> back : 띠 끝에 닿음
back --> hold : 제자리에 닿음
}
--
state "공격" as attacking {
state "공격 1<br/>부채꼴 2발(24°), 4번 연달아<br/>2초마다" as gun0
state "공격 2<br/>부채꼴 7발(110°)<br/>1.6초마다" as gun1
state "새 공격(2단계부터)<br/>화면 양쪽 끝에서 2발씩 비행기를 향해, 3번 연달아<br/>1.9초마다" as late0
[*] --> gun0 : 1단계
[*] --> late0 : 2단계부터
gun0 --> gun1 : 4.2초
gun1 --> gun0 : 1단계
gun1 --> late0 : 2단계부터
late0 --> gun0 : 4.2초
}
--
state "기분" as mood {
state "보통" as calm
state "분노<br/>공격과 전환이 1.45배 빠름" as rage
[*] --> calm
calm --> rage : 체력 40% 아래
}
}
```

### 만리장성: 판다 사부

탄: 폭죽, 댓잎

```mermaid
stateDiagram-v2
direction TB
state "판다 사부" as boss {
state "이동" as moving {
state "내려오기" as enter
state "버티기<br/>좌우 90px로 흔들림" as hold
[*] --> enter
enter --> hold : 정해진 높이에 닿음
}
--
state "공격" as attacking {
state "공격 1<br/>부채꼴 2발(60°), 1초 뒤 터져 8발로 퍼지는 탄<br/>1.8초마다" as gun0
state "공격 2<br/>부채꼴 3발(30°), 4번 연달아<br/>2.2초마다" as gun1
state "새 공격(2단계부터)<br/>부채꼴 3발(74°), 1초 뒤 터져 9발로 퍼지는 탄<br/>1.7초마다" as late0
[*] --> gun0 : 1단계
[*] --> late0 : 2단계부터
gun0 --> gun1 : 4.2초
gun1 --> gun0 : 1단계
gun1 --> late0 : 2단계부터
late0 --> gun0 : 4.2초
}
--
state "기분" as mood {
state "보통" as calm
state "분노<br/>공격과 전환이 1.45배 빠름" as rage
[*] --> calm
calm --> rage : 체력 40% 아래
}
}
```

### 비바람 바다: 왕문어

탄: 먹물

```mermaid
stateDiagram-v2
direction TB
state "왕문어" as boss {
state "이동" as moving {
state "내려오기" as enter
state "버티기<br/>좌우 80px로 흔들림" as hold
[*] --> enter
enter --> hold : 정해진 높이에 닿음
}
--
state "공격" as attacking {
state "공격 1<br/>사방 4발, 매번 13° 돌림<br/>0.32초마다" as gun0
state "공격 2<br/>부채꼴 5발(60°), 2번 연달아<br/>2초마다" as gun1
state "새 공격(2단계부터)<br/>서로 반대로 도는 소용돌이, 6갈래<br/>0.4초마다" as late0
[*] --> gun0 : 1단계
[*] --> late0 : 2단계부터
gun0 --> gun1 : 4.2초
gun1 --> gun0 : 1단계
gun1 --> late0 : 2단계부터
late0 --> gun0 : 4.2초
}
--
state "기분" as mood {
state "보통" as calm
state "분노<br/>공격과 전환이 1.45배 빠름" as rage
[*] --> calm
calm --> rage : 체력 40% 아래
}
}
```

### 호주: 캥거루 복서

탄: 글러브, 붉은 돌

```mermaid
stateDiagram-v2
direction TB
state "캥거루 복서" as boss {
state "이동" as moving {
state "내려오기" as enter
state "버티기<br/>좌우 90px로 흔들림" as hold
[*] --> enter
enter --> hold : 정해진 높이에 닿음
state "예고<br/>지나갈 자리에 화살표 띠" as windup
state "돌진<br/>알린 자리로만 지나감" as charge
state "제자리로 돌아가기" as back
hold --> windup : 4.5초 버팀
windup --> charge : 1초 지남
charge --> back : 띠 끝에 닿음
back --> hold : 제자리에 닿음
}
--
state "공격" as attacking {
state "공격 1<br/>부채꼴 2발(90°), 양옆 벽에 1번 튕기는 탄, 3번 연달아<br/>1.9초마다" as gun0
state "공격 2<br/>부채꼴 6발(84°), 2번 연달아<br/>2초마다" as gun1
state "새 공격(2단계부터)<br/>부채꼴 5발(150°), 양옆 벽에 1번 튕기는 탄<br/>1.15초마다" as late0
[*] --> gun0 : 1단계
[*] --> late0 : 2단계부터
gun0 --> gun1 : 4.2초
gun1 --> gun0 : 1단계
gun1 --> late0 : 2단계부터
late0 --> gun0 : 4.2초
}
--
state "기분" as mood {
state "보통" as calm
state "분노<br/>공격과 전환이 1.45배 빠름" as rage
[*] --> calm
calm --> rage : 체력 40% 아래
}
}
```

### 눈 내리는 설산: 눈사람 대장

탄: 고드름

```mermaid
stateDiagram-v2
direction TB
state "눈사람 대장" as boss {
state "이동" as moving {
state "내려오기" as enter
state "버티기<br/>좌우 90px로 흔들림" as hold
[*] --> enter
enter --> hold : 정해진 높이에 닿음
state "예고<br/>지나갈 자리에 화살표 띠" as windup
state "돌진<br/>알린 자리로만 지나감" as charge
state "제자리로 돌아가기" as back
hold --> windup : 4.5초 버팀
windup --> charge : 1초 지남
charge --> back : 띠 끝에 닿음
back --> hold : 제자리에 닿음
}
--
state "공격" as attacking {
state "공격 1<br/>사방 14발, 매번 13° 돌림<br/>1.6초마다" as gun0
state "공격 2<br/>부채꼴 3발(30°), 3번 연달아<br/>2.1초마다" as gun1
state "새 공격(2단계부터)<br/>창처럼 이어진 5발이 3갈래<br/>1.6초마다" as late0
[*] --> gun0 : 1단계
[*] --> late0 : 2단계부터
gun0 --> gun1 : 4.2초
gun1 --> gun0 : 1단계
gun1 --> late0 : 2단계부터
late0 --> gun0 : 4.2초
}
--
state "기분" as mood {
state "보통" as calm
state "분노<br/>공격과 전환이 1.45배 빠름" as rage
[*] --> calm
calm --> rage : 체력 40% 아래
}
}
```

### 뉴욕: 너구리 대장

탄: 신호등, 쓰레기통 뚜껑

```mermaid
stateDiagram-v2
direction TB
state "너구리 대장" as boss {
state "이동" as moving {
state "내려오기" as enter
state "버티기<br/>좌우 95px로 흔들림" as hold
[*] --> enter
enter --> hold : 정해진 높이에 닿음
}
--
state "공격" as attacking {
state "공격 1<br/>부채꼴 7발(120°), 0.7초 날고 0.6초 멈췄다가 1.5배로 다시 출발하는 탄, 2번 연달아<br/>2.1초마다" as gun0
state "공격 2<br/>부채꼴 3발(34°), 4번 연달아<br/>2.1초마다" as gun1
state "새 공격(2단계부터)<br/>사방 14발, 매번 13° 돌림, 0.7초 날고 0.6초 멈췄다가 1.5배로 다시 출발하는 탄<br/>1.4초마다" as late0
[*] --> gun0 : 1단계
[*] --> late0 : 2단계부터
gun0 --> gun1 : 4.2초
gun1 --> gun0 : 1단계
gun1 --> late0 : 2단계부터
late0 --> gun0 : 4.2초
}
--
state "기분" as mood {
state "보통" as calm
state "분노<br/>공격과 전환이 1.45배 빠름" as rage
[*] --> calm
calm --> rage : 체력 40% 아래
}
}
```

### 우주: 외계 모선

탄: 플라스마

```mermaid
stateDiagram-v2
direction TB
state "외계 모선" as boss {
state "이동" as moving {
state "내려오기" as enter
state "버티기<br/>좌우 80px로 흔들림" as hold
[*] --> enter
enter --> hold : 정해진 높이에 닿음
}
--
state "공격" as attacking {
state "공격 1<br/>사방 5발, 매번 11° 돌림<br/>0.3초마다" as gun0
state "공격 2<br/>부채꼴 9발(130°)<br/>1.4초마다" as gun1
state "공격 3<br/>사방 3발, 매번 17° 거꾸로 돌림<br/>0.24초마다" as gun2
state "새 공격(2단계부터)<br/>3발씩 아래쪽을 좌우로 쓸기<br/>0.17초마다" as late0
[*] --> gun0 : 1단계
[*] --> late0 : 2단계부터
gun0 --> gun1 : 4.2초
gun1 --> gun2 : 4.2초
gun2 --> gun0 : 1단계
gun2 --> late0 : 2단계부터
late0 --> gun0 : 4.2초
}
--
state "기분" as mood {
state "보통" as calm
state "분노<br/>공격과 전환이 1.45배 빠름" as rage
[*] --> calm
calm --> rage : 체력 40% 아래
}
}
```

### 서울: 해태

탄: 도깨비불, 기와

```mermaid
stateDiagram-v2
direction TB
state "해태" as boss {
state "이동" as moving {
state "내려오기" as enter
state "버티기<br/>좌우 90px로 흔들림" as hold
[*] --> enter
enter --> hold : 정해진 높이에 닿음
state "예고<br/>지나갈 자리에 화살표 띠" as windup
state "돌진<br/>알린 자리로만 지나감" as charge
state "제자리로 돌아가기" as back
hold --> windup : 4.5초 버팀
windup --> charge : 1초 지남
charge --> back : 띠 끝에 닿음
back --> hold : 제자리에 닿음
}
--
state "공격" as attacking {
state "공격 1<br/>부채꼴 3발(110°), 1초 동안 비행기 쪽으로 휘는 탄, 2번 연달아<br/>1.9초마다" as gun0
state "공격 2<br/>사방 6발, 매번 11° 돌림<br/>0.42초마다" as gun1
state "새 공격(2단계부터)<br/>부채꼴 5발(130°), 1초 동안 비행기 쪽으로 휘는 탄<br/>1.1초마다" as late0
[*] --> gun0 : 1단계
[*] --> late0 : 2단계부터
gun0 --> gun1 : 4.2초
gun1 --> gun0 : 1단계
gun1 --> late0 : 2단계부터
late0 --> gun0 : 4.2초
}
--
state "기분" as mood {
state "보통" as calm
state "분노<br/>공격과 전환이 1.45배 빠름" as rage
[*] --> calm
calm --> rage : 체력 40% 아래
}
}
```
