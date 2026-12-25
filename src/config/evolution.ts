import type { EvolutionDef } from './types.js';

/** 비행기 진화. 레벨 everyLevels마다 다음 단계가 된다. 단계는 항목만 추가하면 늘어난다. */
export const evolution: EvolutionDef = {
  everyLevels: 5,
  damagePerStage: 0.1,
  stages: [
    { name: '그냥 종이비행기', plane: 'dart' },
    { name: '좀 접은 비행기', plane: 'glider' },
    { name: '많이 접은 비행기', plane: 'jet' },
    { name: '테이프로 로켓 붙인 비행기', plane: 'rocket' },
    { name: '천하제일 비행기', plane: 'champion' },
  ],
};
