import { Registry } from '../../core/Registry.js';

/** 탄이 퍼지는 모양: 조준 각도와 몇 번째 발사인지를 받아 쏠 각도들(라디안)을 돌려준다. */
export type ShotPattern = (aim: number, volley: number, params: Record<string, number>) => number[];

export class ShotPatternRegistry extends Registry<ShotPattern> {
  constructor() {
    super('shot pattern');
  }
}

const RAD = Math.PI / 180;

/** 기체를 향해 count발을 spreadDeg 안에 고르게 편다. count가 1이면 조준탄. */
const fan: ShotPattern = (aim, _volley, { count, spreadDeg }) =>
  Array.from({ length: count }, (_, i) => aim + (count > 1 ? (i / (count - 1) - 0.5) * spreadDeg * RAD : 0));

/** 사방으로 count발. 쏠 때마다 turnDeg씩 돌아가서, 간격이 짧으면 소용돌이가 된다. */
const ring: ShotPattern = (_aim, volley, { count, turnDeg }) => Array.from({ length: count }, (_, i) => (i / count) * Math.PI * 2 + volley * turnDeg * RAD);

/** 기본 모양 등록. 새 모양은 함수를 만들고 여기 한 줄 추가. */
export const registerShotPatterns = (patterns: ShotPatternRegistry): void => {
  patterns.register('fan', fan).register('ring', ring);
};
