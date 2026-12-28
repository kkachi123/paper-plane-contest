/** params에서 숫자를 꺼낸다. 빠졌거나 숫자가 아니면 바로 알린다. */
export const num = (def, key) => {
    const v = def.params[key];
    if (typeof v !== 'number')
        throw new Error(`Skill '${def.id}': param '${key}' must be a number`);
    return v;
};
export const str = (def, key) => {
    const v = def.params[key];
    if (typeof v !== 'string')
        throw new Error(`Skill '${def.id}': param '${key}' must be a string`);
    return v;
};
export const DEG = Math.PI / 180;
/** 위쪽을 가운데로 spread(라디안)만큼 고르게 벌린 방향 count개 */
export const fan = (count, spread) => Array.from({ length: count }, (_, i) => -Math.PI / 2 + (count === 1 ? 0 : (i / (count - 1) - 0.5) * spread));
