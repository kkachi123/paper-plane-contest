import type { EncounterDef } from './types.js';

/** 처음 세 맵을 다시 만났을 때 */
const again = { moveMul: 1.65, fireRateMul: 1.4, bulletSpeedMul: 1.15 };

/** 풍경별 출연표. 키는 BiomeDef.id. 풍경을 추가하면 여기에 한 줄을 더한다. */
export const encounters: Record<string, EncounterDef> = {
  playground: { roles: { rusher: 'pigeon', weaver: 'dodgeball', gunner: 'stormCloud' }, boss: 'pigeonKing', again },
  egypt: { roles: { rusher: 'scarab', weaver: 'cobra', gunner: 'mummyCat' }, boss: 'pharaohCat', again },
  field: { roles: { rusher: 'ladybug', weaver: 'bee', gunner: 'dandelion' }, boss: 'queenBee', again },
  paris: { roles: { rusher: 'baguette', weaver: 'macaron', gunner: 'coffee' }, boss: 'bulldogBaker' },
  forest: { roles: { rusher: 'pinecone', weaver: 'squirrel', gunner: 'owl' }, boss: 'owlKing' },
  greatWall: { roles: { rusher: 'dumpling', weaver: 'kite', gunner: 'cracker' }, boss: 'pandaMaster' },
  sea: { roles: { rusher: 'flyingFish', weaver: 'gull', gunner: 'puffer' }, boss: 'octopus' },
  snow: { roles: { rusher: 'snowball', weaver: 'penguin', gunner: 'snowman' }, boss: 'snowmanKing' },
  space: { roles: { rusher: 'meteor', weaver: 'ufo', gunner: 'satellite' }, boss: 'mothership' },
};
