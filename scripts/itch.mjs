// itch.io에 올릴 ZIP을 만든다. npm run build:itch가 빌드한 다음에 부른다.
// index.html이 ZIP의 맨 위에 있어야 하고, 파일은 1,000개를 넘을 수 없다.
import { execFileSync } from 'node:child_process';
import { mkdirSync, readdirSync, rmSync, statSync } from 'node:fs';
import { join } from 'node:path';

const MAX_FILES = 1000;
const root = new URL('..', import.meta.url).pathname;
const from = join(root, 'dist-itch');
const folder = join(root, 'dist-itch-zip');
const { release } = await import(join(from, 'js/config/version.js'));

const files = readdirSync(from, { recursive: true }).filter((f) => statSync(join(from, f)).isFile());
if (files.length > MAX_FILES) throw new Error(`파일이 ${files.length}개다. itch.io는 ${MAX_FILES}개까지 받는다`);
rmSync(folder, { recursive: true, force: true });
mkdirSync(folder);
const zip = join(folder, `paper-plane-showdown-v${release.major}.${release.minor}.${release.fix}.zip`);
execFileSync('zip', ['-qr', zip, '.'], { cwd: from });
console.log(`zipped ${zip}: ${files.length} files, ${Math.round(statSync(zip).size / 1024)}KB`);
