/** 그림이 놓인 자리. 그림판의 픽셀 단위 */
export interface Region {
  img: HTMLCanvasElement;
  sx: number;
  sy: number;
  sw: number;
  sh: number;
}

/** 이웃한 그림이 묻어 나오지 않게 비워 두는 틈(px) */
const GAP = 2;

/**
 * 작은 그림들을 큰 그림판 한 장에 줄 맞춰 모은다(아틀라스). 같은 장의 그림을 잇달아 찍으면 한 번에 묶여 그려진다.
 * 자리가 모자라면 새 장을 쓴다.
 */
export class SpriteSheet {
  private page: HTMLCanvasElement | null = null;
  private x = 0;
  private y = 0;
  private rowH = 0;

  constructor(private readonly side: number) {}

  /** 가로 sw, 세로 sh의 빈자리를 내준다. */
  place(sw: number, sh: number): Region {
    if (this.x + sw + GAP > this.side) this.nextRow();
    if (!this.page || this.y + sh + GAP > this.side) this.page = this.newPage();
    const at = { img: this.page, sx: this.x, sy: this.y, sw, sh };
    this.x += sw + GAP;
    this.rowH = Math.max(this.rowH, sh + GAP);
    return at;
  }

  private nextRow(): void {
    this.x = 0;
    this.y += this.rowH;
    this.rowH = 0;
  }

  private newPage(): HTMLCanvasElement {
    const img = document.createElement('canvas');
    img.width = img.height = this.side;
    this.x = this.y = this.rowH = 0;
    return img;
  }
}
