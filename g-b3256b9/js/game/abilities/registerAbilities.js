import { isStatKey } from '../PlayerStats.js';
import { BombAbility } from './BombAbility.js';
import { DashWaveAbility } from './DashWaveAbility.js';
import { num, str } from './IAbility.js';
import { RamAbility } from './RamAbility.js';
import { ReviveAbility } from './ReviveAbility.js';
/** 비행기 능력의 동작(kind) 등록. 새 능력은 여기 한 줄 추가하고, 매 프레임 일해야 할 때만 클래스를 만든다. */
export const registerAbilities = (abilities) => {
    abilities
        /** params에 적은 능력치를 모두 올린다. 최대 체력이 늘면 그만큼 채우고 시작한다 */
        .register('stats', (d, { stats, world: { player } }) => {
        const before = player.maxHp;
        for (const key of Object.keys(d.params)) {
            if (!isStatKey(key))
                throw new Error(`Ability: unknown stat '${key}'`);
            stats[key] += num(d, key);
        }
        player.health.heal(player.maxHp - before, player.maxHp);
        return {};
    })
        /** 스킬을 고르고 출발한다. group을 적으면 그 분류의 카드만 나온다 */
        .register('headStart', (d, { level, draft }) => {
        level.grantPicks(num(d, 'picks'));
        if (d.params.group !== undefined)
            draft.openWith(str(d, 'group'), num(d, 'picks'));
        return {};
    })
        /** 레벨업마다 이 분류의 카드가 적어도 한 장은 나온다 */
        .register('groupCard', (d, { draft }) => {
        draft.favor(str(d, 'group'));
        return {};
    })
        /** 빌드 스킬의 한 부분(part)을 키운다. 나머지 params를 그 부분의 숫자에 더한다 */
        .register('buildBoost', (d, { skills }) => {
        const { part: _, ...extra } = d.params;
        skills.tune(str(d, 'part'), Object.fromEntries(Object.keys(extra).map((key) => [key, num(d, key)])));
        return {};
    })
        /** 맞은 순간 바람이 일어 둘레의 탄을 날려 보낸다 */
        .register('gust', (d, { events, world }) => {
        events.on('playerHit', ({ hp }) => {
            if (hp <= 0)
                return;
            const { x, y } = world.player;
            const reach = num(d, 'reach');
            world.clearHostile({ x, y }, reach);
            events.emit('gusted', { x, y, reach });
        });
        return {};
    })
        .register('dashWave', (d, c) => new DashWaveAbility(d, c))
        .register('ram', (d, c) => new RamAbility(d, c))
        .register('revive', (d, c) => new ReviveAbility(d, c))
        .register('bomb', (d, c) => new BombAbility(d, c));
};
