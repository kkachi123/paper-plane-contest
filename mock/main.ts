import { PointerInput } from '../src/core/input/PointerInput.js';
import { look } from './config.js';
import { DemoRun } from './DemoRun.js';
import type { ILookView } from './ILookView.js';
import { planes } from './planes.js';
import { View2D } from './views/View2D.js';

import type { View3D } from './views/View3D.js';

type LookId = 'flat' | 'depth';

const $ = <T extends HTMLElement>(id: string): T => document.getElementById(id) as T;
const stage = $('stage');
const canvases: Record<LookId, HTMLCanvasElement> = { flat: $('flat'), depth: $('depth') };
const buttons: Record<LookId, HTMLButtonElement> = { flat: $('btn-flat'), depth: $('btn-depth') };

/** 화면 표현 목록. 2.5D는 처음 고를 때 내려받아 첫 화면이 늦어지지 않게 한다. */
const makers: Record<LookId, () => Promise<ILookView>> = {
  flat: async () => new View2D(canvases.flat),
  depth: async () => new (await import('./views/View3D.js')).View3D(canvases.depth),
};

const views: Partial<Record<LookId, ILookView>> = {};
let current: LookId = 'flat';
let run: DemoRun;
let box = { w: 360, h: 640, logicalH: 640 };

function measure(): void {
  const w = window.innerWidth;
  const h = window.innerHeight;
  const cssW = Math.min(w, h * look.maxAspect);
  const logicalH = Math.round(Math.min(look.maxHeight, Math.max(look.minHeight, (h / cssW) * 360)));
  const cssH = Math.min(h, (cssW * logicalH) / 360);
  box = { w: Math.round((cssH * 360) / logicalH), h: Math.round(cssH), logicalH };
  stage.style.width = `${box.w}px`;
  stage.style.height = `${box.h}px`;
  if (!run || run.height !== logicalH) {
    const old = run;
    run = new DemoRun(logicalH);
    if (old) {
      run.distance = old.distance;
      run.plane = old.plane;
    }
  }
  for (const v of Object.values(views)) v.resize(box.w, box.h, logicalH);
}

let closeUp = false;
function setCloseUp(on: boolean): void {
  closeUp = on;
  if (views.depth) (views.depth as View3D).closeUp = on;
  $('zoom').setAttribute('aria-pressed', String(on));
  $('guide').textContent = on ? '끌어서 돌려 보세요' : '화면을 끌어서 움직여 보세요';
  $('guide').classList.toggle('gone', !on);
}

let wanted: LookId = current;
async function show(id: LookId): Promise<void> {
  wanted = id;
  const note = $('note');
  if (!views[id]) {
    note.textContent = '2.5D 화면을 불러오는 중이에요';
    try {
      const v = await makers[id]();
      v.resize(box.w, box.h, box.logicalH);
      views[id] = v;
    } catch (err) {
      console.error(err);
      note.textContent = '이 기기에서 2.5D 화면을 열지 못했어요';
      return;
    }
  }
  if (wanted !== id) return;
  current = id;
  if (id !== 'depth') setCloseUp(false);
  note.textContent = '';
  for (const k of Object.keys(canvases) as LookId[]) {
    canvases[k].hidden = k !== id;
    buttons[k].setAttribute('aria-pressed', String(k === id));
  }
  frames = 0;
  since = performance.now();
}

let last = 0;
let frames = 0;
let since = 0;
function frame(t: number): void {
  const dt = last ? Math.min((t - last) / 1000, 1 / 20) : 0;
  last = t;
  const drag = input.consumeDragDelta();
  if (closeUp) {
    // 가까이 볼 때는 판을 멈추고, 끌면 돌고 놔두면 천천히 돈다
    run.time += dt;
    (views.depth as View3D).spin(input.isPointerDown ? drag.x * 0.015 : dt * 0.5);
  } else run.update(dt, drag);
  views[current]?.render(run);
  $('distance').textContent = run.meters.toLocaleString('ko-KR');
  $('biome').textContent = run.scenery.biome(run.distance + box.logicalH * 0.4).name;
  frames++;
  if (t - since > 1000) {
    $('fps').textContent = `초당 ${Math.round((frames * 1000) / (t - since))}장`;
    frames = 0;
    since = t;
  }
  requestAnimationFrame(frame);
}

const input = new PointerInput(
  stage,
  (x, y) => ({ x: (x / box.w) * 360, y: (y / box.h) * box.logicalH }),
  { tapMaxMove: 10, tapMaxSec: 0.3 },
);
stage.addEventListener('pointerdown', () => $('guide').classList.add('gone'), { once: true });
for (const id of Object.keys(buttons) as LookId[]) buttons[id].addEventListener('click', () => void show(id));
document.addEventListener('visibilitychange', () => (last = 0));
window.addEventListener('resize', measure);
measure();
void show('depth')
  .then(() => (views[current] ? undefined : show('flat')))
  .then(() => requestAnimationFrame(frame));

for (const def of planes) {
  const b = document.createElement('button');
  b.type = 'button';
  b.id = `plane-${def.id}`;
  b.textContent = def.name;
  b.setAttribute('aria-pressed', String(def === planes[0]));
  b.addEventListener('click', () => {
    run.plane = def;
    for (const o of planes) $(`plane-${o.id}`).setAttribute('aria-pressed', String(o === def));
  });
  $('planes').insertBefore(b, $('zoom'));
}
$('zoom').addEventListener('click', () => {
  const on = !closeUp;
  void show('depth').then(() => current === 'depth' && setCloseUp(on));
});

/** 풍경 구간을 건너뛰어 보기 */
$('skip').addEventListener('click', () => {
  run.distance = (Math.floor((run.distance + look.biomeLength * 0.5) / look.biomeLength) + 1) * look.biomeLength - look.biomeBlend;
});
