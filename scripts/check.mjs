// 콘텐츠 검사: 데이터에 적은 스킬, 분류, 아이템, 비행기를 화면 없이 하나씩 써 본다.
// 이름이 틀렸거나 값이 빠지면 플레이 중이 아니라 빌드할 때 알 수 있다. 새 콘텐츠를 더해도 이 파일은 고치지 않는다.
import { join } from 'node:path';

/** js 폴더의 게임을 검사한다. extend로 설정을 바꿔 새 콘텐츠를 시험할 수 있다. 문제 목록을 돌려준다. */
export const check = async (js, extend = () => {}) => {
  const load = (f) => import(join(js, f));
  const [{ createConfig }, { closet }, { planes, modelAt }, { badgeArts }, { figures }, { planeFaces, faceNormal }, { Run }] = await Promise.all(
    ['config/index.js', 'config/closet.js', 'config/planes.js', 'game/view/badgeArts.js', 'game/stage/figures.js', 'game/stage/planeFaces.js', 'game/Run.js'].map(load));
  const registry = async (file, type, fill, from = file) => {
    const made = new (await load(file))[type]();
    (await load(from))[fill](made);
    return made;
  };
  const [moves, shotPatterns, shotFlights, skills, abilities, items] = await Promise.all([
    registry('game/movement/MovePatternRegistry.js', 'MovePatternRegistry', 'registerMovePatterns'),
    registry('game/weapons/ShotPatternRegistry.js', 'ShotPatternRegistry', 'registerShotPatterns'),
    registry('game/weapons/ShotFlightRegistry.js', 'ShotFlightRegistry', 'registerShotFlights'),
    registry('game/skills/SkillRegistry.js', 'SkillRegistry', 'registerSkills'),
    registry('game/abilities/IAbility.js', 'AbilityRegistry', 'registerAbilities', 'game/abilities/registerAbilities.js'),
    registry('game/items/IItemEffect.js', 'ItemRegistry', 'registerItems', 'game/items/registerItems.js'),
  ]);
  const { Hangar } = await load('game/closet/Hangar.js');
  const config = createConfig();
  extend(config);

  const problems = [];
  const test = (name, work) => {
    try {
      work();
    } catch (e) {
      problems.push(`${name}: ${e.message}`);
    }
  };
  const need = (ok, message) => {
    if (!ok) throw new Error(message);
  };
  const free = closet.filter((c) => c.slot === 'plane');
  const hangarAt = (plane, level) => new Hangar({ get: (key, none) => (key === 'planeLevels' ? { [plane.id]: level } : none), set() {} }, { gold: 0 }, () => true);
  /** 비행기 하나로 한 판을 연다. */
  const open = (plane = free[0], level = 0) => {
    const quiet = { play() {}, buzz() {}, prepare() {}, duck() {} };
    const hangar = hangarAt(plane, level);
    const run = new Run({ config, moves, shotPatterns, shotFlights, skills, abilities, items, hangar, closet: { plane, lookPlane: plane }, audio: quiet, haptics: quiet, music: quiet, upgrades: { applyTo() {} }, layout: () => ({ hud: { coinTo: { x: 0, y: 0 } } }) }, 640);
    run.events.on('projectileHit', ({ projectile: p }) => need(config.shots[p.spec.shape], `탄 '${p.spec.shape}'이 없다`));
    return run;
  };
  const fly = (run, sec) => {
    for (let t = 0; t < sec * 60; t++) {
      run.world.player.health.protect(1);
      run.update(1 / 60, { x: Math.sin(t / 40) * 3, y: 0 });
      while (run.level.takePending());
      for (const p of run.world.projectiles) {
        const shot = config.shots[p.spec.shape];
        need(shot, `탄 '${p.spec.shape}'이 없다`);
        need(!shot.figure || figures[shot.figure], `물건 그림 '${shot.figure}'이 없다`);
        need(Number.isFinite(p.x + p.y + p.damage), `탄 '${p.spec.shape}'의 값이 숫자가 아니다`);
      }
    }
  };
  const iconOf = (def) => need(badgeArts[def.badge?.art], `아이콘 그림 '${def.badge?.art}'이 없다`);

  const ids = config.skills.map((s) => s.id);
  test('스킬 id', () => need(new Set(ids).size === ids.length, '겹치는 id가 있다'));
  for (const def of config.skills) {
    test(`스킬 '${def.name}'`, () => {
      iconOf(def);
      need(!def.group || config.groups.some((g) => g.id === def.group), `분류 '${def.group}'이 없다`);
      const run = open();
      for (let i = 0; i < Math.min(5, def.maxLevel); i++) run.skills.learn(def);
      fly(run, 12);
    });
  }
  for (const { id, name, build } of config.groups) {
    test(`분류 '${name}'의 빌드 스킬 '${build.name}'`, () => {
      iconOf(build);
      need(build.parts.every((p) => p.from <= build.stages.length), '켜지지 않는 부분이 있다');
      const run = open();
      const stage = () => run.skills.groups().find((g) => g.def.id === id).stage;
      let before = 0;
      for (const def of config.skills.filter((s) => s.group === id)) {
        for (let i = 0; i < def.maxLevel && run.skills.canLearn(def); i++) run.skills.learn(def);
        if (stage() > before) fly(run, 6);
        before = stage();
      }
      need(before === build.stages.length, '스킬을 모두 모아도 끝 단계에 닿지 않는다');
    });
  }
  for (const { id, name, ultimate } of config.groups) {
    test(`분류 '${name}'의 천하제일 기술 '${ultimate.name}'`, () => {
      iconOf(ultimate);
      const { slots, ultimateLevel, ultimateBosses } = config.skillRule;
      const mine = config.skills.filter((s) => s.group === id && s.maxLevel >= ultimateLevel);
      need(mine.length >= slots, `스킬이 ${slots}종보다 적어 열 수 없다`);
      const run = open();
      let gained = 0;
      let used = 0;
      run.events.on('ultimateGained', () => gained++);
      run.events.on('ultimateUnleashed', () => used++);
      for (const def of mine.slice(0, slots)) for (let i = 0; i < ultimateLevel; i++) run.skills.learn(def);
      need(ultimateBosses === 0 || gained === 0, '보스를 이기기 전에 열린다');
      for (let i = 0; i < ultimateBosses; i++) run.events.emit('bossDefeated', {});
      need(gained === 1, '조건을 채워도 열리지 않는다');
      fly(run, 6);
      need(used > 0, '저절로 나가지 않는다');
    });
  }
  for (const def of config.items) {
    test(`아이템 '${def.name}'`, () => {
      iconOf(def);
      const run = open();
      run.items.take(def, run.world.player);
      fly(run, Math.min(def.sec, 6) + 1);
    });
  }
  test('기세 단계', () => {
    const { stages, hold, topSpeed, rise } = config.momentum;
    need((topSpeed * config.world.pxPerMeter) / config.world.flySpeed > 1 && rise.perSec > 0, '맞지 않고 날아도 빨라지지 않는다');
    need(stages.length > 0 && stages[stages.length - 1].at < 1, '가장 높은 단계에 닿을 수 없다');
    need(stages.every((s, i) => s.at - (stages[i - 1]?.at ?? 0) > hold), '낮은 단계부터 적지 않았거나 단계 사이가 너무 좁다');
  });
  for (const shape of config.squads.shapes) {
    test(`적 떼 '${shape.id}'`, () => {
      for (const count of [config.squads.size.min, config.squads.size.max]) {
        const run = open();
        run.squads.send(count, 1, shape);
        const { enemies } = run.world;
        need(enemies.length === count, '수가 다르다');
        need(enemies.every((e) => e.y < 0 && e.x > e.radius && e.x < config.world.width - e.radius), '화면 밖에서 나오거나 좌우로 삐져나온다');
        fly(run, 6);
      }
    });
  }
  for (const plane of free) {
    plane.steps.forEach((_, level) => test(`비행기 '${plane.name}' ${level}단계`, () => {
      need(planes.some((p) => p.id === modelAt(plane.model, level)), `모형 '${plane.model}'이 없다`);
      const run = open(plane, level);
      // 분류를 정해 둔 비행기: 고르고 출발하는 카드는 모두 그 분류이고, 그 뒤로도 다시 뽑기까지 한 장은 꼭 나온다
      const kept = hangarAt(plane, level).abilities(plane);
      const paramOf = (kind, name) => kept.find((a) => a.kind === kind)?.params[name];
      const [favored, first] = [paramOf('groupCard', 'group'), paramOf('headStart', 'group')];
      const cardsOf = (group, cards) => cards.filter((o) => o.def.group === group).length;
      if (first) for (let i = 0; i < paramOf('headStart', 'picks'); i++) {
        const cards = run.draft.deal();
        need(cards.length > 0 && cardsOf(first, cards) === cards.length, `'${first}'이 아닌 카드로 출발한다`);
      }
      if (favored) for (let i = 0; i < 40; i++) {
        let cards = run.draft.deal();
        need(cardsOf(favored, cards) > 0, `'${favored}' 카드가 빠졌다`);
        if (run.draft.canReroll(cards)) need(cardsOf(favored, (cards = run.draft.reroll(cards))) > 0, `다시 뽑으면 '${favored}' 카드가 빠진다`);
      }
      fly(run, 12);
      const { health } = run.world.player;
      health.update(9);
      health.takeDamage(health.hp);
    }));
  }
  const rules = await registry('game/unlocks/IUnlockRule.js', 'UnlockRuleRegistry', 'registerUnlockRules', 'game/unlocks/registerUnlockRules.js');
  const [{ UnlockCondition }, { BossMarks }, { RunRecorder }, { EventBus }] = await Promise.all(['game/unlocks/UnlockCondition.js', 'game/records/BossMarks.js', 'game/systems/RunRecorder.js', 'core/EventBus.js'].map(load));
  for (const { name, unlock } of closet.filter((c) => c.unlock.kind === 'record')) {
    test(`'${name}'을 얻는 조건`, () => {
      need(unlock.goal, '조건을 적은 글이 없다');
      const condition = new UnlockCondition(unlock.rules.map((d) => rules.get(d.kind)(d)));
      const saved = {};
      const marks = new BossMarks({ get: (k, none) => saved[k] ?? none, set: (k, v) => (saved[k] = v) });
      const none = { run: { bosses: [] }, career: { bossKills: 0 }, best: { value: 0 }, marks, dex: { count: 0, total: 76 }, upgrades: { total: 0 } };
      need(!condition.isMet(none), '아무 기록이 없어도 열린다');
      need(condition.progress(none) !== null, '기록이 없을 때 0부터 보여 줄 수 없다');
      // 한 번도 안 맞고 순식간에 아주 멀리 간 판
      const events = new EventBus();
      const recorder = new RunRecorder(events, { time: 0 });
      for (let i = 0; i < 99; i++) events.emit('bossDefeated', {});
      marks.submit(recorder.record);
      const perfect = { run: recorder.record, career: { bossKills: 9999 }, best: { value: 999999 }, marks, dex: { count: 76, total: 76 }, upgrades: { total: config.upgrades.reduce((sum, u) => sum + u.steps.length, 0) } };
      need(condition.isMet(perfect), '완벽한 판으로도 열리지 않는다');
      need(condition.progress(perfect) !== null, '다가간 정도를 보여 줄 수 없다');
    });
  }
  const { Closet } = await load('game/closet/Closet.js');
  test('외형 따로 고르기', () => {
    // 외형을 바꿔도 능력은 그대로고, 없는 비행기의 외형은 쓸 수 없어야 한다
    const saved = {};
    const storage = { get: (k, none) => saved[k] ?? none, set: (k, v) => (saved[k] = v) };
    const wardrobe = new Closet(closet, {}, { career: { bossKills: 0 }, best: { value: 0 }, marks: { of: () => ({}) }, dex: { count: 0, total: 1 }, upgrades: { total: 0 } }, rules, storage, { gold: 0, spend: () => true });
    const [first, other] = [free[0], free.find((p) => p.unlock.kind === 'gold')];
    need(wardrobe.lookPlane === first, '처음 외형이 능력과 다르다');
    need(!wardrobe.wearLook(other) && wardrobe.lookPlane === first, '없는 비행기의 외형이 씌워진다');
    wardrobe.buy(other);
    need(wardrobe.wearLook(other) && wardrobe.lookPlane === other && wardrobe.plane === first, '외형만 바뀌지 않는다');
    wardrobe.wearLook(first);
    wardrobe.wear(other);
    need(wardrobe.plane === other && wardrobe.lookPlane === first, '능력을 바꾸면 고른 외형이 풀린다');
    delete saved.planeLook;
    wardrobe.wear(first);
    need(wardrobe.lookPlane === other, '외형을 고른 적이 없을 때 능력을 바꾸면 모습이 바뀐다');
    for (const plane of closet.filter((i) => i.slot === 'plane')) iconOf(plane.ability);
    delete saved.abilitySeen;
    need(wardrobe.newAbilities.includes(other), '비행기를 얻어도 새 능력이 열렸다고 알리지 않는다');
    wardrobe.wear(other);
    wardrobe.wear(first);
    need(wardrobe.newAbilities.length === 0, '써 본 능력을 새것이라고 알린다');
  });
  const collect = await registry('game/dex/ICollectRule.js', 'CollectRuleRegistry', 'registerCollectRules', 'game/dex/registerCollectRules.js');
  const [{ dexRules, dexLines, dexBooks }, { dexPages, dexEntries }, { Dex }, { DexRecorder }, { biomes }, { text }] = await Promise.all(['config/dex.js', 'game/dex/dexPages.js', 'game/dex/Dex.js', 'game/dex/DexRecorder.js', 'config/scenery.js', 'config/text.js'].map(load));
  const pages = dexPages(config, biomes, text);
  const all = dexEntries(pages);
  test('도감 목록', () => {
    need(new Set(all.map((e) => e.key)).size === all.length, '겹치는 것이 있다');
    const lost = Object.keys(dexLines).filter((key) => !all.some((e) => e.key === key));
    need(lost.length === 0, `목록에 없는 소개가 있다: ${lost.join(', ')}`);
  });
  test('도감 책장', () => {
    need(new Set(dexBooks).size === dexBooks.length, '두 번 꽂힌 책이 있다');
    const lost = Object.keys(pages).filter((book) => !dexBooks.includes(book));
    need(lost.length === 0, `책장에 꽂지 않은 책이 있다: ${lost.join(', ')}`);
  });
  for (const { key, name, sort } of all) {
    test(`도감 '${name}'`, () => {
      need(dexLines[key], `소개가 없다(config/dex.ts의 '${key}')`);
      // 운이 끝까지 나빠도 정해진 수에서 등록되고, 다시 열어도 남아 있어야 한다
      const saved = {};
      const storage = { get: (k, none) => saved[k] ?? none, set: (k, v) => (saved[k] = v) };
      const dex = new Dex(pages, dexRules, collect, storage, () => 0.999);
      const { sure } = collect.get(dexRules[sort].kind)(dexRules[sort]);
      for (let i = 1; i < sure; i++) need(!dex.meet(key), '정해진 수보다 먼저 등록된다');
      need(dex.meet(key)?.key === key, '정해진 수를 채워도 등록되지 않는다');
      need(!dex.meet(key) && dex.count === 1, '두 번 등록된다');
      need(new Dex(pages, dexRules, collect, storage).has(key), '저장되지 않는다');
    });
  }
  test('도감 등록', () => {
    // 판에서 나오는 이벤트가 모두 도감의 이름표와 이어지는지
    const dex = new Dex(pages, dexRules, collect, { get: (_k, none) => none, set() {} }, () => 0);
    const events = new EventBus();
    const recorder = new DexRecorder(events, dex);
    for (const def of Object.values(config.enemies)) events.emit('enemyKilled', { enemy: { def } });
    for (const def of config.skills) events.emit('skillLearned', { def });
    for (const group of config.groups) for (const name of ['buildRaised', 'ultimateGained']) events.emit(name, { group, stage: 1 });
    for (const def of config.items) events.emit('itemTaken', { def });
    need(recorder.added === dex.total && dex.count === dex.total, `${dex.total}종 가운데 ${dex.count}종만 등록된다`);
  });
  // 좌우로 짝인 면이 서로 다른 쪽을 보면 한쪽 날개가 그려지지 않는다
  for (const { id, panels } of planes) {
    test(`비행기 모형 '${id}'의 좌우`, () => {
      const faces = planeFaces(panels).map((f) => faceNormal(f.points));
      for (let i = 0; i < faces.length; i += 2) {
        const [a, b] = [faces[i], faces[i + 1]];
        need(Math.hypot(a[0] + b[0], a[1] - b[1], a[2] - b[2]) < 1e-6, `${i / 2}번째 면이 좌우 대칭이 아니다`);
      }
    });
  }
  return problems;
};
