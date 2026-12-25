import type { TuningParam } from './TuningParam.js';
import type { TuningStore } from './TuningStore.js';

export interface TuningPanelText {
  title: string;
  reset: string;
  close: string;
  hint: string;
}

/** TuningStore의 수치를 슬라이더로 보여 주는 DOM 패널. 어떤 게임이든 재사용한다. */
export class TuningPanel {
  private readonly root: HTMLElement;
  private readonly inputs = new Map<string, { input: HTMLInputElement; out: HTMLOutputElement }>();
  private openState = false;

  constructor(
    host: HTMLElement,
    private readonly store: TuningStore,
    private readonly text: TuningPanelText,
    private readonly onToggle: (open: boolean) => void,
  ) {
    this.root = document.createElement('aside');
    this.root.className = 'tuning';
    this.root.hidden = true;
    this.root.setAttribute('aria-label', text.title);
    host.appendChild(this.root);
    this.build();
  }

  get isOpen(): boolean {
    return this.openState;
  }

  open(): void {
    this.sync();
    this.root.hidden = false;
    this.openState = true;
    this.onToggle(true);
  }

  close(): void {
    this.root.hidden = true;
    this.openState = false;
    this.onToggle(false);
  }

  private build(): void {
    const head = document.createElement('header');
    const h = document.createElement('h2');
    h.textContent = this.text.title;
    const close = this.button(this.text.close, () => this.close());
    head.append(h, close);

    const hint = document.createElement('p');
    hint.className = 'hint';
    hint.textContent = this.text.hint;

    const body = document.createElement('div');
    body.className = 'rows';
    let group = '';
    for (const p of this.store.params) {
      if (p.group !== group) {
        group = p.group;
        const g = document.createElement('h3');
        g.textContent = group;
        body.appendChild(g);
      }
      body.appendChild(this.row(p));
    }

    const reset = this.button(this.text.reset, () => {
      this.store.resetAll();
      this.sync();
    });
    reset.className = 'reset';
    this.root.append(head, hint, body, reset);
  }

  private row(p: TuningParam): HTMLElement {
    const label = document.createElement('label');
    const name = document.createElement('span');
    name.textContent = p.label;
    const out = document.createElement('output');
    const input = document.createElement('input');
    input.type = 'range';
    input.id = `tune-${p.id}`;
    input.min = String(p.min);
    input.max = String(p.max);
    input.step = String(p.step);
    input.addEventListener('input', () => {
      this.store.set(p, Number(input.value));
      this.syncRow(p);
    });
    label.append(name, out, input);
    this.inputs.set(p.id, { input, out });
    return label;
  }

  private button(text: string, onClick: () => void): HTMLButtonElement {
    const b = document.createElement('button');
    b.type = 'button';
    b.textContent = text;
    b.addEventListener('click', onClick);
    return b;
  }

  private sync(): void {
    for (const p of this.store.params) this.syncRow(p);
  }

  private syncRow(p: TuningParam): void {
    const el = this.inputs.get(p.id);
    if (!el) return;
    const v = this.store.value(p);
    el.input.value = String(v);
    const decimals = (String(p.step).split('.')[1] ?? '').length;
    el.out.textContent = v.toFixed(decimals);
    el.out.classList.toggle('changed', !this.store.isDefault(p));
  }
}
