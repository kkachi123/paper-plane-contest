import { isStatKey } from '../PlayerStats.js';
import { BombAbility } from './BombAbility.js';
import { num, type AbilityRegistry } from './IAbility.js';
import { RamAbility } from './RamAbility.js';

/** 비행기 능력의 동작(kind) 등록. 새 능력은 여기 한 줄 추가하고, 매 프레임 일해야 할 때만 클래스를 만든다. */
export const registerAbilities = (abilities: AbilityRegistry): void => {
  abilities
    /** params에 적은 능력치를 모두 올린다. 최대 체력이 늘면 그만큼 채우고 시작한다 */
    .register('stats', (d, { stats, world: { player } }) => {
      const before = player.maxHp;
      for (const key of Object.keys(d.params)) {
        if (!isStatKey(key)) throw new Error(`Ability: unknown stat '${key}'`);
        stats[key] += num(d, key);
      }
      player.health.heal(player.maxHp - before, player.maxHp);
      return {};
    })
    /** 스킬을 고르고 출발한다 */
    .register('headStart', (d, { level }) => {
      level.grantPicks(num(d, 'picks'));
      return {};
    })
    .register('ram', (d, c) => new RamAbility(d, c))
    .register('bomb', (d, c) => new BombAbility(d, c));
};
