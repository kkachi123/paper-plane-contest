import type { Vec2 } from './math.js';

export interface TextStyle {
  size: number;
  color: string;
  align?: CanvasTextAlign;
  baseline?: CanvasTextBaseline;
  weight?: number;
  /** 이 폭을 넘으면 글자를 좁혀 맞춘다 */
  maxWidth?: number;
  /** 글자 둘레에 두르는 선(그림 위에서도 읽히게) */
  outline?: { color: string; width: number };
}

export interface RendererOptions {
  width: number;
  minHeight: number;
  maxHeight: number;
  maxDpr: number;
  font: string;
}

/**
 * 고정된 논리 너비(예: 360)로 그리고 화면에 맞게 확대한다. 논리 높이는 기기 비율에 따라 정해진 범위에서 바뀐다.
 * 게임 코드는 논리 좌표만 다룬다. 배경은 투명해서 뒤의 무대가 비쳐 보인다.
 */
export class Renderer {
  readonly ctx: CanvasRenderingContext2D;
  readonly width: number;
  private logicalH: number;
  private scale = 1;
  private dpr = 1;
  private readonly listeners: ((cssW: number, cssH: number, logicalH: number) => void)[] = [];

  /** frame은 캔버스들을 담는 상자. 이 상자의 크기를 비율에 맞게 정한다. */
  constructor(
    private readonly canvas: HTMLCanvasElement,
    private readonly frame: HTMLElement,
    private readonly opt: RendererOptions,
  ) {
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('Canvas 2D is not supported');
    this.ctx = ctx;
    this.width = opt.width;
    this.logicalH = opt.minHeight;
    this.resize();
    new ResizeObserver(() => this.resize()).observe(frame.parentElement ?? document.body);
  }

  get height(): number {
    return this.logicalH;
  }

  /** 크기가 바뀔 때마다 부른다. 등록하는 순간에도 한 번 부른다. */
  onResize(fn: (cssW: number, cssH: number, logicalH: number) => void): void {
    this.listeners.push(fn);
    fn(this.frame.clientWidth, this.frame.clientHeight, this.logicalH);
  }

  resize(): void {
    const box = (this.frame.parentElement ?? document.body).getBoundingClientRect();
    if (box.width === 0 || box.height === 0) return;
    const { width, minHeight, maxHeight, maxDpr } = this.opt;
    this.logicalH = Math.round(Math.min(maxHeight, Math.max(minHeight, (box.height / box.width) * width)));
    this.scale = Math.min(box.width / width, box.height / this.logicalH);
    this.dpr = Math.min(window.devicePixelRatio || 1, maxDpr);
    const cssW = Math.floor(width * this.scale);
    const cssH = Math.floor(this.logicalH * this.scale);
    this.frame.style.width = `${cssW}px`;
    this.frame.style.height = `${cssH}px`;
    this.canvas.width = Math.floor(cssW * this.dpr);
    this.canvas.height = Math.floor(cssH * this.dpr);
    for (const fn of this.listeners) fn(cssW, cssH, this.logicalH);
  }

  /** 화면(클라이언트) 좌표를 논리 좌표로 바꾼다. */
  toLogical(clientX: number, clientY: number): Vec2 {
    const rect = this.canvas.getBoundingClientRect();
    return {
      x: ((clientX - rect.left) / rect.width) * this.width,
      y: ((clientY - rect.top) / rect.height) * this.height,
    };
  }

  beginFrame(): void {
    const s = this.scale * this.dpr;
    this.ctx.setTransform(s, 0, 0, s, 0, 0);
    this.ctx.clearRect(0, 0, this.width, this.height);
  }

  fillRect(x: number, y: number, w: number, h: number, color: string): void {
    this.ctx.fillStyle = color;
    this.ctx.fillRect(x, y, w, h);
  }

  roundRect(x: number, y: number, w: number, h: number, radius: number, fill: string, stroke?: string, lineWidth = 2): void {
    const c = this.ctx;
    c.beginPath();
    c.roundRect(x, y, w, h, radius);
    c.fillStyle = fill;
    c.fill();
    if (stroke) {
      c.strokeStyle = stroke;
      c.lineWidth = lineWidth;
      c.stroke();
    }
  }

  line(x1: number, y1: number, x2: number, y2: number, color: string, width = 1): void {
    const c = this.ctx;
    c.beginPath();
    c.moveTo(x1, y1);
    c.lineTo(x2, y2);
    c.strokeStyle = color;
    c.lineWidth = width;
    c.stroke();
  }

  circle(x: number, y: number, radius: number, fill: string | null, stroke?: string, lineWidth = 2): void {
    const c = this.ctx;
    c.beginPath();
    c.arc(x, y, radius, 0, Math.PI * 2);
    if (fill) {
      c.fillStyle = fill;
      c.fill();
    }
    if (stroke) {
      c.strokeStyle = stroke;
      c.lineWidth = lineWidth;
      c.stroke();
    }
  }

  polygon(points: readonly Vec2[], fill: string | null, stroke?: string, lineWidth = 2): void {
    if (points.length < 2) return;
    const c = this.ctx;
    c.beginPath();
    c.moveTo(points[0].x, points[0].y);
    for (let i = 1; i < points.length; i++) c.lineTo(points[i].x, points[i].y);
    c.closePath();
    if (fill) {
      c.fillStyle = fill;
      c.fill();
    }
    if (stroke) {
      c.strokeStyle = stroke;
      c.lineWidth = lineWidth;
      c.lineJoin = 'round';
      c.stroke();
    }
  }

  text(str: string, x: number, y: number, style: TextStyle): void {
    const c = this.ctx;
    c.font = `${style.weight ?? 400} ${style.size}px ${this.opt.font}`;
    c.fillStyle = style.color;
    c.textAlign = style.align ?? 'left';
    c.textBaseline = style.baseline ?? 'alphabetic';
    if (style.outline) {
      c.strokeStyle = style.outline.color;
      c.lineWidth = style.outline.width;
      c.lineJoin = 'round';
      c.strokeText(str, x, y, style.maxWidth);
    }
    c.fillText(str, x, y, style.maxWidth);
  }

  /** 글자가 차지할 너비. */
  measure(str: string, size: number, weight = 400): number {
    this.ctx.font = `${weight} ${size}px ${this.opt.font}`;
    return this.ctx.measureText(str).width;
  }

  withAlpha(alpha: number, draw: () => void): void {
    const prev = this.ctx.globalAlpha;
    this.ctx.globalAlpha = alpha;
    draw();
    this.ctx.globalAlpha = prev;
  }
}
