/** 강화 표(확률과 비용)를 분석 코드가 읽을 수 있게 적는다. */
const { upgrades, enhanceRule } = await import(new URL('../../dist/js/config/upgrades.js', import.meta.url).href);
console.log(JSON.stringify({ rule: enhanceRule, upgrades: upgrades.map((u) => ({ id: u.id, name: u.name, steps: u.steps.map(({ chance, cost }) => ({ chance, cost })) })) }));
