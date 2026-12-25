import type { Vec2 } from './math.js';

export interface TextStyle {
  size: number;
  color: string;
  align?: CanvasTextAlign;
  baseline?: CanvasTextBaseline;
  weight?: number;
  /** 이 폭을 넘으면 글자를 좁혀 맞춘다 */
  maxWidth?: number;
}

/**
 * 고정된 논리 해상도(예: 360x640)로 그리고, 화면 크기에 맞게 비율을 유지해 확대한다.
 * 게임 코드는 논리 좌표만 다룬다.
 */
export class Renderer {
  readonly ctx: CanvasRenderingContext2D;
  private scale = 1;
  private dpr = 1;

  constructor(
    private readonly canvas: HTMLCanvasElement,
    readonly width: number,
    readonly height: number,
    private readonly fontFamily: string,
  ) {
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('Canvas 2D is not supported');
    this.ctx = ctx;
    this.resize();
    const ro = new ResizeObserver(() => this.resize());
    ro.observe(canvas.parentElement ?? document.body);
  }

  resize(): void {
    const box = (this.canvas.parentElement ?? document.body).getBoundingClientRect();
    this.scale = Math.min(box.width / this.width, box.height / this.height);
    this.dpr = Math.min(window.devicePixelRatio || 1, 3);
    const cssW = Math.floor(this.width * this.scale);
    const cssH = Math.floor(this.height * this.scale);
    this.canvas.style.width = `${cssW}px`;
    this.canvas.style.height = `${cssH}px`;
    this.canvas.width = Math.floor(cssW * this.dpr);
    this.canvas.height = Math.floor(cssH * this.dpr);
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
    c.font = `${style.weight ?? 400} ${style.size}px ${this.fontFamily}`;
    c.fillStyle = style.color;
    c.textAlign = style.align ?? 'left';
    c.textBaseline = style.baseline ?? 'alphabetic';
    if (style.maxWidth !== undefined) c.fillText(str, x, y, style.maxWidth);
    else c.fillText(str, x, y);
  }

  withAlpha(alpha: number, draw: () => void): void {
    const prev = this.ctx.globalAlpha;
    this.ctx.globalAlpha = alpha;
    draw();
    this.ctx.globalAlpha = prev;
  }
}
