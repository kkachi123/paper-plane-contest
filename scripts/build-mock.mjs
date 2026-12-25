// 화면 시안 빌드: 본 게임(dist/)과 섞이지 않게 dist-mock/에 따로 모은다.
import { execSync } from 'node:child_process';
import { copyFileSync, cpSync, mkdirSync, readFileSync, readdirSync, rmSync } from 'node:fs';
import { dirname, join, relative } from 'node:path';

const root = new URL('..', import.meta.url).pathname;
const dist = join(root, 'dist-mock');
rmSync(dist, { recursive: true, force: true });
execSync('npx tsc -p tsconfig.mock.json', { cwd: root, stdio: 'inherit' });
cpSync(join(root, 'mock/public'), dist, { recursive: true });
mkdirSync(join(dist, 'lib'), { recursive: true });
copyFileSync(join(root, 'node_modules/three/build/three.module.min.js'), join(dist, 'lib/three.module.min.js'));

// 페이지가 실제로 불러오는 모듈만 남기고, 시안 소스를 함께 보관한다.
const js = join(dist, 'js');
const used = new Set();
const visit = (file) => {
  if (used.has(file)) return;
  used.add(file);
  for (const [, spec] of readFileSync(file, 'utf8').matchAll(/(?:from |import\()\s*'(\.[^']+)'/g)) visit(join(dirname(file), spec));
};
visit(join(js, 'mock/main.js'));
const walk = (dir) => readdirSync(dir, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(join(dir, e.name)) : [join(dir, e.name)]));
for (const f of walk(js)) if (!used.has(f)) rmSync(f);
const sources = walk(join(root, 'mock')).filter((f) => f.endsWith('.ts')).concat(join(root, 'tsconfig.mock.json'), join(root, 'scripts/build-mock.mjs'));
for (const f of [...sources, ...['core/math.ts', 'game/entities/Entity.ts', 'game/entities/Projectile.ts', 'game/entities/Enemy.ts', 'game/skills/OrbitSkill.ts', 'game/shapes/notebookShapes.ts'].map((x) => join(root, 'src', x))]) {
  const out = join(dist, 'source', relative(root, f) + '.txt');
  mkdirSync(dirname(out), { recursive: true });
  copyFileSync(f, out);
}
