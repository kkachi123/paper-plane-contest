import type { SurveyQuestion } from '../../config/survey.js';
import type { TextDef } from '../../config/text.js';
import type { SkillDef, UpgradeDef } from '../../config/types.js';
import type { PlayReport } from './PlayReport.js';
import type { SurveyAnswers } from './SurveyStore.js';

export interface ReportSection {
  title: string;
  rows: [string, string][];
}

const num = (n: number): string => Math.round(n).toLocaleString('ko-KR');

/** 요약을 화면과 복사 글이 함께 쓰는 줄 목록으로 바꾼다. */
export const reportSections = (rep: PlayReport, defs: { skills: SkillDef[]; upgrades: UpgradeDef[] }, all: TextDef): ReportSection[] => {
  const t = all.recordsPanel;
  const orNone = (rows: [string, string][]): [string, string][] => (rows.length ? rows : [[t.none, '']]);
  return [
    {
      title: t.summary,
      rows: [
        [t.runs, num(rep.runs)],
        [t.quick, rep.quickRestart === null ? '-' : `${Math.round(rep.quickRestart * 100)}%`],
        [t.streak, num(rep.longestStreak)],
        [t.length, `${num(rep.medianSec)}${all.seconds}`],
        [t.distance, `${num(rep.medianMeters)}${all.meter} / ${num(rep.bestMeters)}${all.meter}`],
        [t.level, num(rep.medianLevel)],
        [t.bosses, num(rep.bosses)],
        [t.gold, num(rep.gold)],
        ...(rep.tunedRuns ? [[t.tuned, num(rep.tunedRuns)] as [string, string]] : []),
      ],
    },
    { title: t.causes, rows: orNone(rep.causes.map(([name, n]) => [name, `${n}${t.count}`])) },
    { title: t.skills, rows: orNone(defs.skills.filter((s) => rep.offered[s.id]).map((s) => [s.name, `${rep.picked[s.id] ?? 0} / ${rep.offered[s.id]}`])) },
    { title: t.upgrades, rows: orNone(defs.upgrades.filter((u) => rep.purchases[u.id]).map((u) => [u.name, `${rep.purchases[u.id]}${t.count}`])) },
  ];
};

/** 대화에 붙여 넣을 글. */
export const reportText = (sections: ReportSection[], questions: SurveyQuestion[], answers: SurveyAnswers, all: TextDef): string => {
  const t = all.recordsPanel;
  const survey: ReportSection = { title: t.survey, rows: questions.map((q) => [q.label, answers[q.id] || '-']) };
  return [`${t.reportTitle} (${all.version})`, ...[...sections, survey].map((s) => [`[${s.title}]`, ...s.rows.map(([k, v]) => (v ? `- ${k}: ${v}` : `- ${k}`))].join('\n'))].join('\n\n');
};
