/** 필수 값이 빠진 설정을 일찍 알아채기 위한 도우미. */
export const param = (params, key) => {
    const v = params[key];
    if (v === undefined)
        throw new Error(`Missing move param '${key}'`);
    return v;
};
