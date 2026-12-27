import type { BadgeDef } from '../../config/badges.js';
import { dexBooks, type DexSort, type DexBookId } from '../../config/dex.js';
import type { BiomeDef } from '../../config/scenery.js';
import type { TextDef } from '../../config/text.js';
import type { EnemyTier, GameConfig } from '../../config/types.js';

/** 도감에 그리는 그림: 적이거나 네모 아이콘 */
export type DexArt = { shape: string; tier: EnemyTier } | { badge: BadgeDef };

/** 도감 한 칸. 확률과 소개는 config/dex.ts에 있다. */
export interface DexEntry {
  /** 종류까지 붙인 이름표. 부메랑처럼 적과 스킬의 id가 같아도 겹치지 않는다 */
  key: string;
  name: string;
  sort: DexSort;
  /** 어디서 만나는지, 또는 어느 분류인지 */
  place: string;
  art: DexArt;
}

/** 한 줄로 늘어놓는 묶음 */
export interface DexRow {
  title: string;
  entries: readonly DexEntry[];
}

export type DexPages = Readonly<Record<DexBookId, readonly DexRow[]>>;

/** 이벤트에서 도감의 이름표를 만드는 법. 목록을 만들 때와 등록할 때 같은 것을 쓴다. */
export const dexKey = {
  monster: (id: string): string => `monster:${id}`,
  skill: (id: string): string => `skill:${id}`,
  build: (group: string): string => `skill:${group}.build`,
  ultimate: (group: string): string => `skill:${group}.ultimate`,
  item: (id: string): string => `item:${id}`,
} as const;

/** 게임 설정에서 도감의 목록을 만든다. 몬스터, 스킬, 아이템을 설정에 더하면 도감에도 저절로 들어간다. */
export const dexPages = ({ encounters, enemies, skills, groups, items }: GameConfig, biomes: readonly BiomeDef[], text: TextDef): DexPages => {
  const monster = (id: string, sort: DexSort, place: string): DexEntry => ({ key: dexKey.monster(id), name: enemies[id].name, sort, place, art: { shape: enemies[id].shape, tier: sort === 'boss' ? 'boss' : 'normal' } });
  const icon = (key: string, name: string, sort: DexSort, place: string, badge: BadgeDef): DexEntry => ({ key, name, sort, place, art: { badge } });
  const skillsOf = (group: string | undefined, place: string): DexEntry[] => skills.filter((s) => s.group === group).map((s) => icon(dexKey.skill(s.id), s.name, 'skill', place, s.badge));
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

export const dexEntries = (pages: DexPages): DexEntry[] => dexBooks.flatMap((book) => pages[book].flatMap((row) => row.entries));
