import type { EnemyRole } from './types.js';

/** 등록되는 규칙 하나. 판단은 game/dex에 kind별로 있다. */
export interface CollectRuleDef {
  kind: string;
  params: Record<string, number>;
}

/** 도감의 책 */
export type DexBookId = 'monster' | 'skill' | 'item';

/** 책장의 칸 하나. 도감 한 탄이 한 칸이다 */
export interface DexVolumeDef {
  name: string;
  /** 왼쪽부터 꽂는 순서 */
  books: readonly DexBookId[];
}

/** 책장의 칸들. 위에서부터 놓는다. 1탄을 낸 뒤 더하는 것은 다음 칸에 넣는다. 한 칸뿐이면 이름은 보이지 않는다 */
export const dexVolumes: readonly DexVolumeDef[] = [{ name: '1탄', books: ['monster', 'skill', 'item'] }];
export const dexBooks: readonly DexBookId[] = dexVolumes.flatMap((v) => v.books);

/** 도감에 들어가는 것의 종류. 적은 역할로 나눈다: 자주 만날수록 등록될 확률이 낮다 */
export type DexSort = EnemyRole | 'boss' | 'skill' | 'item';

/** chance는 잡을 때마다 등록될 확률, sure는 이만큼 잡으면 반드시 등록되는 수 */
const lucky = (chance: number, sure: number): CollectRuleDef => ({ kind: 'lucky', params: { chance, sure } });
const first: CollectRuleDef = { kind: 'first', params: {} };

/** 강화하며 날면 모두 모으는 데 비행 시간으로 약 6시간이다(scripts/balance의 가상 플레이어로 잰 처치 수 기준) */
export const dexRules: Record<DexSort, CollectRuleDef> = {
  rusher: lucky(0.005, 300),
  weaver: lucky(0.005, 300),
  gunner: lucky(0.02, 80),
  boss: lucky(0.02, 70),
  skill: first,
  item: first,
};

/**
 * 한 줄 소개. 키는 '종류:id'. 몬스터, 스킬, 아이템을 새로 넣으면 여기에도 한 줄을 적는다(빠지면 빌드할 때 알려 준다).
 * 설명 칸의 한 줄에 들어가게 20자 안팎으로 쓴다.
 */
export const dexLines: Readonly<Record<string, string>> = {
  'monster:shuttlecock': '라켓을 잃어버리고 떠도는 중',
  'monster:dodgeball': '맞히기만 하고 맞아 본 적은 없음',
  'monster:gourd': '터지는 날만 기다려 온 박',
  'monster:vaultBoss': '8단까지 넘어야 인정해 주는 대장',
  'monster:scarab': '굴리던 공은 어디 두고 왔을까',
  'monster:cobra': '피리 소리보다 비행기가 더 좋음',
  'monster:mummyCat': '붕대가 풀려도 귀찮아서 그냥 둠',
  'monster:pharaohCat': '3천 년째 낮잠을 방해받은 왕',
  'monster:ladybug': '등의 점을 세어 주면 좋아함',
  'monster:bee': '꽃보다 비행기가 더 궁금한 꿀벌',
  'monster:dandelion': '한 번 불면 온 들판에 씨앗이 날림',
  'monster:queenBee': '꿀 한 방울도 나눠 주지 않는 여왕',
  'monster:baguette': '갓 구워서 겉이 아주 단단함',
  'monster:macaron': '색깔마다 맛이 다르다고 주장함',
  'monster:coffee': '한 잔 마시면 밤새 날 수 있음',
  'monster:bulldogBaker': '새벽 네 시에 일어나는 부지런한 셰프',
  'monster:pinecone': '숲에서 가장 자주 떨어지는 것',
  'monster:squirrel': '도토리를 어디 묻었는지 잊어버림',
  'monster:owl': '눈을 뜨고 자는 것 같기도 함',
  'monster:owlKing': '밤을 새워서 눈 밑이 까만 숲의 왕',
  'monster:dumpling': '속이 꽉 차서 생각보다 무거움',
  'monster:kite': '줄이 끊어져 자유를 얻은 연',
  'monster:cracker': '작은 불씨에도 깜짝 놀람',
  'monster:pandaMaster': '대나무 한 그루로 백 명을 이긴 고수',
  'monster:flyingFish': '바다보다 하늘이 더 편한 물고기',
  'monster:gull': '손에 든 과자를 절대 놓치지 않음',
  'monster:puffer': '화나면 두 배로 부풀어 오름',
  'monster:octopus': '다리가 여덟이라 박수도 네 번씩',
  'monster:parrot': '들은 말은 꼭 두 번씩 따라 함',
  'monster:boomerang': '던진 사람을 아직도 찾는 중',
  'monster:koala': '하루 스무 시간을 자고 지금 깸',
  'monster:kangarooBoxer': '주머니에 글러브가 하나 더 있음',
  'monster:snowball': '구를수록 자신감이 커짐',
  'monster:penguin': '날고 싶다는 꿈을 이룬 펭귄',
  'monster:snowman': '봄이 온다는 말을 가장 무서워함',
  'monster:snowmanKing': '코가 당근인지 물으면 화냄',
  'monster:taxi': '하늘길에는 막히는 일이 없음',
  'monster:donut': '가운데 구멍으로 앞을 봄',
  'monster:hotdog': '케첩파와 겨자파가 늘 다툼',
  'monster:raccoonBoss': '뒷골목 간식은 모두 이 대장의 것',
  'monster:meteor': '소원을 빌기엔 조금 뜨거움',
  'monster:ufo': '길을 물어보려고 내려온 손님',
  'monster:satellite': '아직도 신호를 기다리는 중',
  'monster:mothership': '지구의 종이비행기를 연구하러 옴',
  'monster:fishBread': '머리부터 먹을지 꼬리부터 먹을지',
  'monster:magpie': '울면 반가운 손님이 온다고 함',
  'monster:riceCakeCup': '맵지만 자꾸 손이 가는 한 컵',
  'monster:haetae': '서울의 하늘을 지켜 온 수호신',

  'skill:power': '종이를 꾹꾹 눌러 접으면 더 아프다',
  'skill:rapid': '손보다 빠르게, 쉴 틈 없이 쏜다',
  'skill:heavy': '종이를 뭉치면 돌처럼 단단해진다',
  'skill:pierce': '뾰족하게 접어 뒤의 적까지 뚫는다',
  'skill:split': '하나를 맞히면 둘이 되어 흩어진다',
  'skill:ricochet': '한 번 맞힌 걸로는 만족하지 못한다',
  'skill:ice': '맞은 적은 추워서 느릿느릿해진다',
  'skill:lightning': '가까이 온 적에게 번쩍 내리친다',
  'skill:tornado': '느리지만 지나간 자리는 엉망이 된다',
  'skill:hail': '우산이 없는 적에게 특히 아프다',
  'skill:rainCloud': '앞에 떠서 적에게만 비를 뿌린다',
  'skill:orbit': '비행기 곁을 떠나지 않는 구슬 친구',
  'skill:homing': '한번 정한 상대는 끝까지 쫓아간다',
  'skill:boomerang': '던지면 꼭 돌아오니 잃어버릴 일이 없다',
  'skill:paperBlade': '종이에 베이면 정말로 아프다',
  'skill:waterBalloon': '적이 몰린 곳에 던져야 제맛이다',
  'skill:shot.build': '한 놈만 끝까지 노리는 명사수의 길',
  'skill:weather.build': '눈보라와 벼락이 한꺼번에 몰아친다',
  'skill:gear.build': '곁을 돌던 구체가 미사일로 변한다',
  'skill:shot.ultimate': '온 운동장의 종이비행기가 날아오른다',
  'skill:weather.ultimate': '하늘이 얼어붙고 벼락이 쏟아진다',
  'skill:gear.ultimate': '세상에서 가장 큰 종이 한 장을 접었다',

  'item:boost': '3초 동안은 아무도 막을 수 없다',
  'item:shield': '종이지만 한 번은 대신 맞아 준다',
  'item:firework': '펑! 한 발로 하늘이 깨끗해진다',
  'item:twins': '똑같은 비행기 둘이 함께 싸운다',
  'item:clock': '나만 빼고 모두 느려진다',
  'item:bandage': '붙이면 하트 하나가 돌아온다',
};
