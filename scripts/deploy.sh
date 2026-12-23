#!/usr/bin/env bash
# 빌드 결과(out/)만 deploy 브랜치로 올린다. GitHub Actions(.github/workflows/deploy.yml)가 main 푸시마다 + 매일 06:00 KST 실행(예약 글 공개).
#   bash scripts/deploy.sh <https://도메인>
# 서버 갱신: cd /var/www/jaega && git fetch -q origin deploy && git reset -q --hard origin/deploy
set -euo pipefail
URL=${1:?https://도메인}
cd "$(dirname "$0")/.."
PY=$(command -v python3 || command -v python)
$PY -I scripts/check_posts.py >/dev/null || { $PY -I scripts/check_posts.py | grep '✗'; echo "글 검사 미달"; exit 1; }
$PY -I scripts/make_og.py
rm -rf out
SITE_URL=$URL npx next build
node scripts/postbuild.js
rm -f out/bbs/rwdboard/grade/_none.* out/page/page25/_none.*
grep -q "$URL" out/sitemap.xml || { echo "sitemap에 도메인이 없음"; exit 1; }
# 열린 글이 쓰는 og 만 남긴다(예약 글 제목 노출 방지)
$PY -I - <<'PY'
from pathlib import Path
out = Path('out'); keep = {'home'}
PG = {'page25': 'family-care', 'page26': 'service', 'page15': 'cost'}
for f in [*(out / 'bbs/rwdboard').glob('*/*.html'), *(out / 'page').glob('*/*.html')]:
    keep.add(f'info-{PG.get(f.parent.name, f.parent.name)}-{f.stem}')
n = 0
for f in (out / 'og').glob('*.jpg'):
    if f.stem.startswith('info-') and f.stem not in keep: f.unlink(); n += 1
print('og 정리: 지운 파일', n)
PY
REMOTE=$(git remote get-url origin)
GD="$PWD/.deploy.git"
rm -rf "$GD"; git --git-dir="$GD" init -q -b deploy
git --git-dir="$GD" fetch -q --depth 1 "$REMOTE" deploy 2>/dev/null && git --git-dir="$GD" reset -q --soft FETCH_HEAD || true
git --git-dir="$GD" --work-tree=out add -A
git --git-dir="$GD" --work-tree=out -c user.name="$(git config user.name)" -c user.email="$(git config user.email)" \
  commit -q -m "deploy: $(date +%F)" || echo "바뀐 파일 없음"
git --git-dir="$GD" push -q "$REMOTE" deploy
rm -rf "$GD"
echo "deploy 브랜치 갱신 완료: $(find out -name '*.html' | wc -l) html"
