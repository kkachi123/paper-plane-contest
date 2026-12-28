// 번역 검사: 언어마다 빠진 문구, 쓰지 않는 줄, 자리({n})가 어긋난 문구를 찾는다. 하나라도 있으면 빌드가 멈춘다.
// 새 언어를 더해도 이 파일은 고치지 않는다.
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';

const HANGUL = /[가-힣ㄱ-ㅎㅏ-ㅣ]/;
/** 문구에 든 자리: {n}, {0} */
const slotsOf = (s) => [...new Set(s.match(/\{\w+\}/g) ?? [])].sort().join(' ');

/** 데이터의 문구를 모두 훑는다. */
const walk = (data, visit, path = '', seen = new Set()) => {
  if (typeof data === 'string') return visit(data, path);
  if (typeof data !== 'object' || data === null || seen.has(data)) return;
  seen.add(data);
  for (const key of Object.keys(data)) walk(data[key], visit, path ? `${path}.${key}` : key, seen);
};

const filesIn = (dir) => readdirSync(dir, { withFileTypes: true }).flatMap((f) => (f.isDirectory() ? filesIn(join(dir, f.name)) : f.name.endsWith('.js') ? [join(dir, f.name)] : []));

/** 문제 목록을 돌려준다. 데이터는 읽기만 한다. */
export const checkWords = async (js) => {
  const load = (f) => import(join(js, f));
  const [{ languages, otherLanguage }, { contents }, { createConfig }, { rank }, { Phrasebook }, { text }] = await Promise.all(
    ['config/languages.js', 'config/contents.js', 'config/index.js', 'config/rank.js', 'core/text/Phrasebook.js', 'config/text.js'].map(load));
  const problems = [];
  const base = new Map();
  walk(text, (s, path) => base.set(path, s));
  const written = new Set();
  walk(contents(createConfig()), (s) => HANGUL.test(s) && written.add(s));

  if (!languages.some((l) => l.id === otherLanguage)) problems.push(`언어 목록에 '${otherLanguage}'이 없다(config/languages.ts)`);
  for (const { id, name, text: words, phrases } of languages) {
    const tell = (what) => problems.push(`${name}: ${what}`);
    if (!rank.names.drawn[id]) tell(`뽑아 주는 별명의 낱말이 없다(config/rank.ts의 names.drawn.${id})`);
    if (!phrases) continue;
    walk(words, (s, path) => {
      if (HANGUL.test(s)) tell(`옮기지 않은 문구 text.${path}: ${s}`);
      if (slotsOf(s) !== slotsOf(base.get(path) ?? '')) tell(`자리가 다른 문구 text.${path}: ${s}`);
    });
    const used = new Set();
    const book = new Phrasebook(phrases, (from) => used.add(from));
    for (const s of written) {
      const to = book.find(s);
      if (to === null) tell(`낱말집에 없는 문구: ${JSON.stringify(s)}`);
      else if (!to || HANGUL.test(to)) tell(`덜 옮긴 문구: ${JSON.stringify(s)} → ${to}`);
    }
    for (const [from, to] of Object.entries(phrases)) {
      if (!used.has(from)) tell(`쓰지 않는 낱말집 줄: ${JSON.stringify(from)}`);
      if (slotsOf(from) !== slotsOf(to)) tell(`자리가 다른 낱말집 줄: ${JSON.stringify(from)}`);
    }
  }
  // 문구는 config에만 적는다. 코드에 박힌 문구는 옮길 수 없다. 개발자가 보는 오류 글은 괜찮다
  for (const dir of ['game', 'core']) {
    for (const file of filesIn(join(js, dir))) {
      const code = readFileSync(file, 'utf8').replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|\s)\/\/.*$/gm, '').replace(/new Error\([^\n]*\)/g, '').replace(/\/\^[^\n]*?\/\w*\.test/g, '');
      const met = code.split('\n').find((line) => HANGUL.test(line));
      if (met) problems.push(`코드에 박힌 문구 ${file.slice(js.length + 1)}: ${met.trim().slice(0, 80)}`);
    }
  }
  return problems;
};
