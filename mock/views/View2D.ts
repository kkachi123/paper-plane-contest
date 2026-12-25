import { seeded } from '../../src/core/math.js';
import type { Enemy } from '../../src/game/entities/Enemy.js';
import type { DemoRun } from '../DemoRun.js';
import type { ILookView } from '../ILookView.js';
import { look } from '../config.js';
import { css, smooth } from '../Scenery.js';
import { cloudSprite, disc, drawPlane, enemySprite, glow, propSprite, shadowOf, sprite, type Sprite } from './sprites2d.js';

const W = 360;
const c = look.colors;
/** 하늘에 뜬 물체의 그림자가 땅에 떨어지는 위치 */
const SHADOW = { x: 26, y: 40, scale: 0.8, alpha: 0.26 };
/** 뒤에서 살짝 올려 든 각도로 그려 접힌 몸통이 보이게 한다 */
const PLANE = { scale: 1.12, pitch: 0.36 };
const ROW = 10;

/** 2D 화면: 위에서 내려다본 풍경 위에 구름, 그림자, 빛을 겹쳐 깊이를 낸다. */
export class View2D implements ILookView {
  private readonly g: CanvasRenderingContext2D;
  private h = 640;
  private scale = 1;
  private readonly trail: { x: number; y: number }[] = [];

  constructor(private readonly canvas: HTMLCanvasElement) {
    this.g = canvas.getContext('2d', { alpha: false })!;
  }

  resize(cssW: number, cssH: number, logicalH: number): void {
    const dpr = Math.min(window.devicePixelRatio || 1, look.maxDpr);
    this.canvas.width = Math.round(cssW * dpr);
    this.canvas.height = Math.round(cssH * dpr);
    this.scale = this.canvas.width / W;
    this.h = logicalH;
  }

  render(run: DemoRun): void {
    const g = this.g;
    const k = run.fx.shake * 6;
    const jx = Math.sin(run.time * 71) * k;
    const jy = Math.cos(run.time * 83) * k;
    g.setTransform(this.scale, 0, 0, this.scale, jx * this.scale, jy * this.scale);
    this.ground(run);
    this.props(run);
    this.shadows(run);
    this.clouds(run);
    this.light(run);
    this.effects(run, true);
    this.shots(run);
    for (const e of run.world.enemies) this.enemy(e, run.time);
    this.player(run);
    this.effects(run, false);
  }

  private ground(run: DemoRun): void {
    const g = this.g;
    const s = run.scenery;
    const top = Math.ceil((run.distance + this.h + 30) / ROW) * ROW;
    const y = (d: number): number => run.distance + this.h - d;
    for (let d = top; d > run.distance - 40; d -= ROW * 4) {
      g.fillStyle = css(s.color('ground', d));
      g.fillRect(-20, y(d), W + 40, ROW * 4 + 1);
    }
    // 완만한 색 얼룩으로 땅이 단색으로 보이지 않게 한다
    for (let i = Math.floor((run.distance - 120) / 70); i <= (top + 120) / 70; i++) {
      const d = i * 70;
      g.fillStyle = css(s.color('groundAlt', d), 0.42);
      g.beginPath();
      g.ellipse(seeded(i, 1) * W, y(d), 60 + seeded(i, 2) * 90, 26 + seeded(i, 3) * 40, seeded(i, 4) - 0.5, 0, Math.PI * 2);
      g.fill();
    }
    this.river(run, top, 15, 'shore', 1);
    this.river(run, top, 0, 'water', 1);
    this.river(run, top, -15, 'sky', 0.2);
    // 물결 반짝임
    g.strokeStyle = 'rgba(255,255,255,.5)';
    g.lineWidth = 1.6;
    g.beginPath();
    for (let i = Math.floor(run.distance / 26); i <= top / 26; i++) {
      const d = i * 26;
      const half = Math.min(s.riverWidth(d) / 2 - 10, 230);
      if (half < 4) continue;
      const x = s.riverX(d) + (seeded(i, 7) - 0.5) * 2 * half + Math.sin(run.time * 1.4 + i) * 4;
      const len = 5 + seeded(i, 8) * 10;
      g.moveTo(x - len, y(d));
      g.quadraticCurveTo(x, y(d) - 3, x + len, y(d));
    }
    g.stroke();
  }

  private river(run: DemoRun, top: number, grow: number, key: 'shore' | 'water' | 'sky', alpha: number): void {
    const g = this.g;
    const s = run.scenery;
    const end = run.distance - 40;
    const y = (d: number): number => run.distance + this.h - d;
    g.beginPath();
    for (let d = top; d >= end; d -= ROW) g.lineTo(s.riverX(d) - s.riverWidth(d) / 2 - grow, y(d));
    for (let d = end - (end % ROW); d <= top; d += ROW) g.lineTo(s.riverX(d) + s.riverWidth(d) / 2 + grow, y(d));
    g.closePath();
    const fill = g.createLinearGradient(0, 0, 0, this.h);
    for (let i = 0; i <= 4; i++) fill.addColorStop(i / 4, css(s.color(key, run.distance + this.h * (1 - i / 4)), alpha));
    g.fillStyle = fill;
    g.fill();
  }

  private props(run: DemoRun): void {
    const list = run.scenery.props(run.distance - 60, run.distance + this.h + 60).filter((p) => p.x > -50 && p.x < W + 50);
    const y = (d: number): number => run.distance + this.h - d;
    for (const p of list) {
      if (p.kind === 'flower' || p.kind === 'island') continue;
      const s = propSprite(p.kind, p.seed);
      this.draw(shadowOf(`${p.kind}${p.seed % 10}`, s), p.x + 6 * p.size, y(p.d) + 8 * p.size, p.size, 0.24);
    }
    for (const p of list) this.draw(propSprite(p.kind, p.seed), p.x, y(p.d), p.size, 1);
  }

  private shadows(run: DemoRun): void {
    const g = this.g;
    const p = run.world.player;
    for (const e of run.world.enemies) {
      g.globalAlpha = SHADOW.alpha;
      disc(g, e.x + SHADOW.x, e.y + SHADOW.y, e.radius * SHADOW.scale, '#0d2a33');
    }
    // 겹친 면이 두 번 어두워지지 않게 그림자는 따로 그려 한 번에 얹는다
    const s = sprite(`planeShadow:${run.plane.id}`, 110, (q) => drawPlane(q, run.plane, 1, 0, PLANE.pitch, '#0d2a33'));
    this.draw(s, p.x + SHADOW.x, p.y + SHADOW.y, PLANE.scale * SHADOW.scale, SHADOW.alpha);
    g.globalAlpha = 1;
  }

  private clouds(run: DemoRun): void {
    for (const cl of run.scenery.clouds(run.distance, this.h)) {
      const s = cloudSprite(cl.seed);
      const y = this.h - cl.up;
      this.draw(shadowOf(`cloud${Math.abs(cl.seed) % 5}`, s), cl.x + 34, y + 60, cl.size / 80, 0.13);
      this.draw(s, cl.x, y, cl.size / 80, 0.9);
    }
  }

  /** 먼 쪽(위)은 하늘빛으로 옅어지고, 왼쪽 위에서 햇살이 든다. */
  private light(run: DemoRun): void {
    const g = this.g;
    const sky = run.scenery.color('sky', run.distance + this.h);
    const haze = g.createLinearGradient(0, 0, 0, this.h * 0.5);
    haze.addColorStop(0, css(sky, 0.72));
    haze.addColorStop(1, css(sky, 0));
    g.fillStyle = haze;
    g.fillRect(-20, -20, W + 40, this.h * 0.5 + 20);
    const sun = g.createRadialGradient(20, -40, 0, 20, -40, 430);
    sun.addColorStop(0, 'rgba(255,244,200,.5)');
    sun.addColorStop(1, 'rgba(255,244,200,0)');
    g.fillStyle = sun;
    g.fillRect(-20, -20, W + 40, this.h + 40);
  }

  private shots(run: DemoRun): void {
    const g = this.g;
    for (const p of run.world.projectiles) {
      const color = p.hostile ? c.hostile : p.spec.tag === 'missile' ? c.missile : c.shot;
      const r = Math.max(4.5, p.radius);
      this.draw(glow(color), p.x, p.y, r / 8.5, 0.9);
      if (p.hostile) {
        disc(g, p.x, p.y, r + 1.6, '#ffffff');
        disc(g, p.x, p.y, r, color);
        continue;
      }
      g.save();
      g.translate(p.x, p.y);
      g.rotate(Math.atan2(p.vy, p.vx));
      const tail = p.spec.tag === 'missile' ? 24 : 15;
      const fade = g.createLinearGradient(-tail, 0, 4, 0);
      fade.addColorStop(0, `${color}00`);
      fade.addColorStop(1, color);
      g.fillStyle = fade;
      g.fillRect(-tail, -r * 0.55, tail, r * 1.1);
      g.fillStyle = '#fffdf0';
      g.beginPath();
      g.ellipse(0, 0, r * 1.25, r * 0.62, 0, 0, Math.PI * 2);
      g.fill();
      g.restore();
    }
  }

  private enemy(e: Enemy, time: number): void {
    const g = this.g;
    if (e.isElite) {
      this.add(glow(c.elite), e.x, e.y, (e.radius * 4.4) / 64, 0.75 + Math.sin(time * 6) * 0.2);
      g.strokeStyle = c.elite;
      g.lineWidth = 2.6;
      g.beginPath();
      g.arc(e.x, e.y, e.radius + 6, 0, Math.PI * 2);
      g.stroke();
    }
    const wing = e.def.shape === 'doodleBug' ? Math.sin(e.age * 26) : 0;
    const tilt = e.def.shape === 'crumpledBall' ? Math.sin(e.age * 2.4) * 0.35 : 0;
    g.save();
    g.translate(e.x, e.y);
    g.rotate(tilt);
    if (e.isFlashing) g.scale(1.1, 1.1);
    this.draw(enemySprite(e.def.shape, e.radius, wing, e.isFlashing), 0, 0, 1, 1);
    g.restore();
    if (e.alert) {
      g.font = '900 34px system-ui, sans-serif';
      g.textAlign = 'center';
      g.lineWidth = 7;
      g.strokeStyle = '#ffffff';
      g.strokeText('!', e.x, e.y - e.radius - 12);
      g.fillStyle = c.elite;
      g.fillText('!', e.x, e.y - e.radius - 12);
    }
  }

  private player(run: DemoRun): void {
    const g = this.g;
    const p = run.world.player;
    this.trail.unshift({ x: p.x, y: p.y });
    this.trail.length = Math.min(this.trail.length, 26);
    const tipX = run.plane.tip[0] * PLANE.scale;
    const tipY = run.plane.tip[2] * PLANE.scale;
    for (const side of [-1, 1]) {
      this.trail.forEach((t, i) => {
        if (!i) return;
        const q = this.trail[i - 1];
        g.strokeStyle = `rgba(255,255,255,${0.6 * (1 - i / 26)})`;
        g.lineWidth = 2.6 * (1 - i / 26);
        g.beginPath();
        g.moveTo(q.x + side * tipX, q.y + tipY + (i - 1) * 3.4);
        g.lineTo(t.x + side * tipX, t.y + tipY + i * 3.4);
        g.stroke();
      });
    }
    for (const o of run.orbs) {
      this.add(glow(c.orb), o.x, o.y, 0.62, 0.95);
      disc(g, o.x, o.y, 7, '#e9fbff');
      disc(g, o.x + 1, o.y + 1, 4.6, c.orb);
    }
    const blink = p.health.invincibleLeft > 0 && Math.floor(run.time * 14) % 2 === 0;
    g.save();
    g.globalAlpha = blink ? 0.35 : 1;
    g.translate(p.x, p.y + Math.sin(run.time * 2.6) * 1.5);
    g.rotate(run.bank * 0.28);
    drawPlane(g, run.plane, PLANE.scale, Math.sin(run.time * 1.7) * 0.07 + run.bank * 0.8, PLANE.pitch - run.climb * 0.3);
    g.restore();
  }

  private effects(run: DemoRun, behind: boolean): void {
    const g = this.g;
    for (const f of run.fx.list) {
      const t = f.life / f.max;
      if ((f.kind === 'flash') !== behind) continue;
      if (f.kind === 'flash') this.add(glow(f.color), f.x, f.y, (f.size * 2.4) / 64, t);
      else if (f.kind === 'spark') this.add(glow(f.color), f.x, f.y, f.size / 12, t);
      else if (f.kind === 'ring') {
        g.strokeStyle = `rgba(255,255,255,${smooth(0, 1, t)})`;
        g.lineWidth = 5 * t;
        g.beginPath();
        g.arc(f.x, f.y, f.size * (1 - t * t), 0, Math.PI * 2);
        g.stroke();
      } else {
        g.save();
        g.globalAlpha = Math.min(1, t * 2);
        g.translate(f.x, f.y);
        g.rotate(f.life * f.spin);
        g.scale(1, Math.cos(f.life * f.spin * 1.7));
        g.fillStyle = f.color;
        g.fillRect(-f.size / 2, -f.size / 2, f.size, f.size);
        g.restore();
      }
    }
  }

  private draw(s: Sprite, x: number, y: number, scale: number, alpha: number): void {
    const size = s.size * scale;
    this.g.globalAlpha = alpha;
    this.g.drawImage(s.img, x - size / 2, y - size / 2, size, size);
    this.g.globalAlpha = 1;
  }

  /** 빛처럼 더해서 그린다. */
  private add(s: Sprite, x: number, y: number, scale: number, alpha: number): void {
    this.g.globalCompositeOperation = 'lighter';
    this.draw(s, x, y, scale, alpha);
    this.g.globalCompositeOperation = 'source-over';
  }
}
