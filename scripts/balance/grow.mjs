/**
 * 강화 0에서 시작해 번 골드로 강화하며 여러 판을 하는 사람. 진짜 판을 돌려 grow.py의 셈이 맞는지 확인한다.
 * node scripts/balance/grow.mjs 초 판수 파일
 */
import { appendFileSync } from 'node:fs';
import { fly, upgrades } from './human.mjs';

const [, , sec, games, file] = process.argv;
const D = new URL('../../dist/js/', import.meta.url).href;
const { UpgradeService } = await import(D + 'game/economy/UpgradeService.js');
const { enhanceRule } = await import(D + 'config/upgrades.js');
const builds = ['shot', 'weather', 'gear', 'any'];
const end = Date.now() + sec * 1000;
while (Date.now() < end) {
  const box = {};
  const wallet = { gold: 0, spend(n) { if (this.gold < n) return false; this.gold -= n; return true; }, add(n) { this.gold += n; } };
  const shop = new UpgradeService(upgrades, enhanceRule, { get: (k, f) => box[k] ?? f, set: (k, v) => (box[k] = v) }, wallet);
  let z;
  do z = Math.sqrt(-2 * Math.log(1 - Math.random())) * Math.cos(2 * Math.PI * Math.random()); while (Math.abs(z) > 1.2816);
  const log = [];
  for (let g = 0; g < +games && Date.now() < end; g++) {
    const levels = Object.fromEntries(upgrades.map((u) => [u.id, shop.level(u)]));
    const { ends } = fly({ seed: Math.floor(Math.random() * 2 ** 31), levels, build: builds[Math.floor(Math.random() * 4)], z, hearts: 0 });
    const [m, gold, t] = ends.at(-1);
    log.push([m, gold, t, ...upgrades.map((u) => levels[u.id])]);
    wallet.add(gold);
    // 가장 싼 것부터 살 수 있는 만큼 누른다
    for (;;) {
      const next = upgrades.map((u) => [shop.next(u)?.cost ?? Infinity, u]).sort((a, b) => a[0] - b[0])[0];
      if (next[0] > wallet.gold) break;
      shop.attempt(next[1]);
    }
  }
  appendFileSync(file, JSON.stringify({ z, log }) + '\n');
}
