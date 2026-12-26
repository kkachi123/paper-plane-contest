"""강화 0에서 시작해 번 골드로 강화하며 키우는 사람 수백 명을 셈한다. 한 판의 결과는 measure.mjs가 쌓은 판 가운데 강화가 가장 비슷한 것에서 뽑는다.

python3 scripts/balance/grow.py 자료폴더 upgrades.json 결과.json
"""
import json
import math
import sys

import numpy as np

import analyze_lib as lib

folder, table, out = sys.argv[1:4]
rng = np.random.default_rng(7)
ups = json.load(open(table))
steps = {u['id']: u['steps'] for u in ups['upgrades']}
RULE = ups['rule']
runs = lib.read(folder, 'main')
P = np.stack(lib.scale(*np.array([[r['levels'][k] for k in lib.KEYS] for r in runs]).T), 1) * [1, 2.2, 1]
Z = np.array([r['z'] for r in runs])
ends = np.array([[r['ends'][h + 2][:3] for h in range(6)] for r in runs], float)


def play(lv, z):
    at = np.array(lib.scale(lv['power'], lv['rate'], lv['study'])) * [1, 2.2, 1]
    d = ((P - at) ** 2).sum(1) + (0.12 * (Z - z)) ** 2
    near = np.argpartition(d, 40)[:40]
    return ends[rng.choice(near), lv['armor']]


def attempt(u, lv, fails):
    s = steps[u][lv[u]]
    sure = 1 if s['chance'] >= 1 else max(1, math.ceil(RULE['sureAfter'] / s['chance']) - fails[u])
    if sure == 1 or rng.random() < s['chance'] * (1 + fails[u] * RULE['failBonus']):
        lv[u] += 1
        fails[u] = 0
    else:
        fails[u] += 1


def live(first, until, games=60):
    lv = dict.fromkeys(steps, 0)
    fails = dict(lv)
    z = lib.skill(rng)
    purse = 0
    row = []
    for _ in range(games):
        m, g, t = play(lv, z)
        g *= 1 + .1 * lv['magnet']
        row.append([m, g, t, *lv.values()])
        purse += g
        while True:
            left = [u for u in steps if lv[u] < len(steps[u])]
            focus = [u for u in first if lv[u] < min(until, len(steps[u]))]
            pool = focus or left
            if not pool:
                break
            u = min(pool, key=lambda k: steps[k][lv[k]]['cost'])
            if steps[u][lv[u]]['cost'] > purse:
                break
            purse -= steps[u][lv[u]]['cost']
            attempt(u, lv, fails)
    return row


plans = {'even': ((), 0), 'study': (('study',), 10), 'power': (('power',), 10), 'rate': (('rate',), 10), 'armor': (('armor',), 3), 'magnet': (('magnet',), 10), 'noMagnet': (('power', 'study', 'rate', 'armor'), 20)}
res = {}
for k, (first, until) in plans.items():
    a = np.array([live(first, until) for _ in range(300)])
    res[k] = {'m': a[:, :, 0].mean(0).round().tolist(), 'q': np.percentile(a[:, :, 0], [25, 75], axis=0).round().tolist(), 'gold': a[:, :, 1].mean(0).round().tolist(), 'hours': (a[:, :, 2].cumsum(1).mean(0) / 3600).round(2).tolist(), 'levels': a[:, :, 3:].mean(0).round(1).tolist(), 'best': np.maximum.accumulate(a[:, :, 0], 1).mean(0).round().tolist()}
    print(k.ljust(9), *(f"{i + 1}판 {res[k]['m'][i]:.0f}" for i in (0, 2, 4, 9, 19, 29, 39, 59)), '| 총거리/판', round(sum(res[k]['m'][:30]) / 30), '| 60판 강화', res[k]['levels'][59])
real = lib.read(folder, 'grow')
if real:
    full = [r['log'] for r in real]
    n = max(map(len, full))
    res['real'] = []
    for a, b in ((0, 3), (3, 6), (6, 10), (10, 15), (15, 20), (20, 25), (25, 30)):
        v = [np.mean([x[0] for x in f[a:b]]) for f in full if len(f) >= b]
        if len(v) > 2:
            res['real'].append([a + 1, b, round(np.mean(v)), round(1.96 * np.std(v, ddof=1) / math.sqrt(len(v))), len(v), round(np.mean(res['even']['m'][a:b]))])
    print('진짜 판과 비교(부터, 까지, 잰 값, ±, 명, 셈한 값)', *res['real'], sep='\n')
json.dump(res, open(out, 'w'))
