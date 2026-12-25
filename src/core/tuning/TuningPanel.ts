import { SheetPanel } from '../ui/SheetPanel.js';
import type { TuningParam } from './TuningParam.js';
import type { TuningStore } from './TuningStore.js';

export interface TuningPanelText {
  title: string;
  reset: string;
  close: string;
  hint: string;
}

/** TuningStore의 수치를 슬라이더로 보여 주는 DOM 패널. 어떤 게임이든 재사용한다. */
export class TuningPanel extends SheetPanel {
  private readonly inputs = new Map<string, { input: HTMLInputElement; out: HTMLOutputElement }>();

  constructor(
    host: HTMLElement,
    private readonly store: TuningStore,
    text: TuningPanelText,
    onToggle: (open: boolean) => void,
  ) {
    super(host, text, onToggle);
    const body = SheetPanel.el('div');
    let group = '';
    for (const p of store.params) {
      if (p.group !== group) {
        group = p.group;
        body.append(SheetPanel.el('h3', '', group));
      }
      body.append(this.row(p));
    }
    const reset = (): void => {
      store.resetAll();
      this.refresh();
    };
    this.root.append(SheetPanel.el('p', 'hint', text.hint), body, SheetPanel.button(text.reset, reset, 'wide'));
  }

  private row(p: TuningParam): HTMLElement {
    const label = SheetPanel.el('label', 'slider');
    const out = SheetPanel.el('output');
    const input = SheetPanel.el('input');
    input.type = 'range';
    input.id = `tune-${p.id}`;
    input.min = String(p.min);
    input.max = String(p.max);
    input.step = String(p.step);
    input.addEventListener('input', () => {
      this.store.set(p, Number(input.value));
      this.refreshRow(p);
    });
    label.append(SheetPanel.el('span', '', p.label), out, input);
    this.inputs.set(p.id, { input, out });
    return label;
  }

  protected refresh(): void {
    for (const p of this.store.params) this.refreshRow(p);
  }

  private refreshRow(p: TuningParam): void {
    const el = this.inputs.get(p.id);
    if (!el) return;
    const v = this.store.value(p);
    el.input.value = String(v);
    const decimals = (String(p.step).split('.')[1] ?? '').length;
    el.out.textContent = v.toFixed(decimals);
    el.out.classList.toggle('changed', !this.store.isDefault(p));
  }
}
