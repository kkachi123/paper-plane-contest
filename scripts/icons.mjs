// 앱 아이콘과 시작 화면의 그림을 게임의 주인공으로 그려 안드로이드 프로젝트에 넣는다. 그림이 바뀔 때만 돌린다.
//   npm run icons  (먼저 npm run build. Playwright가 필요하다)
import { createRequire } from 'node:module';
import { execSync } from 'node:child_process';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { extname, join } from 'node:path';

const root = new URL('..', import.meta.url).pathname;
const res = join(root, 'android/app/src/main/res');
const { chromium } = createRequire(join(execSync('npm root -g').toString().trim(), 'x'))('playwright');

/** 배경의 위아래 색. res/drawable/ic_launcher_background.xml과 같다 */
const sky = ['#ffd95e', '#ffc02e'];
/** 화면 밀도마다의 배율 */
const densities = { mdpi: 1, hdpi: 1.5, xhdpi: 2, xxhdpi: 3, xxxhdpi: 4 };
/** 그림의 종류: 한 변(dp), 주인공의 발 위치와 크기(한 변을 1로), 배경 모양 */
const kinds = {
  // 폰이 원이나 둥근 네모로 자르므로, 가운데 72dp 원 안에 얼굴과 비행기를 둔다
  'mipmap/ic_launcher_foreground': { dp: 108, x: 0.468, y: 0.817, size: 0.139 },
  'mipmap/ic_launcher': { dp: 48, x: 0.452, y: 0.976, size: 0.208, shape: 'square' },
  'mipmap/ic_launcher_round': { dp: 48, x: 0.452, y: 0.976, size: 0.208, shape: 'circle' },
  'drawable/splash_hero': { dp: 288, x: 0.482, y: 0.752, size: 0.126 },
};

const types = { '.js': 'text/javascript', '.html': 'text/html' };
const browser = await chromium.launch();
const page = await browser.newPage();
await page.route('http://icons/**', (route) => {
  const path = new URL(route.request().url()).pathname;
  if (path === '/') return route.fulfill({ contentType: 'text/html', body: '' });
  return route.fulfill({ contentType: types[extname(path)], body: readFileSync(join(root, 'dist', path)) });
});
await page.goto('http://icons/');
for (const [name, kind] of Object.entries(kinds)) {
  for (const [density, scale] of Object.entries(densities)) {
    const url = await page.evaluate(
      async ({ kind: { x, y, size, shape }, px, sky }) => {
        const [{ drawCharacter }, { poses }, { heroOutfit }] = await Promise.all(['js/game/stage/CharacterView.js', 'js/game/character/poses.js', 'js/config/crowd.js'].map((f) => import(`/${f}`)));
        const draw = (n) => {
          const c = document.createElement('canvas');
          c.width = c.height = n;
          return [c, c.getContext('2d')];
        };
        // 크게 그린 뒤 줄여서 작은 크기에서도 선이 고르게 한다
        const big = Math.max(1024, px);
        const [from, g] = draw(big);
        if (shape) {
          const fill = g.createLinearGradient(0, 0, 0, big);
          sky.forEach((color, i) => fill.addColorStop(i, color));
          g.fillStyle = fill;
          g.beginPath();
          if (shape === 'circle') g.arc(big / 2, big / 2, big / 2, 0, 7);
          else g.roundRect(0, 0, big, big, big * 0.22);
          g.fill();
          g.clip();
        }
        drawCharacter(g, { x: x * big, y: y * big, size: size * big, pose: { ...poses.gotIt(0), mark: 'none', squash: 1 }, outfit: heroOutfit, podium: false, holding: 'dart' }, heroOutfit);
        const [to, h] = draw(px);
        h.imageSmoothingQuality = 'high';
        h.drawImage(from, 0, 0, px, px);
        return to.toDataURL();
      },
      { kind, px: Math.round(kind.dp * scale), sky },
    );
    const [folder, file] = name.split('/');
    mkdirSync(join(res, `${folder}-${density}`), { recursive: true });
    writeFileSync(join(res, `${folder}-${density}`, `${file}.png`), Buffer.from(url.split(',')[1], 'base64'));
  }
}
await browser.close();
console.log(`drew ${Object.keys(kinds).length} pictures`);
