"""기관 찾기 자료 — data/raw(국민건강보험공단 공공데이터 4종) → data/find.json
  python -I -X utf8 scripts/build_find.py            # 표본(SAMPLE_SGG 의 기관만 싣고, SAMPLE_ORG 만 상세 쪽)
서울·경기만. 값이 없는 칸은 지어내지 않고 뺀다. 유형 이름은 원자료(인력현황·입소인원 시트의 유형명) 그대로.
"""
import csv, json, collections, re, sys, openpyxl
RAW = 'data/raw/'
BASE = {'지정': '2026-06-10', '평가': '2026-06-25', '수시평가': '2026-09-17', '치매': '2025-08-07'}
# 종류(주소 칸) ← 기관유형코드
CAT = {'요양원': ['A01', 'A02', 'A03', 'A04', 'A05', 'S41'], '주야간보호': ['B03', 'C03'], '방문요양': ['B01', 'C01'], '방문목욕': ['B02', 'C02'],
       '방문간호': ['B05', 'C05'], '단기보호': ['B04', 'C04'], '복지용구': ['B06', 'C06']}
CAT_OF = {c: k for k, v in CAT.items() for c in v}
SIDO = {'11': '서울', '41': '경기'}
SAMPLE_SGG = ['서울 은평구', '경기 고양시 덕양구']
JOBS = ['시설장', '사무국장', '사회복지사', '의사(전임)', '의사(촉탁)', '간호사', '간호조무사', '치위생사', '물리치료사', '작업치료사', '요양보호사', '영양사', '기타']

wb = openpyxl.load_workbook(RAW + '15124763_장기요양기관_시설별현황_20260610.xlsx', read_only=True)
gen = {}
for r in wb['일반현황'].iter_rows(min_row=2, values_only=True):
    if r[0] and str(r[3]) in SIDO:
        addr = re.sub(r'\s+', ' ', str(r[9] or '')).strip()
        parts = (str(r[6] or '').split() or addr.split())
        sgg = []
        for t in parts[1:3]:                       # 시·도 다음 칸에서 시/군/구로 끝나는 것(최대 2칸: '고양시 덕양구')
            if re.search(r'[시군구]$', t): sgg.append(t)
            else: break
        m = re.search(r'\(([^(),]+동|[^(),]+가)\b', addr)
        dong = parts[-1] if r[6] and len(parts) > len(sgg) + 1 else (m.group(1) if m else '')
        if not sgg: continue
        gen[str(r[0])] = dict(code=str(r[0]), name=str(r[1]).strip(), sido=SIDO[str(r[3])], sgg=' '.join(sgg), dong=dong,
                              since=f'{str(r[7])[:4]}-{str(r[7])[4:6]}-{str(r[7])[6:]}' if r[7] else '', addr=addr, units={})
for r in wb['입소인원'].iter_rows(min_row=2, values_only=True):
    o = gen.get(str(r[0]))
    if o: o['units'].setdefault(r[1], {'code': r[1], 'name': str(r[2]).strip()})['cap'] = r[3]
for r in wb['인력현황'].iter_rows(min_row=2, values_only=True):
    o = gen.get(str(r[0]))
    if o: o['units'].setdefault(r[1], {'code': r[1], 'name': str(r[2]).strip()})['staff'] = {j: n for j, n in zip(JOBS, r[3:]) if n}
ev = collections.defaultdict(list)
for f, kind in [('15104801_장기요양기관_평가결과_2021-2025.csv', '정기'), ('15168158_장기요양기관_수시평가결과_20260917.csv', '수시')]:
    for r in csv.DictReader(open(RAW + f, encoding='cp949')):
        subs = {k: r[k] for k in r if k not in ('연번', '평가구분', '장기요양기관기호', '장기요양기관명', '급여종류', '설립주체', '관할시도명', '관할시군구명', '평가일자', '평가등급', '평가총점') and r[k]}
        ev[r['장기요양기관기호'].replace('-', '')].append(dict(label=r['평가구분'], svc=re.sub(r'^\d+\.', '', r['급여종류']), owner=r['설립주체'], date=r['평가일자'], grade=r['평가등급'], total=r['평가총점'], subs=subs))
dem = {}
for r in csv.DictReader(open(RAW + '15145962_치매관련급여_제공기관_20250807.csv', encoding='cp949')):
    dem[r['장기요양기관기호'].replace('-', '')] = [k for k in list(r)[4:] if r[k] == '1']   # 1 = 제공(파일 범례), 2 = 미제공

orgs = []
for o in gen.values():
    o['cats'] = [c for c in CAT if any(u in CAT[c] for u in o['units'])]
    if not o['cats']: continue
    o['units'] = sorted(o['units'].values(), key=lambda u: u['code'])
    o['evals'] = sorted(ev.get(o['code'], []), key=lambda e: e['date'], reverse=True)
    o['dementia'] = dem.get(o['code'], [])
    o['owner'] = o['evals'][0]['owner'] if o['evals'] else ''
    orgs.append(o)
# 집계(허브 글에 쓰는 숫자) — 종류별 시·도, 시·군·구 기관 수
cnt = collections.Counter()
for o in orgs:
    for c in o['cats']:
        cnt[(c, o['sido'], '')] += 1; cnt[(c, o['sido'], o['sgg'])] += 1
key = lambda o: f"{o['sido']} {o['sgg']}"
sample = [o for o in orgs if key(o) in SAMPLE_SGG]
# 상세 표본 9곳: 은평 = 요양원 2·주야간 1·방문요양 1·방문간호 1, 덕양 = 요양원 1·주야간 2·방문목욕 1 (기관코드 순, 평가 있는 곳 먼저, 요양원 하나는 평가 없는 곳)
def pick(sgg, cat, n, only=False, noeval=False):
    c = [o for o in sample if key(o) == sgg and cat in o['cats'] and (not only or o['cats'] == [cat]) and bool(o['evals']) != noeval and not o.get('detail')]
    for o in sorted(c, key=lambda o: o['code'])[:n]: o['detail'] = True
pick(SAMPLE_SGG[0], '요양원', 1); pick(SAMPLE_SGG[0], '요양원', 1, noeval=True); pick(SAMPLE_SGG[0], '주야간보호', 1); pick(SAMPLE_SGG[0], '방문요양', 1, only=True); pick(SAMPLE_SGG[0], '방문간호', 1)
pick(SAMPLE_SGG[1], '요양원', 1); pick(SAMPLE_SGG[1], '주야간보호', 2); pick(SAMPLE_SGG[1], '방문목욕', 1)
out = dict(base=BASE, cats=list(CAT), sample=SAMPLE_SGG, counts=[[c, s, g, n] for (c, s, g), n in sorted(cnt.items())], orgs=sorted(sample, key=lambda o: o['code']))
json.dump(out, open('data/find.json', 'w', encoding='utf8'), ensure_ascii=False, separators=(',', ':'))
d = [o for o in sample if o.get('detail')]
print(f'서울·경기 {len(orgs)}곳 · 표본 시·군·구 기관 {len(sample)}곳 · 상세 {len(d)}곳')
for o in d: print(' ', o['code'], o['name'], o['cats'], '평가', len(o['evals']), '치매', o['dementia'])
for s in SAMPLE_SGG: print(s, {c: cnt[(c, *s.split(' ', 1))] for c in CAT})
assert len(d) == 9
