"""balance 분석이 함께 쓰는 것: 자료 읽기, 강화 단계를 배율로 바꾸기."""
import glob
import json

import numpy as np

KEYS = ['power', 'rate', 'study']


def read(folder, name):
    return [json.loads(line) for f in sorted(glob.glob(f'{folder}/{name}[0-9]*.jsonl')) for line in open(f) if line.strip()]


def scale(power, rate, study):
    """단계를 게임 안의 배율로 바꾸고 로그를 씌운다. 탄 피해는 21단계부터 한 단계에 +50%"""
    p = np.asarray(power, float)
    return np.log(1 + .1 * np.minimum(p, 20) + .5 * np.maximum(p - 20, 0)), np.log(1 + .03 * np.asarray(rate, float)), np.log(1 + .1 * np.asarray(study, float))


def skill(rng):
    """평범한 사람의 실력. 가장 서툰 10%와 가장 잘하는 10%는 뺀다"""
    while True:
        z = rng.normal()
        if abs(z) < 1.2816:
            return z
