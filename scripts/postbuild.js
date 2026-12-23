// 빌드 뒤: 개인정보처리방침을 예전 주소 그대로 /shop_info/agree.htm 파일로 둔다.
const fs = require('fs');
const OUT = process.env.OUT_DIR || 'out';
const d = `${OUT}/shop_info`;
fs.renameSync(`${d}/agree.html`, `${d}/agree.htm`);
fs.rmSync(`${d}/agree.txt`, { force: true });

// 기관 찾기는 표본 단계 — FIND_SAMPLE=1 로 빌드할 때만 남긴다. 기본 빌드(배포)에서는 쪽·메뉴·사이트맵 어디에도 나오지 않는다.
if (process.env.FIND_SAMPLE !== '1') { for (const f of ['find', 'find.html', 'find.txt']) fs.rmSync(`${OUT}/${f}`, { recursive: true, force: true }); }
