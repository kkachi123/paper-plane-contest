import type { EncounterDef } from './types.js';

/** 풍경별 출연표. 키는 BiomeDef.id. 풍경을 추가하면 여기에 한 줄을 더한다. */
export const encounters: Record<string, EncounterDef> = {
  playground: { roles: { rusher: 'pigeon', weaver: 'dodgeball', gunner: 'stormCloud' }, boss: 'pigeonKing' },
  field: { roles: { rusher: 'ladybug', weaver: 'bee', gunner: 'dandelion' }, boss: 'queenBee' },
  forest: { roles: { rusher: 'pinecone', weaver: 'squirrel', gunner: 'owl' }, boss: 'owlKing' },
  sea: { roles: { rusher: 'flyingFish', weaver: 'gull', gunner: 'puffer' }, boss: 'octopus' },
  snow: { roles: { rusher: 'snowball', weaver: 'penguin', gunner: 'snowman' }, boss: 'snowmanKing' },
  space: { roles: { rusher: 'meteor', weaver: 'ufo', gunner: 'satellite' }, boss: 'mothership' },
};
