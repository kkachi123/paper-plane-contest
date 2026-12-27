// 안드로이드 앱 파일(APK)을 만든다: dist-app을 안드로이드 프로젝트에 넣고 그래들로 묶는다. npm run build:app이 부른다.
// 안드로이드 제작 도구(ANDROID_HOME)와 JDK 21이 필요하다.
import { execFileSync } from 'node:child_process';
import { copyFileSync, mkdirSync, statSync } from 'node:fs';
import { join } from 'node:path';

const root = new URL('..', import.meta.url).pathname;
const { text } = await import(join(root, 'dist-app/js/config/text.js'));

/** 'v0.24 수정 1' → 이름 '0.24.1', 번호 2401. 새 앱은 번호가 더 커야 덮어 설치된다 */
const [, major, minor, fix = '0'] = text.version.match(/^v(\d+)\.(\d+)(?: 수정 (\d+))?$/);
const version = `${major}.${minor}.${fix}`;
const code = Number(major) * 10000 + Number(minor) * 100 + Number(fix);

const run = (file, args, cwd) => execFileSync(file, args, { cwd, stdio: 'inherit' });
run('npx', ['cap', 'sync', 'android'], root);
run(process.env.GRADLE ?? './gradlew', ['-q', '--console=plain', 'assembleDebug', `-PgameVersion=${version}`, `-PgameCode=${code}`], join(root, 'android'));

const out = join(root, 'dist-apk', `paper-plane-contest-${version}.apk`);
mkdirSync(join(root, 'dist-apk'), { recursive: true });
copyFileSync(join(root, 'android/app/build/outputs/apk/debug/app-debug.apk'), out);
console.log(`built ${out} (${(statSync(out).size / 1e6).toFixed(1)}MB, ${version}, ${code})`);
