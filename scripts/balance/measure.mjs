/**
 * 가상 플레이어를 정해진 시간 동안 계속 날려 결과를 한 줄씩 쌓는다. 같은 파일에 이어서 재면 판이 더해진다.
 * node scripts/balance/measure.mjs main|check|plane 일꾼번호 초 파일
 */
import { appendFileSync } from 'node:fs';
import { fly, planes } from './human.mjs';

const [, , phase, worker, sec, file] = process.argv;
const builds = ['shot', 'weather', 'gear', 'any'];
const max = { power: 30, rate: 20, study: 20 };
const { random, floor, min, max: most, round } = Math;
const normal = () => Math.sqrt(-2 * Math.log(1 - random())) * Math.cos(2 * Math.PI * random());
/** 실력이 저마다 다른 사람. 가장 서툰 10%와 가장 잘하는 10%는 뺀다 */
const skill = () => { for (;;) { const z = normal(); if (Math.abs(z) < 1.2816) return z; } };

/** 하나만 올리기(3분의 1), 비슷하게 함께 올리기, 제멋대로 올리기를 섞는다. 낮은 단계를 조금 더 자주 본다 */
const mixed = () => {
  const levels = { power: 0, rate: 0, study: 0 };
  const keys = Object.keys(levels);
  const roll = random();
  if (roll < 0.36) {
    const k = keys[floor(random() * 3)];
    levels[k] = round(max[k] * random() ** 1.5);
  } else if (roll < 0.7) {
    const base = 20 * random() ** 1.3;
    for (const k of keys) levels[k] = round(min(max[k], most(0, base * (k === 'power' ? 1.15 : 1) + normal() * 3)));
  } else for (const k of keys) levels[k] = round(max[k] * random() ** 1.3);
  return levels;
};

/** 검산할 조합 20가지(탄 피해, 연사, 경험치, 체력) */
const checks = [[0, 0, 0, 0], [3, 0, 0, 0], [0, 3, 0, 0], [0, 0, 3, 0], [0, 0, 0, 1], [0, 0, 0, 5], [10, 0, 0, 0], [0, 10, 0, 0], [0, 0, 10, 0], [20, 0, 0, 0],
  [2, 2, 2, 0], [5, 5, 5, 1], [8, 3, 5, 2], [3, 8, 10, 1], [10, 10, 10, 3], [15, 5, 10, 2], [6, 15, 12, 4], [15, 15, 15, 3], [20, 20, 20, 5], [30, 20, 20, 5]];

const end = Date.now() + sec * 1000;
let lines = '';
for (let i = 0; Date.now() < end; i++) {
  const seed = floor(random() * 2 ** 31);
  const o = { seed, z: +skill().toFixed(3), build: builds[i % 4] };
  if (phase === 'main') Object.assign(o, { levels: mixed(), hearts: 8 });
  else if (phase === 'check') {
    const [power, rate, study, armor] = checks[(floor(i / 4) + worker * 5) % checks.length];
    Object.assign(o, { levels: { power, rate, study, armor }, hearts: 0 });
  } else {
    const n = floor(i / 4) + worker * 13;
    Object.assign(o, { plane: planes[n % planes.length], stage: floor(n / planes.length) % 4, levels: floor(n / 24) % 2 ? { power: 10, rate: 10, study: 10, armor: 3 } : {}, hearts: 0 });
  }
  const { ends, hits, level, stages } = fly(o);
  lines += JSON.stringify({ ...o, ends, hits, level, stages }) + '\n';
  if (i % 8 === 7) { appendFileSync(file, lines); lines = ''; }
}
appendFileSync(file, lines);
