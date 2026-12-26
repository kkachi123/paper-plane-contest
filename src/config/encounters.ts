import type { EncounterDef } from './types.js';

/** 처음 세 맵을 다시 만났을 때 */
const again = { moveMul: 1.5, fireRateMul: 1.25, bulletSpeedMul: 1.1 };

/** 풍경별 출연표. 키는 BiomeDef.id. 풍경을 추가하면 여기에 한 줄을 더한다. */
export const encounters: Record<string, EncounterDef> = {
  playground: { roles: { rusher: 'pigeon', weaver: 'dodgeball', gunner: 'stormCloud' }, boss: 'pigeonKing', again },
  egypt: { roles: { rusher: 'scarab', weaver: 'cobra', gunner: 'mummyCat' }, boss: 'pharaohCat', again },
  field: { roles: { rusher: 'ladybug', weaver: 'bee', gunner: 'dandelion' }, boss: 'queenBee', again },
  paris: { roles: { rusher: 'baguette', weaver: 'macaron', gunner: 'coffee' }, boss: 'bulldogBaker' },
  forest: { roles: { rusher: 'pinecone', weaver: 'squirrel', gunner: 'owl' }, boss: 'owlKing' },
  greatWall: { roles: { rusher: 'dumpling', weaver: 'kite', gunner: 'cracker' }, boss: 'pandaMaster' },
  sea: { roles: { rusher: 'flyingFish', weaver: 'gull', gunner: 'puffer' }, boss: 'octopus' },
  australia: { roles: { rusher: 'parrot', weaver: 'boomerang', gunner: 'koala' }, boss: 'kangarooBoxer' },
  snow: { roles: { rusher: 'snowball', weaver: 'penguin', gunner: 'snowman' }, boss: 'snowmanKing' },
  newYork: { roles: { rusher: 'taxi', weaver: 'donut', gunner: 'hotdog' }, boss: 'raccoonBoss' },
  space: { roles: { rusher: 'meteor', weaver: 'ufo', gunner: 'satellite' }, boss: 'mothership' },
  seoul: { roles: { rusher: 'fishBread', weaver: 'magpie', gunner: 'riceCakeCup' }, boss: 'haetae' },
};
