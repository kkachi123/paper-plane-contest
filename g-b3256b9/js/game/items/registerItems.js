import { BoostItem } from './BoostItem.js';
import { num } from './IItemEffect.js';
import { ShieldItem } from './ShieldItem.js';
import { TwinsItem } from './TwinsItem.js';
/** 아이템의 동작(kind) 등록. 새 아이템은 여기 한 줄 추가하고, 기억할 것이 있을 때만 클래스를 만든다. */
export const registerItems = (items) => {
    items
        .register('boost', (d, c) => new BoostItem(d, c))
        .register('shield', (_d, c) => new ShieldItem(c))
        .register('twins', (d, c) => new TwinsItem(d, c))
        /** 화면의 적 탄을 모두 없애고, 보이는 적을 모두 때린다 */
        .register('firework', (d, { world, combat, stats, events }) => ({
        start() {
            world.clearHostile();
            events.emit('fireworked', {});
            combat.blast(world.enemies, world.player, Infinity, num(d, 'damage') * stats.damageMul);
        },
    }))
        /** 체력을 채운다. 다치지 않았으면 나오지 않는다 */
        .register('heal', (d, { world: { player } }) => ({
        get useful() {
            return player.hp < player.maxHp;
        },
        start() {
            player.health.heal(num(d, 'hp'), player.maxHp);
        },
    }))
        /** 적과 적의 탄만 느리게 흐른다 */
        .register('clock', (d, { world }) => ({
        start() {
            world.foePace = num(d, 'pace');
        },
        end() {
            world.foePace = 1;
        },
    }));
};
