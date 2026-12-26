"""measure.mjs가 쌓은 판을 읽어 강화별 기대 거리를 셈한다. python3 scripts/balance/analyze.py 자료폴더 upgrades.json 결과.json

매 판 강화를 다르게 섞었으므로 한꺼번에 맞춘 식 하나로 강화마다의 몫을 나눈다. 그 식이 맞는지는 따로 잰 조합(check)과 견준다.
"""
import collections
import json
import math
import sys

import numpy as np

from analyze_lib import KEYS, read as load, scale

folder, table, out = sys.argv[1:4]
rng = np.random.default_rng(19)
BUILDS = ['shot', 'weather', 'gear', 'any']


def terms(levels, z, build):
    """세 강화의 3차식 + 빌드와 실력에 따라 달라지는 몫. build가 -1이면 네 빌드의 평균"""
    x, y, w = scale(*levels)
    n = len(x)
    y = y * 2.2  # 세 축의 폭을 비슷하게
    c = [x ** i * y ** j * w ** k for i in range(4) for j in range(4 - i) for k in range(4 - i - j)]
    for b in range(1, 4):
        on = np.full(n, .25) if np.isscalar(build) and build < 0 else (np.asarray(build) == b).astype(float)
        c += [on, on * x, on * y, on * w, on * (x + y + w) ** 2]
    z = np.asarray(z, float) * np.ones(n)
    return np.stack(c + [z, z * x, z * y, z * w], 1)


def solve(X, Y):
    return np.linalg.solve(X.T @ X + 1e-3 * np.eye(X.shape[1]), X.T @ Y)


runs = load(folder, 'main')
L = np.array([[r['levels'][k] for k in KEYS] for r in runs]).T
Z = np.array([r['z'] for r in runs])
B = np.array([BUILDS.index(r['build']) for r in runs])
# 체력 강화 h단계(처음 3칸 + h)의 거리, 골드, 시간
ends = np.array([[r['ends'][h + 2][:3] for h in range(6)] for r in runs], float)
X = terms(L, Z, B)
coef = solve(X, ends.reshape(len(runs), -1))
boots = []
for _ in range(200):
    i = rng.integers(0, len(runs), len(runs))
    boots.append(solve(X[i], ends[i].reshape(len(runs), -1)))
boots = np.array(boots)


def expect(combos, build=-1, what=0):
    """조합마다 기대값과 95% 범위. 조합은 (탄 피해, 연사, 경험치, 체력)"""
    c = np.array(combos)
    T = terms(c[:, :3].T, 0, build if build < 0 else np.full(len(c), build))
    col = c[:, 3] * 3 + what
    mean = np.einsum('ij,ji->i', T, coef[:, col])
    all_ = np.einsum('ij,bji->bi', T, boots[:, :, col])
    return mean, np.percentile(all_, 2.5, 0), np.percentile(all_, 97.5, 0)


res = {'runs': {'main': len(runs)}}
mid = [10, 10, 10, 3]
curves = {}
for name, axis, top in [('power', 0, 30), ('rate', 1, 20), ('study', 2, 20), ('armor', 3, 5)]:
    for tag, base in [('alone', [0, 0, 0, 0]), ('mid', mid)]:
        combos = [[*base[:axis], v, *base[axis + 1:]] for v in range(top + 1)]
        m, lo, hi = expect(combos)
        curves[f'{name}_{tag}'] = [[round(a) for a in t] for t in zip(m, lo, hi)]
res['curves'] = curves
res['builds'] = {t: [round(expect([c], b)[0][0]) for b in range(4)] for t, c in [('zero', [0, 0, 0, 0]), ('five', [5, 5, 5, 1]), ('ten', mid), ('twenty', [20, 20, 20, 5])]}

# 실력 차이: 가장 서툰 10%와 가장 잘하는 10% 바로 안쪽의 사람
res['skill'] = {t: [round(float(terms(np.array(c[:3])[:, None], z, -1)[0] @ coef[:, c[3] * 3])) for z in (-1.28, 0, 1.28)] for t, c in [('zero', [0, 0, 0, 0]), ('ten', mid)]}

# 두 강화를 함께 올렸을 때. 나머지는 0
res['pairs'] = {}
for a, b in [(0, 1), (0, 2), (1, 2), (0, 3), (2, 3)]:
    rows = [0, 5, 10, 15, 20] if a < 3 else range(6)
    cols = [0, 1, 2, 3, 4, 5] if b == 3 else [0, 5, 10, 15, 20]
    grid = []
    for i in rows:
        combos = []
        for j in cols:
            c = [0, 0, 0, 0]
            c[a], c[b] = i, j
            combos.append(c)
        grid.append([round(v) for v in expect(combos)[0]])
    res['pairs'][f'{a}{b}'] = {'rows': list(rows), 'cols': cols, 'grid': grid}


def spend(step, rule):
    """한 단계를 올리는 데 드는 평균 골드. 실패할수록 확률이 오르고, 정해진 횟수면 반드시 된다"""
    p, left, tries = step['chance'], 1.0, 0.0
    sure = 1 if p >= 1 else math.ceil(rule['sureAfter'] / p)
    for f in range(sure):
        tries += left
        left *= 0 if f == sure - 1 else max(0, 1 - p * (1 + f * rule['failBonus']))
    return tries * step['cost']


ups = json.load(open(table))
res['cost'] = {u['id']: [round(v) for v in np.cumsum([0] + [spend(s, ups['rule']) for s in u['steps']])] for u in ups['upgrades']}

# 맞춘 식에 쓰지 않은 자료로 확인
groups = collections.defaultdict(list)
for r in load(folder, 'check'):
    v = r['levels']
    groups[(v['power'], v['rate'], v['study'], v['armor'])].append(r)
res['runs']['check'] = sum(map(len, groups.values()))
res['check'] = []
for k, g in sorted(groups.items()):
    by = [[r['ends'][-1][0] for r in g if r['build'] == b] for b in BUILDS]
    real = np.mean([np.mean(b) for b in by])
    se = math.sqrt(sum(np.var(b, ddof=1) / len(b) for b in by)) / 4
    all_ = sorted(r['ends'][-1][0] for r in g)
    res['check'].append({'levels': k, 'n': len(g), 'real': round(real), 'err': round(1.96 * se), 'model': round(expect([k])[0][0]), 'half': [round(np.percentile(all_, q)) for q in (25, 50, 75)]})

# 비행기: 강화와 빌드, 실력의 몫을 빼고 견준다
planes = load(folder, 'plane')
res['runs']['plane'] = len(planes)
if planes:
    for tag, strong in [('zero', False), ('ten', True)]:
        rows = {}
        for r in planes:
            if bool(r['levels']) != strong:
                continue
            rows.setdefault(f"{r['plane']}{r['stage']}", []).append((r['ends'][-1][0], BUILDS.index(r['build']), r['z'], r['ends'][-1][1]))
        flat = np.array([v for g in rows.values() for v in g], float)
        # 같은 빌드와 실력의 평균에서 얼마나 다른지로 바꿔 우연을 줄인다
        D = np.stack([np.ones(len(flat)), *(flat[:, 1] == b for b in (1, 2, 3)), flat[:, 2]], 1).astype(float)
        fit = np.linalg.lstsq(D, flat[:, 0], rcond=None)[0]
        base = np.mean([fit[0], *(fit[0] + fit[1:4])])
        res[f'plane_{tag}'] = {}
        for k, g in rows.items():
            a = np.array(g, float)
            d = a[:, 0] - np.stack([np.ones(len(a)), *(a[:, 1] == b for b in (1, 2, 3)), a[:, 2]], 1).astype(float) @ fit
            res[f'plane_{tag}'][k] = [round(base + d.mean()), round(1.96 * d.std(ddof=1) / math.sqrt(len(a))), len(a)]

json.dump(res, open(out, 'w'), ensure_ascii=False)
resid = ends[:, :, 0] - (X @ coef).reshape(len(runs), 6, 3)[:, :, 0]
print('판', res['runs'], '흩어짐', resid.std(0).round())
for k, v in curves.items():
    print(k, [a[0] for a in v][:: 1 if len(v) < 8 else 2], '오차 ±', round(np.mean([(a[2] - a[1]) / 2 for a in v])))
print('빌드', res['builds'])
for c in res['check']:
    print(c['levels'], 'n', c['n'], '잰 값', c['real'], '±', c['err'], '예상', c['model'], '차이', c['model'] - c['real'], c['half'])
print('실력', res['skill'])
print('비용', {k: v[::5] for k, v in res['cost'].items()})
print('짝', {k: v['grid'] for k, v in res['pairs'].items()})
for t in ('plane_zero', 'plane_ten'):
    print(t, dict(sorted(res.get(t, {}).items())))
