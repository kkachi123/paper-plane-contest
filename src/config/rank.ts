/** 별명을 뽑는 낱말 묶음 */
export interface NameWords {
  first: readonly string[];
  second: readonly string[];
}

/** 랭킹의 수치와 별명에 쓰는 낱말. check와 names는 서버 규칙(server/firestore.rules)에도 들어가므로, 고치면 서버에도 다시 올린다. */
export const rank = {
  /** 보여 줄 순위의 수 */
  top: 30,
  /** 받아 온 순위를 다시 쓰는 시간(초). 자꾸 열어도 서버에 묻지 않게 한다 */
  freshSec: 60,
  /** 서버가 받아 주는 기록. 가장 빠르게 난 판의 평균이 초속 59m라, 정상인 기록이 걸리지 않게 여유를 둔다 */
  check: {
    /** 평균 초속(m)의 한계 */
    fastest: 80,
    /** 막 던졌을 때 빠르게 나아가는 만큼 봐주는 거리(m) */
    freeMeters: 500,
    /** 한 판에 갈 수 있는 거리(m)의 한계 */
    farthest: 100_000,
    /** 지난 기록을 올린 뒤 흐른 시간보다 비행 시간이 이만큼(초)까지 길어도 봐준다 */
    lateSec: 120,
  },
  /** 별명을 바꾸고 나서 또 바꿀 수 있을 때까지(일) */
  renameDays: 7,
  /** 뽑아 주는 별명: 앞말 + 뒷말 + 두 자리 숫자. 띄어쓰기로 나누므로 낱말 안에는 넣지 않는다 */
  names: {
    /** 직접 쓰는 별명의 글자 수. 한글, 영어, 숫자만 받는다 */
    typed: { min: 2, max: 8 },
    /** 언어마다 뽑는 낱말. 새 언어를 더하면 여기에도 넣는다. 다른 언어로 뽑은 별명도 서버가 받아 준다 */
    drawn: {
      ko: {
        first: ['용감한', '졸린', '신난', '씩씩한', '엉뚱한', '재빠른', '조용한', '배고픈', '느긋한', '수줍은', '똑똑한', '튼튼한', '명랑한', '든든한', '날쌘', '반가운', '포근한', '상냥한', '당당한', '설레는', '행복한', '말랑한', '반짝이는', '춤추는', '노래하는', '달리는', '하품하는', '웃는', '꿈꾸는', '산책하는', '부지런한', '다정한', '활기찬', '폭신한', '동그란', '새콤한', '달콤한', '바삭한', '전설의', '번개손'],
        second: ['고양이', '강아지', '부엉이', '펭귄', '거북이', '호랑이', '다람쥐', '토끼', '사자', '코알라', '판다', '수달', '고래', '돌고래', '너구리', '여우', '사슴', '참새', '오리', '앵무새', '고슴도치', '햄스터', '알파카', '기린', '코끼리', '두더지', '떡볶이', '붕어빵', '만두', '김밥', '호떡', '식빵', '감자', '고구마', '옥수수', '딸기', '수박', '단팥빵', '솜사탕', '도시락'],
      },
      en: {
        first: ['Brave', 'Sleepy', 'Excited', 'Gallant', 'Quirky', 'Speedy', 'Quiet', 'Hungry', 'Relaxed', 'Shy', 'Clever', 'Sturdy', 'Cheery', 'Trusty', 'Nimble', 'Friendly', 'Cozy', 'Gentle', 'Proud', 'Eager', 'Happy', 'Squishy', 'Sparkly', 'Dancing', 'Singing', 'Running', 'Yawning', 'Smiling', 'Dreamy', 'Roaming', 'Busy', 'Kind', 'Lively', 'Fluffy', 'Round', 'Zesty', 'Sweet', 'Crispy', 'Mighty', 'Turbo'],
        second: ['Cat', 'Puppy', 'Owl', 'Penguin', 'Turtle', 'Tiger', 'Squirrel', 'Rabbit', 'Lion', 'Koala', 'Panda', 'Otter', 'Whale', 'Dolphin', 'Raccoon', 'Fox', 'Deer', 'Sparrow', 'Duck', 'Parrot', 'Hedgehog', 'Hamster', 'Alpaca', 'Giraffe', 'Elephant', 'Mole', 'Taco', 'Donut', 'Dumpling', 'Pizza', 'Pancake', 'Toast', 'Potato', 'Pretzel', 'Popcorn', 'Berry', 'Melon', 'Bagel', 'Cookie', 'Waffle'],
      },
    } as Readonly<Record<string, NameWords>>,
  },
  /** 1, 2, 3위 동그라미의 색 */
  medals: ['#ffcf3f', '#c9d3de', '#e0a06a'],
};

export type RankDef = typeof rank;
