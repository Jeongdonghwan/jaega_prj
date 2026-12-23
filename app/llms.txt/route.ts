// out/llms.txt — AI 검색용 사이트 요약(구글 검색은 쓰지 않음). 분류별 글 제목·주소·한 줄 설명.
import { SITE_URL, BRAND, SITE_DESC } from '../../lib/site';
import { CATS, P } from '../../lib/cats';
import { postsIn, postPath } from '../../lib/posts';
import { TOOL_NAV } from '../../components/Common';

export const dynamic = 'force-static';

export function GET() {
  const lines = [`# ${BRAND}`, '', `> ${SITE_DESC} 수치는 국민건강보험공단·보건복지부 자료 기준이며 글마다 기준 연도와 출처를 적습니다.`, ''];
  for (const c of CATS) {
    const ps = postsIn(c.slug);
    if (!ps.length) continue;
    lines.push(`## ${c.name}`, '', ...ps.map((p) => `- [${p.title}](${SITE_URL}${postPath(p)}): ${p.description}`), '');
  }
  lines.push('## 찾기와 확인', '', ...TOOL_NAV.map((t) => `- [${t.q}](${SITE_URL}${t.path}): ${t.name}`), '');
  lines.push('## 안내', '', `- [자주 묻는 질문](${SITE_URL}${P.qna})`, `- [처음 알아볼 때 읽는 순서](${SITE_URL}${P.guide})`, `- [사이트 소개](${SITE_URL}${P.about})`);
  return new Response(lines.join('\n'), { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
}
