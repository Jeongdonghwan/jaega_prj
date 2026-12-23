"""정보 글 검사 (scripts/write_brief.md 규칙). 미달이 하나라도 있으면 종료 코드 1.

  python -I scripts/check_posts.py                 # content/info 전부
  python -I scripts/check_posts.py a.md b.md       # 지정한 글만
  python -I scripts/check_posts.py --demo          # 자체 점검
"""
import glob, json, os, re, sys

for _s in (sys.stdout, sys.stderr):
    try: _s.reconfigure(encoding='utf-8')
    except Exception: pass

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
_F = json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'data', 'facts.json'), encoding='utf-8'))
UNIT = {f['key']: f.get('unit', '') for f in _F.get('items', []) if re.fullmatch(r'\d+(\.\d+)?', str(f['value']))}
BAN = re.compile(r'해드립니다|해 드립니다|지금 바로|걱정 마세요|최고의|완벽|100%|연결해 드|소개해 드|[!！]|[\U0001F300-\U0001FAFF☀-➿]')
PAGE_OF = {'family-care': 'page25', 'service': 'page26', 'cost': 'page15'}  # lib/cats.ts 와 같게
post_path = lambda cat, slug: (f'/page/{PAGE_OF[cat]}' if cat in PAGE_OF else f'/bbs/rwdboard/{cat}') + f'/{slug}'
NEED = ['slug', 'title', 'description', 'keyword', 'volume', 'date', 'summary']


def front(raw):
    m = re.match(r'^---\r?\n([\s\S]*?)\r?\n---\r?\n([\s\S]*)$', raw)
    if not m: return None, raw
    meta = {}
    for line in m.group(1).splitlines():
        if ':' in line:
            k, v = line.split(':', 1); meta[k.strip()] = v.strip().strip('"\'')
    return meta, m.group(2)


def check(raw, keys, slugs, kw_plan=None):
    meta, body = front(raw)
    if meta is None: return ['프런트매터 없음'], 0
    bad = [f'{k} 없음' for k in NEED if not meta.get(k)]
    t, d = meta.get('title', ''), meta.get('description', '')
    if len(t) > 40: bad.append(f'title {len(t)}자(40 이하)')
    if not 45 <= len(d) <= 80: bad.append(f'description {len(d)}자(45~80)')
    kw = (kw_plan or meta.get('keyword', '')).replace(' ', '')
    if kw and not t.replace(' ', '').startswith(kw[:max(4, len(kw) - 2)]): bad.append('title 이 검색어로 시작하지 않음')
    for k in re.findall(r'\{\{\s*([\w.-]+)\s*\}\}', raw):
        if k not in keys: bad.append(f'facts.json 에 없는 키 {{{{{k}}}}}')
    parts = re.split(r'\n(?=## )', body)
    hs = [p.split('\n', 1)[0][3:].strip() for p in parts if p.startswith('## ')]
    secs = [h for h in hs if h not in ('자주 묻는 질문', '출처')]
    if not 5 <= len(secs) <= 8: bad.append(f'절 {len(secs)}개(5~8)')
    if sum(kw in h.replace(' ', '') for h in secs) > 2: bad.append('검색어 든 절 제목 3개 이상')
    if not any(h.endswith('?') for h in secs): bad.append('질문 꼴 절 없음')
    if '자주 묻는 질문' not in hs: bad.append('자주 묻는 질문 없음')
    else:
        faq = parts[hs.index('자주 묻는 질문') + (0 if body.startswith('## ') else 1)]
        n = len(re.findall(r'^### ', faq, re.M))
        if not 3 <= n <= 5: bad.append(f'FAQ {n}개(3~5)')
    if '출처' not in hs: bad.append('출처 없음')
    elif hs[-1] != '출처': bad.append('출처가 맨 끝이 아님')
    if not re.search(r'^\|.*\|\s*$\n^\|\s*:?-{2,}', body, re.M): bad.append('표 없음')
    links = re.findall(r'\]\((/(?:info|bbs|page)/[^)]+)\)', body)
    if not 3 <= len(links) <= 6: bad.append(f'안쪽 링크 {len(links)}개(3~6)')
    for l in links:
        # 주소 = /page/<번호>/<slug>(세 분류) 또는 /bbs/rwdboard/<분류>/<slug>, 끝에 / 없음 (lib/cats.ts 와 같게)
        m = re.fullmatch(r'/(?:page/(page\d+)|bbs/rwdboard/([\w-]+))/([\w-]+)', l)
        if not m or m.group(3) not in slugs: bad.append(f'없는 글 링크 {l}')
        elif isinstance(slugs, dict) and l != post_path(slugs[m.group(3)], m.group(3)): bad.append(f'분류가 다른 링크 {l}')
    for r in [x.strip() for x in meta.get('related', '').split(',') if x.strip()]:
        if r not in slugs: bad.append(f'related 에 없는 글 {r}')
    for k, u in re.findall(r'\{\{\s*([\w.-]+)\s*\}\}(\S?)', raw):  # 값에 단위가 붙어 나오므로 뒤에 같은 단위를 또 쓰면 '15%%'
        if u and UNIT.get(k, '').startswith(u): bad.append(f'단위 두 번 {{{{{k}}}}}{u}')
    m = BAN.search(raw)
    if m: bad.append(f'금지 표현 "{m.group(0)}"')
    txt = re.sub(r'\{\{[^}]+\}\}', '0000', body)
    txt = re.sub(r'^## 출처[\s\S]*$', '', txt, flags=re.M)
    txt = re.sub(r'\[([^\]]+)\]\([^)]+\)', r'\1', txt)
    plain = re.sub(r'[#|\-*:>\s]', '', txt) + re.sub(r'\s', '', meta.get('summary', ''))
    n = len(plain)
    if n < 1500: bad.append(f'본문 {n}자(1,500 이상)')
    ss = [x.strip() for x in re.split(r'(?<=[.다요?])\s+', re.sub(r'[#|*]', ' ', txt)) if len(x.strip()) >= 20]
    if len(ss) != len(set(ss)): bad.append('같은 문장 두 번')
    return bad, n


def main(files):
    keys = {x['key'] for x in json.load(open(os.path.join(ROOT, 'data', 'facts.json'), encoding='utf-8'))['items']}
    plan = {p['slug']: p for p in json.load(open(os.path.join(ROOT, 'data', 'plan.json'), encoding='utf-8'))['posts']}
    files = files or sorted(glob.glob(os.path.join(ROOT, 'content', 'info', '*', '*.md')))
    nbad = 0
    for f in files:
        if os.path.basename(f).startswith('_'): continue
        slug = os.path.basename(f)[:-3]
        bad, n = check(open(f, encoding='utf-8').read(), keys, {k: v['cat'] for k, v in plan.items()}, plan.get(slug, {}).get('keyword'))
        if slug in plan and os.path.basename(os.path.dirname(f)) != plan[slug]['cat']: bad.append('분류 폴더가 plan.json 과 다름')
        print(f"{'✓' if not bad else '✗'} {slug} ({n}자)" + ('' if not bad else ' — ' + ' · '.join(bad)))
        nbad += bool(bad)
    print(f'글 {len(files)}편, 미달 {nbad}편')
    return 1 if nbad else 0


def demo():
    raw = "---\nslug: a\ntitle: 장기요양등급신청 순서\ndescription: " + '가' * 50 + "\nkeyword: 장기요양등급신청\nvolume: 1\ndate: 2026-12-17\nsummary: 요약\n---\n도입.\n\n## 하나?\n| a | b |\n|---|---|\n| 1 | 2 |\n\n## 자주 묻는 질문\n### q?\n답.\n\n## 출처\n- 공단 | 문서 | https://x | 2026-12-17\n"
    bad, _ = check(raw, set(), {'a'})
    assert '절 1개(5~8)' in bad and 'FAQ 1개(3~5)' in bad and not any('표 없음' in b for b in bad) and not any('title' in b for b in bad), bad
    assert any('금지 표현' in b for b in check(raw.replace('도입.', '지금 바로!'), set(), {'a'})[0])
    link = lambda u: check(raw.replace('도입.', f'[글]({u})'), set(), {'a': 'cost'})[0]
    assert not any('링크 /' in b for b in link('/page/page15/a')) and any('분류가 다른' in b for b in link('/bbs/rwdboard/cost/a')) and any('없는 글' in b for b in link('/info/cost/a/'))
    print('demo ok')


if __name__ == '__main__':
    if sys.argv[1:] == ['--demo']: demo()
    else: sys.exit(main(sys.argv[1:]))
