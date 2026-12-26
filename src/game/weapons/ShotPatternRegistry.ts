import { Registry } from '../../core/Registry.js';
import type { Vec2 } from '../../core/math.js';

/** 쏘는 순간의 상황. */
export interface ShotMoment {
  /** 기체를 향한 각도(라디안) */
  aim: number;
  /** 몇 번째 발사인지 */
  volley: number;
  from: Vec2;
  target: Vec2;
}

/** 쏠 탄 하나. x는 쏘는 쪽이 아닌 곳에서 나올 때, pace는 빠르기가 다를 때만 준다. */
export interface ShotLine {
  angle: number;
  x?: number;
  pace?: number;
}

/** 탄이 퍼지는 모양: 쏘는 순간의 상황을 받아 쏠 탄들을 돌려준다. */
export type ShotPattern = (at: ShotMoment, params: Record<string, number>) => ShotLine[];

export class ShotPatternRegistry extends Registry<ShotPattern> {
  constructor() {
    super('shot pattern');
  }
}

const RAD = Math.PI / 180;
const DOWN = Math.PI / 2;
const times = <T>(n: number, make: (i: number) => T): T[] => Array.from({ length: n }, (_, i) => make(i));
/** count개를 -0.5~0.5에 고르게 편 i번째 자리. 하나면 가운데 */
const spread = (i: number, count: number): number => (count > 1 ? i / (count - 1) - 0.5 : 0);

/** 기체를 향해 count발을 spreadDeg 안에 고르게 편다. count가 1이면 조준탄. */
const fan: ShotPattern = ({ aim }, { count, spreadDeg }) => times(count, (i) => ({ angle: aim + spread(i, count) * spreadDeg * RAD }));

/** 사방으로 count발. 쏠 때마다 turnDeg씩 돌아가서, 간격이 짧으면 소용돌이가 된다. */
const ring: ShotPattern = ({ volley }, { count, turnDeg }) => times(count, (i) => ({ angle: (i / count) * Math.PI * 2 + volley * turnDeg * RAD }));

/** 화면을 가로지르는 막. count칸 가운데 gap칸이 비고, 빈 곳은 쏠 때마다 step칸씩 옮겨 간다. */
const curtain: ShotPattern = ({ volley }, { count, gap, step, width }) => {
  const hole = (volley * step) % (count - gap + 1);
  return times(count, (i) => i).filter((i) => i < hole || i >= hole + gap).map((i) => ({ angle: DOWN, x: ((i + 0.5) / count) * width }));
};

/** 사방으로 count발. 느린 탄과 빠른 탄이 번갈아 나가 꽃처럼 벌어진다. */
const bloom: ShotPattern = ({ volley }, { count, turnDeg, slow }) => times(count, (i) => ({ angle: (i / count) * Math.PI * 2 + volley * turnDeg * RAD, pace: i % 2 ? slow : 1 }));

/** 화면 양쪽 끝에서 기체를 향해 조여 온다. 한쪽마다 count발. */
const pincer: ShotPattern = ({ from, target }, { count, spreadDeg, inset, width }) =>
  [inset, width - inset].flatMap((x) => times(count, (i) => ({ x, angle: Math.atan2(target.y - from.y, target.x - x) + spread(i, count) * spreadDeg * RAD })));

/** 서로 반대로 도는 소용돌이 두 개. */
const twin: ShotPattern = ({ volley }, { count, turnDeg }) =>
  [1, -1].flatMap((side) => times(count, (i) => ({ angle: DOWN + (i / count) * Math.PI * 2 + side * volley * turnDeg * RAD })));

/** 기체를 향해 길게 늘어선 창. 갈래(lines)마다 length발이 slow부터 1까지 다른 빠르기로 난다. */
const lance: ShotPattern = ({ aim }, { lines, spreadDeg, length, slow }) =>
  times(lines, (l) => times(length, (i) => ({ angle: aim + spread(l, lines) * spreadDeg * RAD, pace: slow + (1 - slow) * (i / (length - 1)) }))).flat();

/** 아래쪽을 좌우로 쓸며 쏜다. swingDeg만큼 벌어지고 every번 쏘면 한 번 오간다. */
const sweep: ShotPattern = ({ volley }, { count, gapDeg, swingDeg, every }) =>
  times(count, (i) => ({ angle: DOWN + (Math.sin((volley / every) * Math.PI * 2) * swingDeg + (i - (count - 1) / 2) * gapDeg) * RAD }));

/** 기본 모양 등록. 새 모양은 함수를 만들고 여기 한 줄 추가. */
export const registerShotPatterns = (patterns: ShotPatternRegistry): void => {
  patterns.register('fan', fan).register('ring', ring);
  patterns.register('curtain', curtain).register('bloom', bloom).register('pincer', pincer).register('twin', twin).register('lance', lance).register('sweep', sweep);
};
