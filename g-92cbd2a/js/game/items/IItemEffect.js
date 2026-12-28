import { Registry } from '../../core/Registry.js';
export class ItemRegistry extends Registry {
    constructor() {
        super('item kind');
    }
}
export const num = (def, key) => {
    const v = def.params[key];
    if (v === undefined)
        throw new Error(`Item '${def.id}': missing param '${key}'`);
    return v;
};
