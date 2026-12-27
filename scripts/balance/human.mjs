/**
 * 사람처럼 날리는 가상 플레이어로 한 판을 끝까지 돌린다. 화면도 소리도 없이 dist의 게임 코드를 그대로 쓴다.
 * 늦게 보고, 손이 느리고 빗나가며, 가까운 위험 몇 개만 보고, 가끔 한눈을 판다.
 */
const D = new URL('../../dist/js/', import.meta.url).href;
const load = (p) => import(D + p);
const { createConfig } = await load('config/index.js');
const { closet } = await load('config/closet.js');
const { MovePatternRegistry, registerMovePatterns } = await load('game/movement/MovePatternRegistry.js');
const { ShotPatternRegistry, registerShotPatterns } = await load('game/weapons/ShotPatternRegistry.js');
const { ShotFlightRegistry, registerShotFlights } = await load('game/weapons/ShotFlightRegistry.js');
const { SkillRegistry, registerSkills } = await load('game/skills/SkillRegistry.js');
const { AbilityRegistry } = await load('game/abilities/IAbility.js');
const { registerAbilities } = await load('game/abilities/registerAbilities.js');
const { ItemRegistry } = await load('game/items/IItemEffect.js');
const { registerItems } = await load('game/items/registerItems.js');
const { Hangar } = await load('game/closet/Hangar.js');
const { Run } = await load('game/Run.js');

const filled = (registry, register) => (register(registry), registry);
const parts = {
  moves: filled(new MovePatternRegistry(), registerMovePatterns), shotPatterns: filled(new ShotPatternRegistry(), registerShotPatterns),
  shotFlights: filled(new ShotFlightRegistry(), registerShotFlights), skills: filled(new SkillRegistry(), registerSkills),
  abilities: filled(new AbilityRegistry(), registerAbilities), items: filled(new ItemRegistry(), registerItems),
};
const quiet = { audio: { play() {} }, haptics: { buzz() {} }, music: { play() {}, prepare() {}, duck() {} } };
const config = createConfig();
export const upgrades = config.upgrades;
export const planes = closet.filter((c) => c.slot === 'plane').map((c) => c.id);
const HEIGHT = 700;
const DT = 1 / 60;

/** 씨앗이 같으면 늘 같은 판이 나온다 */
const seeded = (a) => () => {
  a = (a + 0x6d2b79f5) | 0;
  let t = Math.imul(a ^ (a >>> 15), 1 | a);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};
const normal = () => Math.sqrt(-2 * Math.log(1 - Math.random())) * Math.cos(2 * Math.PI * Math.random());
const dist = (x, y) => Math.sqrt(x * x + y * y);
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

/** 실제로 해 본 기록에 맞춘 실력. 강화 0에서 네 빌드의 평균이 7,500m가 되는 값이다(v0.19) */
const TYPICAL = 3.15;

/** 실력 z가 0이면 평범한 사람. 1이면 잘하는 쪽으로 한 걸음 */
export const person = (z) => traits(TYPICAL + z);
const traits = (z) => ({
  delay: clamp(0.26 - 0.03 * z, 0.12, 0.5), // 보고 움직이기까지(초)
  speed: 480 + 50 * z, // 손가락이 옮기는 빠르기(px/s)
  shaky: Math.max(1, 6 - 1.5 * z), // 겨눈 자리에서 빗나가는 폭(px)
  sees: clamp(6 + z, 2, 12), // 한 번에 살피는 위험의 수
  lapse: clamp(0.07 - 0.02 * z, 0.01, 0.2), // 1초마다 한눈을 팔 확률
  room: Math.max(3, 18 + 4 * z), // 탄과 띄우려는 틈(px)
});

/** 카드 고르기. 정한 분류를 키우다가 가끔 끌리는 것을 고른다. build가 any면 아무 분류나 */
const choose = (run, build) => {
  const { draft, skills } = run;
  const whim = Math.random() < 0.12;
  const score = ({ def }) => {
    const mine = skills.levelOf(def.id) > 0;
    if (whim) return Math.random();
    if (!def.group) return 1.2 + Math.random();
    if (build === 'any') return (mine ? 1.3 : 1) + Math.random();
    return (def.group === build ? 3 : 0) + (mine ? 0.4 : 0) + Math.random();
  };
  const best = (offers) => offers.map((o) => [score(o), o]).sort((a, b) => b[0] - a[0])[0];
  let offers = draft.deal();
  let top = best(offers);
  if (!whim && build !== 'any' && top[0] < 3 && draft.canReroll(offers) && Math.random() < 0.6) top = best((offers = draft.reroll(offers)));
  // 정한 분류도 화력 강화도 없으면 셋 중 하나는 칸을 아끼려고 넘긴다
  if (!whim && build !== 'any' && top[0] < 1.2 && Math.random() < 0.33) return null;
  return top[1].def;
};

/** 갈 만한 자리: 제자리와 여덟 방향 둘씩 */
const steps = [[0, 0], ...[34, 78].flatMap((d) => Array.from({ length: 8 }, (_, i) => [Math.cos((i * Math.PI) / 4) * d, Math.sin((i * Math.PI) / 4) * d]))];

/**
 * 한 판. levels는 강화 단계, build는 키우려는 분류, z는 실력.
 * watch(run)를 주면 판이 시작하기 전에 불러, 판 안의 일을 엿볼 수 있다.
 * 체력을 넉넉히 주고 다친 만큼을 세어, 체력이 k일 때 어디서 끝났을지를 한 판에서 모두 얻는다(ends[k-1]).
 */
export const fly = ({ seed, levels = {}, build = 'any', z = 0, plane = 'dart', stage = 0, hearts = 8, me = person(z), limit = 1500, watch = null }) => {
  const real = Math.random;
  Math.random = seeded(seed);
  try {
    const run = new Run({
      ...quiet, ...parts, config, layout: () => ({ hud: { coinTo: { x: 322, y: 79 } } }), closet: { plane: closet.find((c) => c.id === plane), lookPlane: closet.find((c) => c.id === plane) },
      hangar: new Hangar({ get: (k, f) => (k === 'planeLevels' ? { [plane]: stage } : f), set() {} }, { gold: 0 }, () => true),
      upgrades: { applyTo(stats) { for (const u of upgrades) stats[u.stat] += u.steps.slice(0, levels[u.id] ?? 0).reduce((s, x) => s + x.gain, 0); } },
    }, HEIGHT);
    // 보이는 효과는 결과에 영향이 없으므로 그리지 않는다
    run.fx.add = run.fx.update = () => {};
    const p = run.world.player;
    const base = p.maxHp - (config.player.maxHp + (levels.armor ?? 0));
    const extra = Math.max(0, hearts - p.maxHp);
    p.stats.bonusMaxHp += extra;
    p.health.hp += extra;
    let gold = 0, bosses = 0, hits = 0, worst = 0;
    const ends = [];
    const byMap = [];
    run.events.on('goldGained', (e) => (gold += e.amount));
    run.events.on('bossDefeated', () => bosses++);
    run.events.on('playerHit', () => { hits++; const m = Math.floor(run.log.meters / 1000); byMap[m] = (byMap[m] ?? 0) + 1; });
    watch?.(run);
    const past = [];
    const old = new Map();
    let clock = 0, aim = { x: p.x, y: p.y }, away = 0, vx = 0, vy = 0;
    const home = HEIGHT * 0.76;
    const think = () => {
      const now = [];
      for (const q of run.world.projectiles) if (q.hostile && q.alive) now.push({ x: q.x, y: q.y, vx: q.vx, vy: q.vy, r: q.radius });
      const foes = [];
      const lanes = [];
      for (const e of run.world.enemies) {
        if (!e.alive || !e.inPlay) continue;
        const o = old.get(e.id);
        const v = o ? { vx: (e.x - o.x) * 10, vy: (e.y - o.y) * 10 } : { vx: 0, vy: 0 };
        old.set(e.id, { x: e.x, y: e.y });
        now.push({ x: e.x, y: e.y, ...v, r: e.radius });
        foes.push({ x: e.x, y: e.y, hp: e.hpRatio, boss: e.tier === 'boss' });
        if (e.warning) lanes.push({ x: e.x, y: e.y, dx: e.warning.to.x - e.x, dy: e.warning.to.y - e.y, r: e.radius });
      }
      const b = run.items.balloon;
      past.push({ now, foes, lanes, balloon: b && { x: b.x, y: b.y } });
      if (past.length > 8) past.shift();
      const back = Math.min(past.length - 1, Math.floor(me.delay * 10) + (Math.random() < (me.delay * 10) % 1 ? 1 : 0));
      const seen = past[past.length - 1 - back];
      const late = back / 10;
      if (away > 0) { away -= 0.1; return; }
      if (Math.random() < me.lapse * 0.1) { away = 0.4 + Math.random() * 0.6; return; }
      // 늦게 본 만큼은 어림으로 앞질러 보되, 조금씩 틀린다
      const near = seen.now.map((t) => ({ ...t, x: t.x + t.vx * late * (0.8 + 0.25 * normal()), y: t.y + t.vy * late * (0.8 + 0.25 * normal()) }))
        .map((t) => ({ t, d: dist(t.x + t.vx * 0.25 - p.x, t.y + t.vy * 0.25 - p.y) - t.r })).filter((k) => k.d < 210).sort((a, c) => a.d - c.d)
        .slice(0, Math.floor(me.sees) + (Math.random() < me.sees % 1 ? 1 : 0)).map((k) => k.t);
      const prey = seen.foes.filter((e) => e.y < p.y - 40).sort((a, c) => (c.boss ? 1e3 : c.y) - (a.boss ? 1e3 : a.y))[0];
      const gift = seen.balloon && seen.balloon.y > 120 && seen.balloon.y < p.y + 30 ? seen.balloon : null;
      const goal = gift ? { x: gift.x, y: clamp(gift.y + 40, home - 120, home) } : { x: prey ? prey.x : 180, y: home };
      let best = Infinity;
      for (const [sx, sy] of steps) {
        const x = clamp(p.x + sx, 20, 340), y = clamp(p.y + sy, HEIGHT * 0.42, HEIGHT - 32);
        let cost = Math.abs(x - goal.x) * 0.02 + Math.abs(y - goal.y) * 0.012 + dist(sx, sy) * 0.004;
        const far = dist(x - p.x, y - p.y) / me.speed;
        // 돌진 예고는 바닥에 크게 그려지므로, 늦게라도 꼭 알아보고 지나갈 길 전체를 피한다
        for (const l of seen.lanes) {
          const u = clamp(((x - l.x) * l.dx + (y - l.y) * l.dy) / (l.dx * l.dx + l.dy * l.dy || 1), 0, 1);
          const gap = dist(x - l.x - l.dx * u, y - l.y - l.dy * u) - l.r - p.radius;
          if (gap < me.room) cost += 30 + me.room - gap;
        }
        for (const t of near) {
          // 가는 길 내내 가장 가까워지는 순간을 본다. 먼 앞일은 덜 급하게 여긴다
          let worst = 0;
          for (let s = 0.06; s < 0.85; s += 0.08) {
            const u = s < far ? s / far : 1;
            const gx = p.x + (x - p.x) * u - t.x - t.vx * s, gy = p.y + (y - p.y) * u - t.y - t.vy * s;
            const reach = t.r + p.radius + me.room;
            const d2 = gx * gx + gy * gy;
            if (d2 >= reach * reach) continue;
            const gap = Math.sqrt(d2) - t.r - p.radius;
            worst = Math.max(worst, (gap < 0 ? 40 : 0) + (me.room - gap) * (1.1 - s * 0.8));
          }
          cost += worst;
        }
        if (cost < best) { best = cost; aim = { x: x + normal() * me.shaky, y: y + normal() * me.shaky }; }
      }
    };
    while (!run.isOver && run.log.time < limit) {
      while (run.level.takePending()) {
        const def = choose(run, build);
        if (def) run.skills.learn(def);
        run.cruise.dash();
      }
      if ((clock -= DT) <= 0) { clock += 0.1; think(); }
      // 손은 바로 멈추거나 튀어 나가지 못한다
      const dx = aim.x - p.x, dy = aim.y - p.y, d = dist(dx, dy);
      const want = Math.min(me.speed, d * 11);
      vx += ((d ? dx / d : 0) * want - vx) * 0.3;
      vy += ((d ? dy / d : 0) * want - vy) * 0.3;
      run.update(DT, { x: vx * DT, y: vy * DT });
      const lost = p.maxHp - p.hp;
      while (worst < lost) { worst++; ends.push([run.log.meters, gold, Math.round(run.log.time), bosses]); }
    }
    const done = { hits, byMap: Array.from(byMap, (n) => n ?? 0), level: run.level.level, stages: run.skills.groups().map((g) => g.stage), base };
    run.dispose();
    return { ends, ...done };
  } finally {
    Math.random = real;
  }
};
