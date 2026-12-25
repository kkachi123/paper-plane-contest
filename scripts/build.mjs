// 빌드: TypeScript를 모듈 단위 JS로 컴파일(번들·압축 없음)하고, 원본 소스와 페이지를 dist/에 모은다.
import { execSync } from 'node:child_process';
import { cpSync, mkdirSync, readdirSync, rmSync, statSync, writeFileSync, copyFileSync } from 'node:fs';
import { dirname, join, relative } from 'node:path';

const root = new URL('..', import.meta.url).pathname;
const dist = join(root, 'dist');
rmSync(dist, { recursive: true, force: true });
execSync('npx tsc', { cwd: root, stdio: 'inherit' });
cpSync(join(root, 'public'), dist, { recursive: true });
mkdirSync(join(dist, 'lib'), { recursive: true });
copyFileSync(join(root, 'node_modules/three/build/three.module.min.js'), join(dist, 'lib/three.module.min.js'));

const walk = (dir) => readdirSync(dir).flatMap((f) => (statSync(join(dir, f)).isDirectory() ? walk(join(dir, f)) : [join(dir, f)]));
const src = join(root, 'src');
const files = walk(src).filter((f) => f.endsWith('.ts')).map((f) => relative(src, f)).sort((a, b) => {
  const da = dirname(a), db = dirname(b);
  return da === db ? a.localeCompare(b) : da.localeCompare(db);
});
for (const f of files) {
  const out = join(dist, 'source', f + '.txt');
  mkdirSync(dirname(out), { recursive: true });
  copyFileSync(join(src, f), out);
}
// 빌드 설정도 함께 보관(다른 대화에서 프로젝트를 복원할 때 필요)
mkdirSync(join(dist, 'source', '_project'), { recursive: true });
for (const f of ['package.json', 'tsconfig.json', 'scripts/build.mjs']) copyFileSync(join(root, f), join(dist, 'source', '_project', f.replace('/', '__') + '.txt'));
writeFileSync(join(dist, 'source', 'files.json'), JSON.stringify(files, null, 0));
console.log(`built ${files.length} source files`);
