// 빌드: TypeScript를 모듈 단위 JS로 컴파일한다(번들·압축 없음).
//   npm run build      출시용(dist/). 개발용 도구는 들어가지 않는다
//   npm run build:dev  수치 조절 판이 있는 개발용(dist-dev/)
//   npm run build:site 누구나 여는 웹 게임(dist-site/). 랭킹을 쓰고 테스트용 저장을 쓰지 않는다
//   npm run build:itch itch.io에 올릴 것(dist-itch/)과 그 ZIP. 구글 로그인 없이 게스트로만 연다
//   npm run build:app  안드로이드 앱에 담을 것(dist-app/). 이어서 앱 파일까지 만든다
import { execSync } from 'node:child_process';
import { copyFileSync, cpSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { check } from './check.mjs';
import { checkWords } from './words.mjs';

const root = new URL('..', import.meta.url).pathname;

/** 빌드의 종류: 담을 폴더, 그 종류에만 들어가는 js 폴더, 페이지를 고치는 일 */
const kinds = {
  web: { out: 'dist', folder: null, dress: () => {} },
  dev: {
    out: 'dist-dev',
    folder: 'dev',
    dress: (out) => {
      copyFileSync(join(root, 'dev/dev.css'), join(out, 'dev.css'));
      edit(join(out, 'index.html'), (s) => s.replace('</head>', '<link rel="stylesheet" href="dev.css">\n</head>'));
    },
  },
  site: { out: 'dist-site', folder: 'site', dress: (out) => edit(join(out, 'index.html'), plain) },
  itch: { out: 'dist-itch', folder: 'itch', dress: (out) => edit(join(out, 'index.html'), plain) },
  app: {
    out: 'dist-app',
    folder: 'android',
    dress: (out) => {
      // 묶지 않은 모듈은 꾸러미 이름으로 불러올 수 없어, 앱 연결 코드를 옆에 두고 그 길로 바꾼다
      copyFileSync(join(root, 'node_modules/@capacitor/core/dist/index.js'), join(out, 'js/android/capacitor.js'));
      for (const f of readdirSync(join(out, 'js/android'))) edit(join(out, 'js/android', f), (s) => s.replace("'@capacitor/core'", "'./capacitor.js'"));
      edit(join(out, 'index.html'), plain);
      copyFileSync(join(root, 'app/too-old.html'), join(out, 'too-old.html'));
    },
  },
};
/** Claude 페이지에서만 쓰는 설명을 뺀다 */
const plain = (s) => s.replace(/<meta name="claude:search"[^>]*>\n/, '');
const edit = (file, change) => writeFileSync(file, change(readFileSync(file, 'utf8')));

const kind = kinds[process.argv.find((a) => a.startsWith('--'))?.slice(2) ?? 'web'];
const out = join(root, kind.out);

rmSync(out, { recursive: true, force: true });
execSync(`npx tsc --outDir "${join(out, 'js')}"`, { cwd: root, stdio: 'inherit' });
cpSync(join(root, 'public'), out, { recursive: true });

for (const { folder } of Object.values(kinds)) if (folder && folder !== kind.folder) rmSync(join(out, 'js', folder), { recursive: true });
if (kind.folder) edit(join(out, 'index.html'), (s) => s.replace('js/main.js', `js/${kind.folder}/main.js`));
kind.dress(out);
const problems = [...(await checkWords(join(out, 'js'))), ...(await check(join(out, 'js')))];
if (problems.length > 0) {
  console.error(`콘텐츠 검사에서 걸린 것 ${problems.length}개\n${problems.join('\n')}`);
  process.exit(1);
}
console.log(`built ${out}`);
