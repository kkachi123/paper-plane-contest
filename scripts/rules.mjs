// 랭킹 서버의 규칙(server/firestore.rules)을 src/config의 rank.ts와 cloud.ts로 만든다. npm run build:docs가 부른다.
// 만든 파일의 내용을 Firebase 콘솔의 Firestore > 규칙에 붙여 넣는다.
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const root = new URL('..', import.meta.url).pathname;
const { rank } = await import(join(root, 'dist/js/config/rank.js'));
const { cloud } = await import(join(root, 'dist/js/config/cloud.js'));
const { bannedWords } = await import(join(root, 'dist/js/config/bannedWords.js'));
const { check, names } = rank;
const any = (list) => `(${list.join('|')})`;
if (bannedWords.some((w) => !/^[가-힣a-z]+$/.test(w))) throw new Error('쓸 수 없는 말은 한글과 영어 소문자로만 적는다');
const sets = Object.values(names.drawn);
for (const list of sets.flatMap(({ first, second }) => [first, second])) {
  if (new Set(list).size !== list.length || list.some((w) => !/^[가-힣a-zA-Z]+$/.test(w))) throw new Error('별명 낱말이 겹치거나 글자가 아닌 것이 있다');
}
/** 언어마다의 별명 모양을 잇는다. gap: 낱말 사이 */
const shapes = (of, gap) => any(sets.map(({ first, second }) => `${any(first.map(of))}${gap}${any(second.map(of))}${gap}[0-9]{2}`));
if (sets.flatMap(({ first, second }) => [...first, ...second]).some((w) => bannedWords.some((b) => w.toLowerCase().includes(b)))) throw new Error('뽑아 주는 별명에 쓸 수 없는 말이 있다');

const rules = `rules_version = '2';
// scripts/rules.mjs가 src/config의 rank.ts와 cloud.ts로 만든 파일이다. 직접 고치지 않는다.
service cloud.firestore {
  match /databases/{db}/documents {
    // 사람마다 한 칸. 누구나 보고, 자기 것만 쓴다
    match /ranks/{id} {
      allow read: if true;
      allow create: if mine(id) && fits(request.resource.data) && request.resource.data.at == request.time && fair(request.resource.data.name)
        && !('named' in request.resource.data) && holds(id, request.resource.data.name);
      // 더 멀리 간 기록만 받는다. 지난 기록을 올린 뒤 흐른 시간보다 오래 날 수는 없다
      allow update: if mine(id) && fits(request.resource.data) && request.resource.data.at == request.time
        && request.resource.data.diff(resource.data).affectedKeys().hasOnly(['meters', 'sec', 'plane', 'at'])
        && request.resource.data.meters > resource.data.meters
        && request.time >= resource.data.at + duration.value(request.resource.data.sec, 's') - duration.value(${check.lateSec}, 's');
      // 별명 바꾸기: 다른 것은 그대로 두고, 쓰던 이름 칸은 비워야 한다. 바꾸고 나서 ${rank.renameDays}일이 지나야 또 바꾼다
      allow update: if mine(id) && fair(request.resource.data.name)
        && request.resource.data.diff(resource.data).affectedKeys().hasOnly(['name', 'named'])
        && request.resource.data.name != resource.data.name && request.resource.data.named == request.time
        && (!('named' in resource.data) || request.time >= resource.data.named + duration.value(${rank.renameDays}, 'd'))
        && holds(id, request.resource.data.name)
        && (request.resource.data.name.lower() == resource.data.name.lower() || !existsAfter(/databases/$(db)/documents/names/$(resource.data.name.lower())));
      allow delete: if mine(id);
    }
    // 이름마다 한 칸. 번호는 소문자로 적은 이름이다. 이미 있는 이름은 다시 만들 수 없다
    match /names/{name} {
      allow get: if true;
      allow create: if request.auth != null && request.resource.data.keys().hasOnly(['uid']) && request.resource.data.uid == request.auth.uid
        && getAfter(/databases/$(db)/documents/ranks/$(request.auth.uid)).data.name.lower() == name;
      // 이미 지워진 이름을 또 지워도 받아 준다. 지우다 끊겨서 다시 할 때가 있다
      allow delete: if request.auth != null && (resource == null || resource.data.uid == request.auth.uid)
        && (!existsAfter(/databases/$(db)/documents/ranks/$(request.auth.uid))
          || getAfter(/databases/$(db)/documents/ranks/$(request.auth.uid)).data.name.lower() != name);
    }
    // 나쁜 별명을 알리는 칸. 번호는 '알려진 사람_알린 사람'이라 한 사람이 여러 번 알려도 하나다. 게임에서는 읽을 수 없다
    match /reports/{id} {
      allow create, update: if request.auth != null && request.resource.data.keys().hasOnly(['name', 'target', 'at'])
        && request.resource.data.at == request.time && request.resource.data.target is string
        && request.resource.data.target != request.auth.uid && id == request.resource.data.target + '_' + request.auth.uid
        && get(/databases/$(db)/documents/ranks/$(request.resource.data.target)).data.name == request.resource.data.name;
    }
    // 구글을 이어 붙인 사람의 저장. 주인만 읽고 쓴다. 번호가 바로 다음일 때만 받아, 다른 기기가 먼저 올린 것을 모르고 덮지 않게 한다
    match /saves/{id} {
      allow get: if mine(id);
      allow create: if mine(id) && google() && kept(request.resource.data) && request.resource.data.rev == 1;
      allow update: if mine(id) && google() && kept(request.resource.data) && request.resource.data.rev == resource.data.rev + 1;
      allow delete: if mine(id);
    }
    function google() {
      return 'google.com' in request.auth.token.firebase.identities;
    }
    function kept(d) {
      return d.keys().hasOnly(['rev', 'form', 'data', 'at']) && d.at == request.time && d.rev is int && d.form is int
        && d.data is string && d.data.size() <= ${cloud.save.maxLetters};
    }
    function mine(id) {
      return request.auth != null && request.auth.uid == id;
    }
    // 그 이름 칸을 이 사람이 가졌는지 본다
    function holds(id, name) {
      return getAfter(/databases/$(db)/documents/names/$(name.lower())).data.uid == id;
    }
    // 게임에서 나올 수 있는 기록인지 본다
    function fits(d) {
      return d.keys().hasOnly(['name', 'meters', 'sec', 'plane', 'at', 'named']) && d.at is timestamp
        && d.meters is int && d.meters >= 0 && d.meters <= ${check.farthest}
        && d.sec is int && d.sec >= 0 && d.meters <= d.sec * ${check.fastest} + ${check.freeMeters}
        && d.plane is string && d.plane.matches('[a-zA-Z0-9:+_-]{1,24}');
    }
    function fair(name) {
      return name is string && (drawn(name) || typed(name));
    }
    // 직접 쓴 별명인지 본다(src/game/rank/NameRule.ts와 같은 규칙)
    function typed(name) {
      return name.matches('[가-힣a-zA-Z0-9]{${names.typed.min},${names.typed.max}}')
        && !name.lower().replace('[0-9]', '').matches('.*${any(bannedWords)}.*')
        && !name.lower().matches('${shapes((w) => w.toLowerCase(), '')}');
    }
    // 게임이 뽑아 주는 별명인지 본다
    function drawn(name) {
      return name.matches('${shapes((w) => w, ' ')}');
    }
  }
}
`;
mkdirSync(join(root, 'server'), { recursive: true });
writeFileSync(join(root, 'server/firestore.rules'), rules);
console.log('built server/firestore.rules');
