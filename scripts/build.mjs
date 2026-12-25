// 빌드: TypeScript를 모듈 단위 JS로 컴파일한다(번들·압축 없음).
//   npm run build      출시용(dist/). 개발용 도구는 들어가지 않는다
//   npm run build:dev  수치 조절 판이 있는 개발용(dist-dev/)
import { execSync } from 'node:child_process';
import { copyFileSync, cpSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const root = new URL('..', import.meta.url).pathname;
const dev = process.argv.includes('--dev');
const out = join(root, dev ? 'dist-dev' : 'dist');

rmSync(out, { recursive: true, force: true });
execSync(`npx tsc --outDir "${join(out, 'js')}"`, { cwd: root, stdio: 'inherit' });
cpSync(join(root, 'public'), out, { recursive: true });

if (dev) {
  copyFileSync(join(root, 'dev/dev.css'), join(out, 'dev.css'));
  const page = join(out, 'index.html');
  writeFileSync(page, readFileSync(page, 'utf8').replace('js/main.js', 'js/dev/main.js').replace('</head>', '<link rel="stylesheet" href="dev.css">\n</head>'));
} else {
  rmSync(join(out, 'js/dev'), { recursive: true });
}
console.log(`built ${out}`);
