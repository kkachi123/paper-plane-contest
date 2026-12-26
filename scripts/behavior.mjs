// 행동 패턴 문서(docs/behavior.md)를 게임 설정에서 만든다. 수치와 출연표는 설정을 읽으므로 문서가 게임과 어긋나지 않는다.
// 이동 방식을 새로 만들면 moves에, 공격 모양을 새로 만들면 volley에 설명을 하나 더한다.
import { writeFileSync } from 'node:fs';
import { join } from 'node:path';

const root = new URL('..', import.meta.url).pathname;
const load = (f) => import(join(root, 'dist/js/config', f));
const { createConfig } = await load('index.js');
const { biomes } = await load('scenery.js');
const { enemies, elites, encounters, boss: rule, enemyFire, heat } = createConfig();

const chart = (...lines) => ['```mermaid', 'stateDiagram-v2', 'direction TB', ...lines, '```'].join('\n');
const table = (head, rows) => [head, head.map(() => '---'), ...rows].map((r) => `| ${r.join(' | ')} |`).join('\n');
const state = (id, ...text) => `state "${text.join('<br/>')}" as ${id}`;

/** 이동 방식마다 이름과 전이도. 지나가는 적은 화면 아래로 나가고, 버티는 적은 쓰러뜨려야 사라진다. */
const settle = (p) => [state('enter', '내려오기'), state('hold', '버티기', `좌우 ${p.sway}px로 흔들림`), '[*] --> enter', 'enter --> hold : 정해진 높이에 닿음'];
const moves = {
  straightDown: { name: '직진', chart: () => [state('go', '곧게 내려오기'), '[*] --> go', 'go --> [*] : 화면 아래로 나감'] },
  bounce: { name: '튕기기', chart: () => [state('left', '왼쪽 아래로'), state('right', '오른쪽 아래로'), state('side', '넓은 쪽 고르기'), '[*] --> side', 'side --> left', 'side --> right', 'left --> right : 왼쪽 벽에 닿음', 'right --> left : 오른쪽 벽에 닿음', 'left --> [*] : 화면 아래로 나감', 'right --> [*] : 화면 아래로 나감'] },
  chase: { name: '쫓기', chart: () => [state('chase', '비행기 쪽으로 옆걸음치며 내려오기'), state('pass', '곧게 내려오기'), '[*] --> chase', 'chase --> pass : 비행기보다 아래로 내려감', 'pass --> [*] : 화면 아래로 나감'] },
  zigzag: { name: '지그재그', chart: () => [state('wave', '물결치며 내려오기'), '[*] --> wave', 'wave --> [*] : 화면 아래로 나감'] },
  plunge: { name: '낙하', chart: () => [state('enter', '내려오기'), state('shake', '멈춰서 부르르 떨기'), state('fall', '점점 빠르게 떨어지기'), '[*] --> enter', 'enter --> shake : 정해진 높이에 닿음', 'shake --> fall : 기다린 시간이 끝남', 'fall --> [*] : 화면 아래로 나감'] },
  hop: { name: '옆으로 튀기', chart: (p) => [state('down', '내려오기'), state('dash', '옆으로 휙 옮기기'), '[*] --> down', `down --> dash : ${p.everySec}초마다`, 'dash --> down : 목표 자리에 닿음(다음에는 반대쪽)', 'down --> [*] : 화면 아래로 나감'] },
  hold: { name: '버티기', chart: settle },
  holdCharge: {
    name: '버티다 돌진',
    chart: (p) => [
      ...settle(p),
      state('windup', '예고', '지나갈 자리에 화살표 띠'), state('charge', '돌진', '알린 자리로만 지나감'), state('back', '제자리로 돌아가기'),
      `hold --> windup : ${p.chargeEverySec}초 버팀`, `windup --> charge : ${p.windupSec}초 지남`, 'charge --> back : 띠 끝에 닿음', 'back --> hold : 제자리에 닿음',
    ],
  },
};
const move = (id) => moves[id] ?? fail(`이동 방식 '${id}'`);

const volley = {
  fan: (p) => (p.count === 1 ? '비행기를 향해 1발' : `부채꼴 ${p.count}발(${p.spreadDeg}°)`),
  ring: (p) => `사방 ${p.count}발, 매번 ${Math.abs(p.turnDeg)}° ${p.turnDeg < 0 ? '거꾸로 ' : ''}돌림`,
  curtain: (p) => `가로로 늘어선 막 ${p.count}칸 중 ${p.gap}칸이 빔, 빈 곳이 옮겨 감`,
  bloom: (p) => `느린 탄과 빠른 탄이 번갈아 사방 ${p.count}발`,
  pincer: (p) => `화면 양쪽 끝에서 ${p.count}발씩 비행기를 향해`,
  twin: (p) => `서로 반대로 도는 소용돌이, ${p.count * 2}갈래`,
  lance: (p) => `창처럼 이어진 ${p.length}발이 ${p.lines}갈래`,
  sweep: (p) => `${p.count}발씩 아래쪽을 좌우로 쓸기`,
};
const bullets = { bolt: '번개', feather: '깃털', seed: '홀씨', sting: '벌침', acorn: '도토리', moon: '초승달', spike: '가시', inkDrop: '먹물', snowball: '눈뭉치', icicle: '고드름', nut: '나사', plasma: '플라스마', eucalyptus: '유칼립투스 잎', glove: '글러브', redRock: '붉은 돌', mustard: '머스터드', trafficLight: '신호등', canLid: '쓰레기통 뚜껑', riceCake: '떡', spiritFire: '도깨비불', roofTile: '기와', bandage: '붕대', sandBall: '모래', coffeeDrop: '커피 방울', croissant: '크루아상', spark: '불꽃', rocketCracker: '폭죽', bambooLeaf: '댓잎' };
const flights = {
  swirl: () => '휘어 나가는 탄',
  bounce: (p) => `양옆 벽에 ${p.times}번 튕기는 탄`,
  stopGo: (p) => `${p.goSec}초 날고 ${p.waitSec}초 멈췄다가 ${p.boost}배로 다시 출발하는 탄`,
  chase: (p) => `${p.chaseSec}초 동안 비행기 쪽으로 휘는 탄`,
  comeback: (p) => `${p.turnSec}초에 멈췄다 되돌아오는 탄`,
  firework: (p) => `${p.fuseSec}초 뒤 터져 ${p.count}발로 퍼지는 탄`,
};
const bullet = (e) => (e.guns ? [...new Set(e.guns.map((g) => bullets[g.shape] ?? fail(`탄 '${g.shape}'`)))].join(', ') : '없음');
const attack = ({ pattern, params, flight, burst, interval }) => {
  const shape = volley[pattern] ?? fail(`공격 모양 '${pattern}'`);
  const way = flight ? `, ${(flights[flight.kind] ?? fail(`탄이 나는 법 '${flight.kind}'`))(flight.params)}` : '';
  return [shape(params) + way + (burst ? `, ${burst.count}번 연달아` : ''), `${interval}초마다`];
};
const fail = (what) => {
  throw new Error(`docs/behavior.md: ${what}의 설명이 없다. scripts/behavior.mjs에 추가한다`);
};

const spots = biomes.map((b) => ({ ...b, ...encounters[b.id] }));
const again = spots.find((b) => b.again).again;
const roles = { rusher: '돌격', weaver: '변칙', gunner: '사격' };
const normals = spots.flatMap((b) => Object.keys(roles).map((role) => ({ biome: b.name, role, ...enemies[b.roles[role]] })));

/** 이동, 공격, 분노가 서로 기다리지 않고 함께 도는 보스 한 마리. */
const bossChart = (e) => {
  const late = e.lateGuns.map((g, i) => state(`late${i}`, '새 공격(2단계부터)', ...attack(g)));
  const guns = [...e.guns.map((g, i) => state(`gun${i}`, `공격 ${i + 1}`, ...attack(g))), ...late];
  const last = e.guns.length - 1;
  const next = [
    ...e.guns.slice(1).map((_, i) => `gun${i} --> gun${i + 1} : ${e.switchSec}초`),
    `gun${last} --> gun0 : 1단계`, `gun${last} --> late0 : 2단계부터`, `late0 --> gun0 : ${e.switchSec}초`,
  ];
  return chart(
    `state "${e.name}" as boss {`,
    'state "이동" as moving {', ...move(e.move).chart(e.moveParams), '}',
    '--',
    'state "공격" as attacking {', ...guns, '[*] --> gun0 : 1단계', '[*] --> late0 : 2단계부터', ...next, '}',
    '--',
    'state "기분" as mood {', state('calm', '보통'), state('rage', '분노', `공격과 전환이 ${e.rage.rate}배 빠름`), '[*] --> calm', `calm --> rage : 체력 ${e.rage.below * 100}% 아래`, '}',
    '}',
  );
};

const used = [...new Set(normals.map((e) => e.move))];
const users = (id) => normals.filter((e) => e.move === id);
const sample = (id) => users(id)[0].moveParams;
const quick = normals.filter((e) => e.guns?.some((g) => g.interval < enemyFire.chargeSec * 2)).map((e) => e.name);

const doc = [
  '# 행동 패턴 구조도',
  '몬스터와 보스의 행동은 모두 상태 기계(FSM)입니다. 행동 트리는 쓰지 않습니다. 이동과 공격은 따로 돌아가는 상태 기계라서, 보스는 돌진하는 동안에도 쏩니다.',
  '유니티에서는 이동이 MovePattern, 공격이 EnemyArsenal과 EnemyGun입니다([구조도](architecture.md)의 ①과 ⑤). 이 문서는 게임 설정을 읽어 만들므로 수치가 게임과 같습니다(`npm run build:docs`).',
  '## 모든 적의 공통 흐름',
  chart(
    state('act', '행동', '이동과 공격이 함께 돌아감'), state('dead', '처치', '경험치와 골드를 줌'), state('gone', '퇴장', '보상 없음'),
    '[*] --> act : 화면 위에서 등장', 'act --> dead : 체력 0', 'act --> gone : 화면 아래로 나감', 'act --> gone : 비행기와 부딪힘(일반만)', 'dead --> [*]', 'gone --> [*]',
  ),
  '엘리트와 보스는 부딪혀도 사라지지 않습니다.',
  '## 공격 하나의 흐름',
  chart(
    state('ready', '첫 준비'), state('gather', '기운 모으기', `쏘기 전 ${enemyFire.chargeSec}초`), state('fire', '발사'), state('gap', '연사 사이'), state('rest', '쉬기'),
    '[*] --> ready', 'ready --> gather', 'gather --> fire : 다 모음', 'fire --> gap : 연사가 남음', 'gap --> fire', 'fire --> rest : 연사 끝', 'rest --> gather',
  ),
  `발사 간격이 ${enemyFire.chargeSec * 2}초보다 짧은 공격은 기운 모으기 없이 계속 쏩니다(${quick.join(', ')}, 왕문어와 외계 모선의 일부 공격).`,
  '## 일반 몬스터',
  table(['맵', '몬스터', '역할', '이동', '공격', '탄'], normals.map((e) => [e.biome, e.name, roles[e.role], move(e.move).name, e.guns ? e.guns.map((g) => attack(g).join(', ')).join(' / ') : '몸통만', bullet(e)])),
  ...used.flatMap((id) => [`### ${move(id).name}: ${users(id).map((e) => e.name).join(', ')}`, chart(...move(id).chart(sample(id)))]),
  '## 엘리트',
  '지금 맵의 몬스터를 키우고, 아래로 지나가지 않는 이동으로 바꾼 것입니다.',
  ...[[['rusher', 'weaver'], '돌진형'], [['gunner'], '사격형']].flatMap(([from, name]) => {
    const e = elites[from[0]];
    return [
      `### ${name}: ${from.map((r) => roles[r]).join(', ')} 몬스터의 엘리트`,
      chart(...move(e.move).chart(e.moveParams)),
      from[0] === 'gunner' ? `공격은 바탕 몬스터의 것을 그대로 씁니다. 체력은 ${e.hpMul}배입니다.` : `쏘지 않습니다. 체력은 ${e.hpMul}배입니다.`,
    ];
  }),
  '## 보스',
  '### 보스전의 흐름',
  chart(
    state('cruise', '비행', '거리가 늘어남'), state('warn', '등장 예고', '거리 멈춤, 새 적 없음'), state('fight', '보스전'),
    '[*] --> cruise', 'cruise --> warn : 맵 끝에 닿음', `warn --> fight : ${rule.warnSec}초 지남`, 'fight --> cruise : 보스 처치, 다음 맵으로',
  ),
  '### 멀리 갈수록 더해지는 것',
  `맵 ${heat.everyMaps}곳을 지날 때마다 한 단계씩 오릅니다. 처음에 만나는 쉬운 맵(${spots.filter((b) => b.again).map((b) => b.name).join(', ')})은 2단계부터 적이 ${again.moveMul}배 빠르게 움직이고 ${again.fireRateMul}배 자주 쏩니다.`,
  table(['단계', '적의 탄 빠르기', '발사 빈도', '돌진 빈도', '맵 끝의 보스', '보스의 새 공격'], [
    ...heat.table.map((l, i) => [`${i + 1}단계`, `${l.bulletSpeedMul}배`, `${l.fireRateMul}배`, `${l.chargeRateMul}배`, `${l.bosses}마리`, l.lateGuns ? '씀' : '안 씀']),
    [`${heat.table.length + 1}단계부터`, ...['bulletSpeedMul', 'fireRateMul', 'chargeRateMul'].map((k) => `단계마다 +${heat.beyond[k]}배, 최대 ${heat.cap[k]}배`), `${heat.table.at(-1).bosses}마리`, '씀'],
  ]),
  `보스가 둘이면 그 맵의 보스와 앞 맵의 보스가 함께 나오고, 겹치지 않게 덜 흔들리며 발사 빈도는 ${rule.together[0].fireRateMul}배로 줄어듭니다. 맞았을 때의 피해는 언제나 1입니다.`,
  ...spots.flatMap((b) => {
    const e = enemies[b.boss];
    return [`### ${b.name}: ${e.name}`, `탄: ${bullet(e)}`, bossChart(e)];
  }),
];

writeFileSync(join(root, 'docs/behavior.md'), `${doc.join('\n\n')}\n`);
console.log(`built docs/behavior.md: ${normals.length} monsters, ${spots.length} bosses`);
