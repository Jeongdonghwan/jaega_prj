# 요양가이드(재가요양 정보 사이트) — 이어서 작업하는 Claude에게

먼저 `SITE.md` 를 읽는다. 단계, 키워드, 수치 관리(`data/facts.json`), 글 규칙(`scripts/write_brief.md`), 확인 필요 항목이 거기 있다.

- 대답과 중간 안내는 모두 한국어.
- 제도 수치는 `data/facts.json` 에만 두고 글은 `{{키}}` 로 부른다. 수치를 글에 직접 타이핑하지 않는다.
- 글을 고치면 프런트매터 `updated:` 를 그날로 올린다.
- 배포 전 `python -I scripts/check_posts.py` 미달 0, 그리고 `~/.claude/skills/site-launch/scripts/check_all.py`.
- 다른 프로젝트(커튼명장·슬기 등)와 섞지 않는다.
