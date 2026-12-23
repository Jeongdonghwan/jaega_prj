"""공유 썸네일(og) 1200×630 — 사진 없이 글자만(기획서: AI 그림·스톡 금지). public/og/home.jpg + info-<분류>-<slug>.jpg.
먹색 바탕, 분류 이름(남색 띠), 글 제목(명조), 아래 사이트 이름. 이미 있으면 건너뛴다(--force 로 다시).
  python -I scripts/make_og.py [--force]
"""
import glob, os, re, sys, datetime
from PIL import Image, ImageDraw, ImageFont

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, 'public', 'og')
SERIF = ['/usr/share/fonts/opentype/noto/NotoSerifCJK-Bold.ttc', 'C:/Windows/Fonts/NotoSerifKR-Bold.otf', 'C:/Windows/Fonts/malgunbd.ttf']
SANS = ['/usr/share/fonts/opentype/noto/NotoSansCJK-Bold.ttc', 'C:/Windows/Fonts/malgunbd.ttf']
CATS = dict(re.findall(r"slug: '([\w-]+)', name: '([^']+)'", open(os.path.join(ROOT, 'lib', 'cats.ts'), encoding='utf-8').read()))
BRAND = re.search(r"BRAND = '([^']+)'", open(os.path.join(ROOT, 'lib', 'site.ts'), encoding='utf-8').read()).group(1)
TODAY = os.environ.get('BUILD_DATE') or (datetime.datetime.utcnow() + datetime.timedelta(hours=9)).strftime('%Y-%m-%d')


def font(paths, size):
    for p in paths:
        if os.path.exists(p): return ImageFont.truetype(p, size)
    return ImageFont.load_default()


def wrap(d, text, f, width):
    lines, cur = [], ''
    for w in text.split(' '):
        t = (cur + ' ' + w).strip()
        if d.textlength(t, font=f) <= width: cur = t
        else: lines.append(cur); cur = w
    return lines + [cur] if cur else lines


def card(path, label, title):
    im = Image.new('RGB', (1200, 630), '#1c1f24')
    d = ImageDraw.Draw(im)
    d.rectangle([0, 0, 1200, 10], fill='#1d4e89')
    fl = font(SANS, 30)
    d.rectangle([80, 90, 80 + d.textlength(label, font=fl) + 36, 142], fill='#1d4e89')
    d.text((98, 96), label, font=fl, fill='#ffffff')
    size = 66
    while size > 40:
        ft = font(SERIF, size)
        lines = wrap(d, title, ft, 1040)
        if len(lines) <= 3: break
        size -= 4
    y = 190
    for ln in lines[:3]:
        d.text((80, y), ln, font=ft, fill='#ffffff'); y += int(size * 1.35)
    d.line([80, 520, 1120, 520], fill='#4a4f58', width=2)
    d.text((80, 545), BRAND, font=font(SERIF, 34), fill='#ffffff')
    d.text((1120, 552), '장기요양·재가요양 정보', font=font(SANS, 24), fill='#9aa0a8', anchor='ra')
    im.save(path, 'JPEG', quality=86)


def main(force):
    os.makedirs(OUT, exist_ok=True)
    jobs = [('home', '재가요양 정보', '부모님 돌봄, 장기요양등급부터 차례로')]
    for f in glob.glob(os.path.join(ROOT, 'content', 'info', '*', '*.md')):
        if os.path.basename(f).startswith('_'): continue
        raw = open(f, encoding='utf-8').read()
        m = dict(re.findall(r'^(slug|title|date): *(.+)$', raw.split('\n---', 1)[0], re.M))
        cat = os.path.basename(os.path.dirname(f))
        if m.get('slug') and m.get('date', '9') <= TODAY:
            jobs.append((f"info-{cat}-{m['slug']}", CATS.get(cat, ''), m['title'].strip('"\'')))
    # 글이 아닌 쪽 — 분류 허브·질문 쪽·고정 쪽·기능 쪽(쪽마다 다른 그림)
    cats = re.findall(r"slug: '([\w-]+)', title: '([^']+)', name: '([^']+)'", open(os.path.join(ROOT, 'lib', 'cats.ts'), encoding='utf-8').read())
    for slug, title, name in cats:
        jobs += [(f'cat-{slug}', name, title), (f'qna-{slug}', '자주 묻는 질문', f'{name} 자주 묻는 질문')]
    jobs += [('qna', '자주 묻는 질문', '장기요양 자주 묻는 질문 모음'), ('all', '전체 글', '장기요양·재가요양 정보 전체'), ('guide', '처음이라면', '장기요양 처음 알아볼 때 읽는 순서'),
             ('about', '사이트 소개', f'{BRAND} 소개'), ('contact', '문의', f'{BRAND} 문의'), ('privacy', '개인정보처리방침', '개인정보처리방침'),
             ('welfare', '내가 받을 수 있는 복지는?', '노인복지 제도 대상과 신청하는 곳'), ('homecare', '내가 받을 수 있는 재가서비스는?', '등급별 재가서비스 월 한도액과 본인부담금'), ('fit', '나에게 맞는 노인복지는?', '방문요양·주야간보호·요양원 비교')]
    n = 0
    for key, label, title in jobs:
        p = os.path.join(OUT, f'{key}.jpg')
        if force or not os.path.exists(p): card(p, label, title); n += 1
    print(f'og: {n}장 만듦 (전체 {len(jobs)})')


if __name__ == '__main__':
    main('--force' in sys.argv)
