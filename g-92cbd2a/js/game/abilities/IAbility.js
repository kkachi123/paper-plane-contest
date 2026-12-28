import { Registry } from '../../core/Registry.js';
export class AbilityRegistry extends Registry {
    constructor() {
        super('ability kind');
    }
}
export const num = (def, key) => {
    const v = def.params[key];
    if (typeof v !== 'number')
        throw new Error(`Ability '${def.kind}': param '${key}' must be a number`);
    return v;
};
export const str = (def, key) => {
    const v = def.params[key];
    if (typeof v !== 'string')
        throw new Error(`Ability '${def.kind}': param '${key}' must be a string`);
    return v;
};
