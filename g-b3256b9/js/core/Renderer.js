/**
 * 고정된 논리 너비(예: 360)로 그리고 화면에 맞게 확대한다. 논리 높이는 기기 비율에 따라 정해진 범위에서 바뀐다.
 * 게임 코드는 논리 좌표만 다룬다. 배경은 투명해서 뒤의 무대가 비쳐 보인다.
 */
export class Renderer {
    /** frame은 캔버스들을 담는 상자. 이 상자의 크기를 비율에 맞게 정한다. */
    constructor(canvas, frame, opt) {
        this.canvas = canvas;
        this.frame = frame;
        this.opt = opt;
        this.scale = 1;
        this.dpr = 1;
        this.listeners = [];
        const ctx = canvas.getContext('2d');
        if (!ctx)
            throw new Error('Canvas 2D is not supported');
        this.ctx = ctx;
        this.width = opt.width;
        this.logicalH = opt.minHeight;
        this.resize();
        new ResizeObserver(() => this.resize()).observe(frame.parentElement ?? document.body);
    }
    get height() {
        return this.logicalH;
    }
    /** 크기가 바뀔 때마다 부른다. 등록하는 순간에도 한 번 부른다. */
    onResize(fn) {
        this.listeners.push(fn);
        fn(this.frame.clientWidth, this.frame.clientHeight, this.logicalH);
    }
    resize() {
        const box = (this.frame.parentElement ?? document.body).getBoundingClientRect();
        if (box.width === 0 || box.height === 0)
            return;
        const { width, minHeight, maxHeight, maxDpr } = this.opt;
        this.logicalH = Math.round(Math.min(maxHeight, Math.max(minHeight, (box.height / box.width) * width)));
        this.scale = Math.min(box.width / width, box.height / this.logicalH);
        this.dpr = Math.min(window.devicePixelRatio || 1, maxDpr);
        // 반올림 오차로 화면 끝에 틈이 생기지 않게 올림하되 상자를 넘지 않는다
        const cssW = Math.min(Math.ceil(width * this.scale), Math.floor(box.width));
        const cssH = Math.min(Math.ceil(this.logicalH * this.scale), Math.floor(box.height));
        this.frame.style.width = `${cssW}px`;
        this.frame.style.height = `${cssH}px`;
        this.canvas.width = Math.floor(cssW * this.dpr);
        this.canvas.height = Math.floor(cssH * this.dpr);
        for (const fn of this.listeners)
            fn(cssW, cssH, this.logicalH);
    }
    /** 화면(클라이언트) 좌표를 논리 좌표로 바꾼다. */
    toLogical(clientX, clientY) {
        const rect = this.canvas.getBoundingClientRect();
        return {
            x: ((clientX - rect.left) / rect.width) * this.width,
            y: ((clientY - rect.top) / rect.height) * this.height,
        };
    }
    beginFrame() {
        const s = this.scale * this.dpr;
        this.ctx.setTransform(s, 0, 0, s, 0, 0);
        this.ctx.clearRect(0, 0, this.width, this.height);
    }
    roundRect(x, y, w, h, radius, fill, stroke, lineWidth = 2) {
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
    circle(x, y, radius, fill, stroke, lineWidth = 2) {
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
    text(str, x, y, style) {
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
    measure(str, size, weight = 400) {
        this.ctx.font = `${weight} ${size}px ${this.opt.font}`;
        return this.ctx.measureText(str).width;
    }
    withAlpha(alpha, draw) {
        const prev = this.ctx.globalAlpha;
        this.ctx.globalAlpha = alpha;
        draw();
        this.ctx.globalAlpha = prev;
    }
}
