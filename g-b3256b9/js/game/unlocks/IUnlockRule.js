import { Registry } from '../../core/Registry.js';
export class UnlockRuleRegistry extends Registry {
    constructor() {
        super('unlock rule kind');
    }
}
export const num = (def, key) => {
    const v = def.params[key];
    if (typeof v !== 'number' || !Number.isFinite(v))
        throw new Error(`Unlock rule '${def.kind}': param '${key}' must be a number`);
    return v;
};
