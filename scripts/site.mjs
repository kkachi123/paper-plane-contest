// 누구나 여는 웹 게임(GitHub Pages)을 gh-pages 가지에 올린다. npm run build:site 다음에 npm run publish:site로 부른다.
// 파일마다 따로 불러오는 게임이라, 옛 파일과 새 파일이 섞이지 않게 게임을 올린 때마다 새 폴더에 넣는다.
// 바로 전 폴더는 남긴다. 잠시 옛 페이지를 기억하고 있는 기기도 게임을 열 수 있다.
import { execFileSync } from 'node:child_process';
import { cpSync, existsSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const root = new URL('..', import.meta.url).pathname;
const BRANCH = 'gh-pages';
const git = (cwd, ...args) => execFileSync('git', args, { cwd, encoding: 'utf8' }).trim();

const { text, versionText } = await import(join(root, 'dist-site/js/config/text.js'));
const { release } = await import(join(root, 'dist-site/js/config/version.js'));
const version = versionText(text, release);
const id = git(root, 'rev-parse', '--short', 'HEAD');
if (git(root, 'status', '--porcelain')) throw new Error('커밋하지 않은 것이 있다. 올린 게임과 소스가 같아야 한다');

const out = mkdtempSync(join(tmpdir(), 'site-'));
const known = git(root, 'ls-remote', '--heads', 'origin', BRANCH) !== '';
if (known) git(root, 'fetch', '-q', 'origin', `+${BRANCH}:refs/remotes/origin/${BRANCH}`);
git(root, 'worktree', 'add', '-q', '--detach', out, ...(known ? [`origin/${BRANCH}`] : []));
try {
  if (!known) git(out, 'checkout', '-q', '--orphan', 'site-first');
  if (!known) git(out, 'rm', '-rfq', '.');
  const page = join(out, 'index.html');
  const last = existsSync(page) ? readFileSync(page, 'utf8').match(/src="(g-[0-9a-f]+)\//)?.[1] : undefined;
  const folder = `g-${id}`;
  for (const f of readdirSync(out)) if (f.startsWith('g-') && f !== last) rmSync(join(out, f), { recursive: true });
  cpSync(join(root, 'dist-site'), join(out, folder), { recursive: true });
  rmSync(join(out, folder, 'index.html'));
  writeFileSync(page, readFileSync(join(root, 'dist-site/index.html'), 'utf8').replace('src="js/', `src="${folder}/js/`).replace('url(fonts/', `url(${folder}/fonts/`));
  // 파일을 있는 그대로 내보낸다
  writeFileSync(join(out, '.nojekyll'), '');
  git(out, 'add', '-A');
  if (git(out, 'status', '--porcelain')) {
    git(out, 'commit', '-q', '-m', `${version} 웹 게임 (${id})`);
    git(out, 'push', '-q', 'origin', `HEAD:refs/heads/${BRANCH}`);
  }
  console.log(`published ${version} ${folder}`);
} finally {
  git(root, 'worktree', 'remove', '--force', out);
}
