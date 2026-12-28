// 랭킹 서버의 규칙(server/firestore.rules)을 src/config의 rank.ts와 cloud.ts로 만든다. npm run build:docs가 부른다.
// 만든 파일의 내용을 Firebase 콘솔의 Firestore > 규칙에 붙여 넣는다.
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const root = new URL('..', import.meta.url).pathname;
const { rank } = await import(join(root, 'dist/js/config/rank.js'));
const { cloud } = await import(join(root, 'dist/js/config/cloud.js'));
const { check, names } = rank;
const words = (list) => {
  if (new Set(list).size !== list.length || list.some((w) => /\s|'/.test(w))) throw new Error('별명 낱말이 겹치거나 띄어쓰기가 있다');
  return `[${list.map((w) => `'${w}'`).join(', ')}]`;
};

const rules = `rules_version = '2';
// scripts/rules.mjs가 src/config의 rank.ts와 cloud.ts로 만든 파일이다. 직접 고치지 않는다.
service cloud.firestore {
  match /databases/{db}/documents {
    // 사람마다 한 칸. 누구나 보고, 자기 것만 쓴다
    match /ranks/{id} {
      allow read: if true;
      allow create: if mine(id) && fits(request.resource.data) && drawn(request.resource.data.name)
        && getAfter(/databases/$(db)/documents/names/$(request.resource.data.name)).data.uid == id;
      // 더 멀리 간 기록만 받는다. 지난 기록을 올린 뒤 흐른 시간보다 오래 날 수는 없다
      allow update: if mine(id) && fits(request.resource.data)
        && request.resource.data.name == resource.data.name
        && request.resource.data.meters > resource.data.meters
        && request.time >= resource.data.at + duration.value(request.resource.data.sec, 's') - duration.value(${check.lateSec}, 's');
      allow delete: if mine(id);
    }
    // 이름마다 한 칸. 이미 있는 이름은 다시 만들 수 없다
    match /names/{name} {
      allow get: if true;
      allow create: if request.auth != null && request.resource.data.keys().hasOnly(['uid']) && request.resource.data.uid == request.auth.uid
        && getAfter(/databases/$(db)/documents/ranks/$(request.auth.uid)).data.name == name;
      // 이미 지워진 이름을 또 지워도 받아 준다. 지우다 끊겨서 다시 할 때가 있다
      allow delete: if request.auth != null && (resource == null || resource.data.uid == request.auth.uid)
        && !existsAfter(/databases/$(db)/documents/ranks/$(request.auth.uid));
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
    // 게임에서 나올 수 있는 기록인지 본다
    function fits(d) {
      return d.keys().hasOnly(['name', 'meters', 'sec', 'plane', 'at']) && d.at == request.time
        && d.meters is int && d.meters >= 0 && d.meters <= ${check.farthest}
        && d.sec is int && d.sec >= 0 && d.meters <= d.sec * ${check.fastest} + ${check.freeMeters}
        && d.plane is string && d.plane.matches('[a-zA-Z0-9:+_-]{1,24}');
    }
    // 게임이 뽑아 주는 별명인지 본다
    function drawn(name) {
      let w = name.split(' ');
      return name is string && w.size() == 3 && w[2].matches('[0-9]{2}')
        && w[0] in ${words(names.first)}
        && w[1] in ${words(names.second)};
    }
  }
}
`;
mkdirSync(join(root, 'server'), { recursive: true });
writeFileSync(join(root, 'server/firestore.rules'), rules);
console.log('built server/firestore.rules');
