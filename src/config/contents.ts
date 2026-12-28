import { cheer } from './cheer.js';
import { closet } from './closet.js';
import { dexLines, dexVolumes } from './dex.js';
import { shows } from './enhance.js';
import { pokeStreak, reactions } from './reactions.js';
import { resultTalk } from './resultTalk.js';
import { biomes } from './scenery.js';
import type { GameConfig } from './types.js';

/** 화면에 나오는 문구가 적힌 데이터를 모두 모은다. 언어를 바꿀 때 여기 있는 것만 옮긴다. 빠뜨리면 빌드할 때 알려 준다. */
export const contents = (config: GameConfig): readonly object[] => [config, closet, biomes, dexLines, dexVolumes, shows, cheer, reactions, pokeStreak, resultTalk];
