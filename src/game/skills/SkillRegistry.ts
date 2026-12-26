import { Registry } from '../../core/Registry.js';
import { BoomerangSkill } from './BoomerangSkill.js';
import { SnowBurst } from './builds/SnowBurst.js';
import { Squadron } from './builds/Squadron.js';
import { Storm } from './builds/Storm.js';
import { ThunderSpear } from './builds/ThunderSpear.js';
import { Typhoon } from './builds/Typhoon.js';
import { HomingSkill } from './HomingSkill.js';
import { IceSkill } from './IceSkill.js';
import type { SkillFactory } from './ISkill.js';
import { LightningSkill } from './LightningSkill.js';
import { MultiShotSkill } from './MultiShotSkill.js';
import { OrbitSkill } from './OrbitSkill.js';
import { PierceSkill } from './PierceSkill.js';
import { SplitSkill } from './SplitSkill.js';
import { StatBoostSkill } from './StatBoostSkill.js';
import { TornadoSkill } from './TornadoSkill.js';

export class SkillRegistry extends Registry<SkillFactory> {
  constructor() {
    super('skill kind');
  }
}

/** 스킬 동작(kind) 등록. 새 동작은 ISkill 구현을 만들고 여기 한 줄 추가. 빌드 스킬의 부분도 똑같은 스킬이다. */
export const registerSkills = (skills: SkillRegistry): void => {
  skills
    .register('statBoost', (d, c) => new StatBoostSkill(d, c))
    .register('multiShot', (d, c) => new MultiShotSkill(d, c))
    .register('pierce', (d, c) => new PierceSkill(d, c))
    .register('split', (d, c) => new SplitSkill(d, c))
    .register('ice', (d, c) => new IceSkill(d, c))
    .register('orbit', (d, c) => new OrbitSkill(d, c))
    .register('homing', (d, c) => new HomingSkill(d, c))
    .register('lightning', (d, c) => new LightningSkill(d, c))
    .register('boomerang', (d, c) => new BoomerangSkill(d, c))
    .register('tornado', (d, c) => new TornadoSkill(d, c))
    .register('storm', (d, c) => new Storm(d, c))
    .register('thunderSpear', (d, c) => new ThunderSpear(d, c))
    .register('snowBurst', (d, c) => new SnowBurst(d, c))
    .register('squadron', (d, c) => new Squadron(d, c))
    .register('typhoon', (d, c) => new Typhoon(d, c));
};
