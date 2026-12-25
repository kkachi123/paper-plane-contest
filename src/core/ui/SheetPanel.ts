/** 화면 아래에서 올라오는 DOM 판의 공통 틀: 제목, 닫기, 열고 닫을 때 게임 멈추기. 내용은 이어받는 쪽이 채운다. */
export abstract class SheetPanel {
  protected readonly root: HTMLElement;
  private openState = false;

  constructor(
    host: HTMLElement,
    text: { title: string; close: string },
    private readonly onToggle: (open: boolean) => void,
  ) {
    this.root = SheetPanel.el('aside', 'sheet');
    this.root.hidden = true;
    this.root.setAttribute('aria-label', text.title);
    const head = document.createElement('header');
    head.append(SheetPanel.el('h2', '', text.title), SheetPanel.button(text.close, () => this.close()));
    this.root.append(head);
    host.appendChild(this.root);
  }

  get isOpen(): boolean {
    return this.openState;
  }

  open(): void {
    this.refresh();
    this.root.hidden = false;
    this.root.scrollTop = 0;
    this.openState = true;
    this.onToggle(true);
  }

  close(): void {
    this.root.hidden = true;
    this.openState = false;
    this.onToggle(false);
  }

  /** 열 때마다 내용을 지금 값으로 맞춘다. */
  protected abstract refresh(): void;

  protected static el<K extends keyof HTMLElementTagNameMap>(tag: K, className = '', text = ''): HTMLElementTagNameMap[K] {
    const e = document.createElement(tag);
    if (className) e.className = className;
    if (text) e.textContent = text;
    return e;
  }

  protected static button(text: string, onClick: () => void, className = ''): HTMLButtonElement {
    const b = SheetPanel.el('button', className, text);
    b.type = 'button';
    b.addEventListener('click', onClick);
    return b;
  }
}
