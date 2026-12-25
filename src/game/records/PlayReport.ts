import type { Counts, PlayLog, PlayRecord } from './PlayLog.js';

export interface ReportRules {
  quickRestartSec: number;
  streakSec: number;
  topCauses: number;
}

/** 기록 화면과 복사 글이 함께 쓰는 요약. */
export interface PlayReport {
  runs: number;
  /** 수치를 바꾼 채 해서 판정에서 뺀 판 수 */
  tunedRuns: number;
  longestStreak: number;
  /** 바로 재시작한 비율(0~1). 셀 판이 없으면 null */
  quickRestart: number | null;
  medianSec: number;
  medianMeters: number;
  bestMeters: number;
  medianLevel: number;
  bosses: number;
  gold: number;
  causes: [string, number][];
  offered: Counts;
  picked: Counts;
  purchases: Counts;
}

const median = (list: number[]): number => {
  if (list.length === 0) return 0;
  const s = [...list].sort((a, b) => a - b);
  const mid = s.length >> 1;
  return s.length % 2 ? s[mid] : (s[mid - 1] + s[mid]) / 2;
};

const merge = (list: Counts[]): Counts => {
  const out: Counts = {};
  for (const c of list) for (const [k, n] of Object.entries(c)) out[k] = (out[k] ?? 0) + n;
  return out;
};

const streak = (runs: PlayRecord[], within: number): number => {
  let best = 0;
  let now = 0;
  for (const r of runs) {
    best = Math.max(best, ++now);
    if (r.restartSec === null || r.restartSec > within) now = 0;
  }
  return best;
};

/** 쌓인 기록을 판정에 쓰는 지표로 바꾼다. 수치를 바꾼 판은 섞지 않는다. */
export const createReport = ({ runs: all, purchases }: PlayLog['data'], rules: ReportRules): PlayReport => {
  const runs = all.filter((r) => !r.tuned);
  // 마지막 판은 아직 다시 할지 알 수 없으므로 비율에서 뺀다
  const settled = runs.filter((r) => r.restartSec !== null || r !== all[all.length - 1]);
  const quick = settled.filter((r) => r.restartSec !== null && r.restartSec <= rules.quickRestartSec);
  const causes = merge(runs.map((r) => ({ [r.cause]: 1 })));
  return {
    runs: runs.length,
    tunedRuns: all.length - runs.length,
    longestStreak: streak(runs, rules.streakSec),
    quickRestart: settled.length ? quick.length / settled.length : null,
    medianSec: median(runs.map((r) => r.sec)),
    medianMeters: median(runs.map((r) => r.meters)),
    bestMeters: Math.max(0, ...runs.map((r) => r.meters)),
    medianLevel: median(runs.map((r) => r.level)),
    bosses: runs.reduce((s, r) => s + r.bosses, 0),
    gold: runs.reduce((s, r) => s + r.gold, 0),
    causes: Object.entries(causes).sort((a, b) => b[1] - a[1]).slice(0, rules.topCauses),
    offered: merge(runs.map((r) => r.offered)),
    picked: merge(runs.map((r) => r.picked)),
    purchases: merge(purchases.map((p) => ({ [p.id]: 1 }))),
  };
};
