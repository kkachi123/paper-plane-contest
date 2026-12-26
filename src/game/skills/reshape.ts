import type { IProjectileModifier } from '../weapons/IProjectileModifier.js';

/** 기본 탄의 모습만 바꾸는 탄 변형. */
export const reshape = (shape: string): IProjectileModifier => ({ apply: (specs) => specs.map((s) => ({ ...s, shape })) });
