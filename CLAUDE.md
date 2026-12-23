# 요양가이드(재가요양 정보 사이트) — 이어서 작업하는 Claude에게

먼저 `SITE.md` 를 읽는다. 단계, 키워드, 수치 관리(`data/facts.json`), 글 규칙(`scripts/write_brief.md`), 확인 필요 항목이 거기 있다.

- 대답과 중간 안내는 모두 한국어.
- 제도 수치는 `data/facts.json` 에만 두고 글은 `{{키}}` 로 부른다. 수치를 글에 직접 타이핑하지 않는다.
- 글을 고치면 프런트매터 `updated:` 를 그날로 올린다.
- 배포 전 `python -I scripts/check_posts.py` 미달 0, 그리고 `~/.claude/skills/site-launch/scripts/check_all.py`.
- 도메인은 `https://www.ggsilver.co.kr`, 주소 끝에 `/` 없음. 그 도메인의 예전 주소 8개(`/bbs/rwdcal`·`/bbs/board3`·`/page/page25`·`/page/page26`·`/page/page15`·`/page/page21`·`/shop_info/agree.htm`·`/bbs/rwdboard`)를 그대로 쓴다 — 쓰임은 SITE.md '도메인·주소' 표. 예전 주소 8개와 기존 메뉴 이름은 바꾸지 않는다. 새 주소는 기능 3쪽(`/welfare`·`/homecare`·`/fit`)과 기관 찾기(`/find/…`, 표본 단계)뿐이다(2026-12-23, SITE.md '기능·기관 찾기'). 빌드는 `npm run build`(끝에 `scripts/postbuild.js` 가 agree.htm 을 만든다).
- 예전 사이트의 이름·글·사진·비용표는 쓰지 않고, 상담을 받는 기관처럼 쓰지 않는다.
- 다른 프로젝트(커튼명장·슬기 등)와 섞지 않는다.
- 기관 찾기(`/find`)는 표본 단계다. `FIND_SAMPLE=1 npm run build` 일 때만 쪽·메뉴·사이트맵·llms.txt 에 나오고, 기본 빌드(배포)에서는 `scripts/postbuild.js` 가 `out/find` 를 지운다. 사용자가 넓히라고 하기 전에는 `scripts/build_find.py` 의 `SAMPLE_SGG`(시·군·구 2곳)·상세 9곳을 늘리지 않는다.
- 기능 쪽은 "받을 수 있습니다" 로 단정하지 않는다("알아볼 만한 제도", 공단·행정복지센터 확인). 고른 답은 화면 안에서만 쓰고 저장·전송하지 않는다. 이름·연락처를 받지 않는다. 기관을 추천하거나 순위를 매기지 않는다.
- 화면 폭 규칙: 읽는 쪽(글·기관·기능)은 본문 760 + 오른쪽 옆 칸 232(`.toc`), 목록 쪽(허브)은 목록이 1040 을 다 쓰고 문단만 760. 새 상자에 제멋대로 max-width 를 주지 않는다.
