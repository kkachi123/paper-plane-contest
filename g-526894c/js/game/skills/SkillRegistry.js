import { Registry } from '../../core/Registry.js';
import { BoomerangSkill } from './BoomerangSkill.js';
import { Focus } from './builds/Focus.js';
import { SnowBurst } from './builds/SnowBurst.js';
import { Squadron } from './builds/Squadron.js';
import { ThunderSpear } from './builds/ThunderSpear.js';
import { Typhoon } from './builds/Typhoon.js';
import { HailSkill } from './HailSkill.js';
import { HeavyShotSkill } from './HeavyShotSkill.js';
import { HomingSkill } from './HomingSkill.js';
import { IceSkill } from './IceSkill.js';
import { LightningSkill } from './LightningSkill.js';
import { OrbitSkill } from './OrbitSkill.js';
import { PaperBladeSkill } from './PaperBladeSkill.js';
import { PierceSkill } from './PierceSkill.js';
import { RainCloudSkill } from './RainCloudSkill.js';
import { RicochetSkill } from './RicochetSkill.js';
import { SplitSkill } from './SplitSkill.js';
import { StatBoostSkill } from './StatBoostSkill.js';
import { TornadoSkill } from './TornadoSkill.js';
import { Blizzard } from './ultimates/Blizzard.js';
import { GreatSword } from './ultimates/GreatSword.js';
import { PaperFleet } from './ultimates/PaperFleet.js';
import { WaterBalloonSkill } from './WaterBalloonSkill.js';
export class SkillRegistry extends Registry {
    constructor() {
        super('skill kind');
    }
}
/** 스킬 동작(kind) 등록. 새 동작은 ISkill 구현을 만들고 여기 한 줄 추가. 빌드 스킬의 부분과 천하제일 기술도 똑같은 스킬이다. */
export const registerSkills = (skills) => {
    skills
        .register('statBoost', (d, c) => new StatBoostSkill(d, c))
        .register('heavyShot', (d, c) => new HeavyShotSkill(d, c))
        .register('pierce', (d, c) => new PierceSkill(d, c))
        .register('split', (d, c) => new SplitSkill(d, c))
        .register('ice', (d, c) => new IceSkill(d, c))
        .register('orbit', (d, c) => new OrbitSkill(d, c))
        .register('homing', (d, c) => new HomingSkill(d, c))
        .register('lightning', (d, c) => new LightningSkill(d, c))
        .register('boomerang', (d, c) => new BoomerangSkill(d, c))
        .register('tornado', (d, c) => new TornadoSkill(d, c))
        .register('ricochet', (d, c) => new RicochetSkill(d, c))
        .register('hail', (d, c) => new HailSkill(d, c))
        .register('rainCloud', (d, c) => new RainCloudSkill(d, c))
        .register('paperBlade', (d, c) => new PaperBladeSkill(d, c))
        .register('waterBalloon', (d, c) => new WaterBalloonSkill(d, c))
        .register('focus', (d, c) => new Focus(d, c))
        .register('thunderSpear', (d, c) => new ThunderSpear(d, c))
        .register('snowBurst', (d, c) => new SnowBurst(d, c))
        .register('squadron', (d, c) => new Squadron(d, c))
        .register('typhoon', (d, c) => new Typhoon(d, c))
        .register('paperFleet', (d, c) => new PaperFleet(d, c))
        .register('blizzard', (d, c) => new Blizzard(d, c))
        .register('greatSword', (d, c) => new GreatSword(d, c));
};
