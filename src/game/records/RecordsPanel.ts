import { reportRules, survey, type SurveyQuestion } from '../../config/survey.js';
import type { TextDef } from '../../config/text.js';
import type { GameConfig } from '../../config/types.js';
import { SheetPanel } from '../../core/ui/SheetPanel.js';
import type { UpgradeService } from '../economy/UpgradeService.js';
import type { Wallet } from '../economy/Wallet.js';
import type { PlayLog } from './PlayLog.js';
import { createReport } from './PlayReport.js';
import { reportSections, reportText } from './reportText.js';
import type { SurveyStore } from './SurveyStore.js';

export interface RecordsDeps {
  config: GameConfig;
  text: TextDef;
  playLog: PlayLog;
  surveys: SurveyStore;
  wallet: Wallet;
  upgrades: UpgradeService;
}

/** 플레이 기록 요약, 설문, 기록 복사를 한곳에 모은 판. */
export class RecordsPanel extends SheetPanel {
  private readonly body = SheetPanel.el('div');

  constructor(
    host: HTMLElement,
    private readonly deps: RecordsDeps,
    onToggle: (open: boolean) => void,
  ) {
    super(host, deps.text.recordsPanel, onToggle);
    this.root.append(this.body);
  }

  protected refresh(): void {
    const { config, text, playLog, surveys, wallet, upgrades } = this.deps;
    const t = text.recordsPanel;
    const { data } = playLog;
    const sections = reportSections(createReport(data, reportRules), config, text);
    this.body.replaceChildren();
    if (data.runs.length === 0) this.body.append(SheetPanel.el('p', 'hint', t.empty));
    else for (const s of sections) this.body.append(SheetPanel.el('h3', '', s.title), this.table(s.rows));

    this.body.append(SheetPanel.el('h3', '', t.survey), SheetPanel.el('p', 'hint', t.surveyHint), ...survey.map((q) => this.question(q)));
    this.body.append(...this.copyArea(() => reportText(sections, survey, surveys.answers, text)));
    this.body.append(
      this.dangerButton(t.clearRecords, () => {
        playLog.clear();
        surveys.clear();
      }),
      this.dangerButton(t.clearSave, () => {
        wallet.clear();
        upgrades.clear();
      }),
    );
  }

  private table(rows: [string, string][]): HTMLElement {
    const dl = SheetPanel.el('dl');
    for (const [k, v] of rows) dl.append(SheetPanel.el('dt', '', k), SheetPanel.el('dd', '', v));
    return dl;
  }

  private question(q: SurveyQuestion): HTMLElement {
    const { surveys } = this.deps;
    const box = SheetPanel.el('fieldset');
    box.append(SheetPanel.el('legend', '', q.ask));
    if (q.kind === 'memo') {
      const memo = SheetPanel.el('textarea');
      memo.rows = 2;
      memo.setAttribute('aria-label', q.ask);
      memo.value = surveys.answers[q.id] ?? '';
      memo.addEventListener('input', () => surveys.set(q.id, memo.value));
      box.append(memo);
      return box;
    }
    const row = SheetPanel.el('div', 'choices');
    for (const c of q.choices ?? []) {
      const input = SheetPanel.el('input');
      input.type = 'radio';
      input.name = `survey-${q.id}`;
      input.checked = surveys.answers[q.id] === c;
      input.addEventListener('change', () => surveys.set(q.id, c));
      const label = SheetPanel.el('label', q.kind);
      label.append(input, SheetPanel.el('span', '', c));
      row.append(label);
    }
    box.append(row);
    return box;
  }

  /** 자동 복사가 막힌 곳에서도 직접 복사할 수 있게 글을 함께 보여 준다. */
  private copyArea(make: () => string): HTMLElement[] {
    const t = this.deps.text.recordsPanel;
    const status = SheetPanel.el('p', 'hint');
    status.setAttribute('role', 'status');
    const out = SheetPanel.el('textarea', 'report');
    out.readOnly = true;
    out.rows = 8;
    out.hidden = true;
    out.setAttribute('aria-label', t.reportTitle);
    const copy = async (): Promise<void> => {
      out.value = make();
      out.hidden = false;
      try {
        await navigator.clipboard.writeText(out.value);
        status.textContent = t.copied;
      } catch {
        out.select();
        status.textContent = document.execCommand('copy') ? t.copied : t.copyFailed;
      }
    };
    return [SheetPanel.button(t.copy, () => void copy(), 'wide'), status, out];
  }

  /** 실수로 지우지 않게 두 번 눌러야 하는 버튼. */
  private dangerButton(text: string, run: () => void): HTMLElement {
    let armed = false;
    const b = SheetPanel.button(
      text,
      () => {
        if (!armed) {
          armed = true;
          b.textContent = this.deps.text.recordsPanel.confirm;
          return;
        }
        run();
        this.refresh();
      },
      'wide plain',
    );
    return b;
  }
}
