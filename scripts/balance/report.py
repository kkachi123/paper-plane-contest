"""분석 결과를 보고서 페이지에 넣는다. python3 scripts/balance/report.py 결과.json 성장.json 나올파일.html"""
import json
import pathlib
import sys

stats, growth, out = sys.argv[1:4]
page = (pathlib.Path(__file__).parent / 'report.html').read_text()
r, g = json.load(open(stats)), json.load(open(growth))
lo, _, hi = r['skill']['zero']
page = page.replace('/*DATA*/null', json.dumps(r)).replace('/*GROW*/null', json.dumps(g)).replace('SKLO', f'{lo:,}m').replace('SKHI', f'{hi:,}m')
pathlib.Path(out).write_text(page)
