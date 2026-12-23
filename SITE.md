# 요양가이드 — 재가요양 정보 사이트

기획서: `C:\Users\jdhwa\Downloads\재가요양-정보사이트-기획서.html` (2026-12-17). 운영 중인 사이트 방식(Next 정적 export + GitHub Actions + 172 서버 nginx)으로 만든다(사용자 결정 2026-12-17). Flask·DB·관리자 화면은 쓰지 않는다.

## 단계
| 단계 | 시기 | 내용 | 상태 |
|---|---|---|---|
| 1 | 지금 | 정보 글 32편(8분류), 사이트 소개·개인정보처리방침·문의, 애드센스 신청 | 글 작성 중 |
| 2 | 애드센스 승인 뒤 | 서울 25구 + 경기 시·군(구) 지역 페이지 — 공공데이터(장기요양기관 현황)·공단 지사·치매안심센터가 채워진 곳만 공개, 데이터 기준일 표시. 기관 순위·추천 금지 | 계획 |
| 3 | 은평구 센터 개업 때 | `/center/`, 상담 신청 — `lib/site.ts CENTER_ENABLED` | 자리만 |

## 도메인·주소 (2026-12-23 사용자 결정)
도메인 `https://www.ggsilver.co.kr` (www 로 통일), 주소 끝에 `/` 없음(`next.config.js trailingSlash: false`). 이 도메인에 색인돼 있던 주소 8개를 그대로 쓴다. 주소는 `lib/cats.ts`(P·PAGE_OF·catPath)와 `lib/posts.ts postPath` 에서만 만든다(`scripts/check_posts.py` 의 PAGE_OF 도 같이).

| 주소 | 쓰임 | 메뉴 |
|---|---|---|
| `/bbs/rwdcal` | 처음이라면(읽는 순서) | 위 |
| `/page/page25` | 가족요양 글 목록, 글은 `/page/page25/<slug>` | 위 |
| `/page/page26` | 재가서비스 글 목록, 글은 `/page/page26/<slug>` | 위 |
| `/page/page15` | 비용·본인부담 글 목록, 글은 `/page/page15/<slug>` | 위 |
| `/bbs/rwdboard` | 전체 글. 나머지 5분류(grade·equipment·care-tips·caregiver·choose)는 `/bbs/rwdboard/<분류>`, 글은 `/bbs/rwdboard/<분류>/<slug>` | 위 |
| `/bbs/board3` | 자주 묻는 질문, 분류별은 `/bbs/board3/<분류>` | 위 |
| `/page/page21` | 사이트 소개 | 위 |
| `/shop_info/agree.htm` | 개인정보처리방침 | 아래(푸터) |
| `/contact` | 문의 | 아래(푸터)만 |

- `agree.htm` 은 빌드 뒤 `scripts/postbuild.js` 가 `out/shop_info/agree.html` 의 이름을 바꿔 만든다(`npm run build`·`deploy.sh` 둘 다 실행). 푸터에서는 일반 `<a>` 링크.
- 예전 사이트의 이름·글·사진·비용표는 쓰지 않는다. 상담을 받는 기관처럼 쓰지 않는다.

### nginx (서버 연결 때)
```nginx
server {                                   # www 없는 주소·http → https://www 로 301
    listen 80; listen 443 ssl;
    server_name ggsilver.co.kr;
    return 301 https://www.ggsilver.co.kr$request_uri;
}
server {                                   # http://www → https://www 로 301
    listen 80;
    server_name www.ggsilver.co.kr;
    return 301 https://www.ggsilver.co.kr$request_uri;
}
server {
    listen 443 ssl;
    server_name www.ggsilver.co.kr;
    root /var/www/jaega;                   # 서버 폴더 이름은 만들 때 확인
    charset utf-8;
    rewrite ^/(.+)/$ /$1 permanent;        # 끝에 / 붙은 주소 → 없는 주소로 301
    location = /shop_info/agree.htm { default_type text/html; charset utf-8; }
    location / { try_files $uri $uri.html =404; }   # /bbs/rwdcal → rwdcal.html
    error_page 404 /404.html;
}
```
(http://www 도 80 에서 https://www 로 301. `.htm` 은 nginx 기본 mime 에 text/html 로 들어 있어 location 줄은 확인용.)

## 키워드
`keywords/재가요양_키워드.xlsx` — 네이버 월 검색수 11 이상 986개(2026-12-17 조회). 지역 조합(○○구 방문요양·○○요양원)은 2단계용.
1단계 글 목록과 각 글이 답할 질문: `data/plan.json`.

## 수치
`data/facts.json` — 2026 수가·월 한도액·본인부담률·인정점수·복지용구 한도 등 90항목, 항목마다 기준 연도·출처·확인일. 글 본문은 `{{키}}` 로만 쓴다(`lib/facts.ts`). 연초(고시 개정)에 이 파일만 고치고 `base_year` 를 올린다. `unconfirmed` 목록의 값은 글에 쓰지 않는다.

## 글
- 형식·규칙: `scripts/write_brief.md`, 검사: `python -I scripts/check_posts.py` (배포 때 미달이면 멈춘다).
- 파일: `content/info/<분류>/<slug>.md`. date 가 미래면 그날 06:00 빌드에 공개.
- 글 화면: 경로 › 제목·작성일·수정일·기준 연도 › 핵심 요약 › 목차 › 본문 › 자주 묻는 질문 › 출처(수치 출처 자동) › 관련 글. 글자 크기 보통/크게.

## 확인 필요 (사용자에게 받기)
- 도메인은 정해짐(www.ggsilver.co.kr, 위 '도메인·주소'). 서버 폴더·DNS·인증서는 연결 때 확인.
- 운영 주체 이름·문의 이메일 → `lib/site.ts OPERATOR` (애드센스 승인에 필요).
- GitHub 저장소, 서치어드바이저·서치콘솔 코드, 애드센스 코드(ads.txt).

## 지키는 것
- 의학적 판단 금지, 기관 추천·순위·알선 금지(노인장기요양보험법 제35조 취지), 지어낸 통계·사례 금지.
- 디자인: 공공기관 안내문 톤 — 명조 제목·고딕 본문, 장식·둥근 카드·스크롤 효과 없음, 본문 17px 이상.

## 기능·기관 찾기 (2026-12-23, 로컬까지 — 커밋·배포 전)
메뉴는 두 줄이다. 윗줄은 정보 글(이름 그대로: 처음이라면 / 가족요양 / 재가서비스 / 비용·본인부담 / 전체 글 / 자주 묻는 질문 / 사이트 소개), 아랫줄(남색 띠, `.head-tools`)은 기능이며 질문이 큰 글자, 원래 말이 작은 글자다. 목록은 `components/Common.tsx` 의 `TOOL_NAV`.

| 메뉴(질문) | 작은 글자 | 주소 | 파일 |
|---|---|---|---|
| 우리 동네엔 어디 있나요? | 기관 찾기 | `/find` (표본 빌드에서만) | `app/find/**`, `lib/find.ts`, `data/find.json` |
| 내가 받을 수 있는 복지는? | 노인복지 제도 찾기 | `/welfare` | `app/welfare`, `lib/tools.ts` |
| 내가 받을 수 있는 재가서비스는? | 등급별 재가서비스 | `/homecare` | `app/homecare`, `lib/tools.ts` |
| 나에게 맞는 노인복지는? | 돌봄 방식 고르기 | `/fit` | `app/fit`, `lib/tools.ts` |

**기능 3쪽** — 틀은 `components/ToolPage.tsx`, 고르기는 `components/Picker.tsx`(라디오를 고르면 안 맞는 항목을 숨김, 안 고르면 전부 보임 — 본문은 HTML 에 그대로 있다, 저장·전송 없음). 금액은 `data/facts.json` 값(2026년)이고 본인부담액은 한도액×15% 계산값이라고 적는다. h1 은 검색어(노인복지 제도 / 등급별 재가서비스 / 방문요양·주야간보호·요양원 비교) + 수식어, 질문은 h1 위 작은 줄. 기본 빌드와 사이트맵에 들어간다.

**기관 찾기(표본)** — 자료는 `data/raw` 공단 파일 4종 → `python -I -X utf8 scripts/build_find.py` → `data/find.json`(서울·경기 11,462곳의 종류·시군구별 수 + 표본 시·군·구 2곳의 기관 522곳).
- 주소: `/find` → `/find/<종류>` → `/find/<종류>/<시도>` → `/find/<종류>/<시도>/<시군구>` → 기관 `/find/org/<장기요양기관기호>`(여러 급여를 해도 한 쪽). 빵부스러기 `홈 › 종류 › 시도 › 시군구 키워드 › 기관`.
- 종류 7: 요양원(A01~A05·S41) / 주야간보호(B03·C03) / 방문요양(B01·C01) / 방문목욕(B02·C02) / 방문간호(B05·C05) / 단기보호(B04·C04) / 복지용구(B06·C06). 단기보호·복지용구를 넣을지는 사용자 확인 전.
- 상세는 어디 있나 → 자리는 몇 명 → 직원은 몇 명 → 평가는 어땠나 순서. 방문형은 정원 절 대신 '어떤 급여를 하나'. 전화·현원·비급여는 공개 파일에 없어 싣지 않는다. 평가등급은 공단 자료 그대로이고 뜻풀이를 붙이지 않는다.
- 표본: 서울 은평구·경기 고양시 덕양구, 상세 9곳, 목록 14쪽. `FIND_SAMPLE=1` 일 때만 빌드에 남는다(`lib/site.ts FIND_ON`, `scripts/postbuild.js`).
- 표본 수치(2026-12-23): 상세 9쪽 본문 평균 2,462자, 같은 문장 평균 19%·최대 52%(입소·주야간 6쪽 21%/52%, 방문형 3쪽 22%/23%). 목록 14쪽 평균 30%이나 같은 시·군·구의 방문요양↔방문목욕이 88~90%(같은 기관이 두 급여를 함께 해서 같은 줄이 나옴) — 넓히기 전에 이 둘을 한 쪽으로 합칠지 정해야 한다. 단기보호 목록 2쪽은 본문 1,500~1,650자.


### 디자인 2차 보강 (2026-12-23)
쪽 머리 띠(`--tint`, 경로·h1 을 화면 폭 옅은 면 위에 — box-shadow + clip-path), 기능 줄 한 줄, 고르기 결과 2단(`.pk-list`), 한도액 표 막대(`LimitTable`), 순서 그림(`Flow`). 표본 빌드는 `OUT_DIR=out_s FIND_SAMPLE=1` 로 `out/` 과 따로 만든다.

## 배포 준비 (2026-12-23) — 아직 안 한 것: 원격 저장소 만들기·push·서버·DNS
- 저장소 이름: `jaega_prj` (GitHub Jeongdonghwan 계정에 같은 이름 없음 확인). 로컬 커밋까지 됨, 브랜치 main.
- 순서: GitHub 에 빈 저장소 → `git remote add origin <주소>` → `git push -u origin main` → Actions 가 빌드해 deploy 브랜치 갱신 → 서버에서 clone → `scripts/nginx-site.conf` → certbot.
- 저장소에 안 넣는 것(.gitignore): 점검 보고서(CHECK-REPORT-DATA·CROSS-CHECK), `*_rows.json`, 빌드 폴더, og 이미지(Actions 가 만듦), 공단 원본 자료 `data/raw/`(12MB, `data/find.json` 은 넣음).
- 배포 뒤 확인: ① `https://www.ggsilver.co.kr/` 200, apex·http·끝 `/` 는 301 ② 예전 주소 `/shop_info/agree.htm` 200(text/html) ③ `/sitemap.xml`(58)·`/rss.xml`(32편)·`/robots.txt` ④ `/favicon.ico`·`/icon.png` ⑤ `/find` 404(기관 찾기 표본은 FIND_SAMPLE 을 켠 빌드에만 있음) ⑥ 없는 주소 404 ⑦ `live_check.py`.
