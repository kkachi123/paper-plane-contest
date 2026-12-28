import { dexBooks } from '../../config/dex.js';
/** 이벤트에서 도감의 이름표를 만드는 법. 목록을 만들 때와 등록할 때 같은 것을 쓴다. */
export const dexKey = {
    monster: (id) => `monster:${id}`,
    skill: (id) => `skill:${id}`,
    build: (group) => `skill:${group}.build`,
    ultimate: (group) => `skill:${group}.ultimate`,
    item: (id) => `item:${id}`,
};
/** 게임 설정에서 도감의 목록을 만든다. 몬스터, 스킬, 아이템을 설정에 더하면 도감에도 저절로 들어간다. */
export const dexPages = ({ encounters, enemies, skills, groups, items }, biomes, text) => {
    const monster = (id, sort, place) => ({ key: dexKey.monster(id), name: enemies[id].name, sort, place, art: { shape: enemies[id].shape, tier: sort === 'boss' ? 'boss' : 'normal' } });
    const icon = (key, name, sort, place, badge) => ({ key, name, sort, place, art: { badge } });
    const skillsOf = (group, place) => skills.filter((s) => s.group === group).map((s) => icon(dexKey.skill(s.id), s.name, 'skill', place, s.badge));
    const { dex } = text;
    return {
        monster: biomes.map(({ id, name }) => {
            const { roles, boss } = encounters[id];
            return { title: name, entries: [monster(roles.rusher, 'rusher', name), monster(roles.weaver, 'weaver', name), monster(roles.gunner, 'gunner', name), monster(boss, 'boss', name)] };
        }),
        skill: [
            ...groups.map((g) => ({ title: g.name, entries: skillsOf(g.id, g.name) })),
            { title: dex.build, entries: groups.map((g) => icon(dexKey.build(g.id), g.build.name, 'skill', `${g.name} ${dex.build}`, g.build.badge)) },
            { title: text.ultimate, entries: groups.map((g) => icon(dexKey.ultimate(g.id), g.ultimate.name, 'skill', `${g.name} ${text.ultimate}`, g.ultimate.badge)) },
            { title: text.noGroup, entries: skillsOf(undefined, text.noGroup) },
        ],
        item: [{ title: dex.item, entries: items.map((i) => icon(dexKey.item(i.id), i.name, 'item', dex.item, { ...i.badge, color: i.color })) }],
    };
};
export const dexEntries = (pages) => dexBooks.flatMap((book) => pages[book].flatMap((row) => row.entries));
