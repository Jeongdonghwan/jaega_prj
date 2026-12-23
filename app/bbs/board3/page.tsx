import type { Metadata } from 'next';
import Link from 'next/link';
import { CATS } from '../../../lib/cats';
import { allFaqs, postPath } from '../../../lib/posts';
import { breadcrumbJsonLd } from '../../../lib/jsonld';
import { Crumbs, JsonLd } from '../../../components/Common';
import { BRAND, shareMeta } from '../../../lib/site';

const title = `장기요양 자주 묻는 질문 모음 | ${BRAND}`;
const description = '장기요양등급 신청, 방문요양 비용, 가족요양, 복지용구, 요양보호사 자격까지 보호자가 자주 묻는 질문과 답을 분류별로 모았습니다.';
export const metadata: Metadata = { title, description, alternates: { canonical: '/bbs/board3' }, ...shareMeta('qna', title, { title, description, url: '/bbs/board3' }) };

export default function QnaHub() {
  const all = allFaqs();
  const crumbs = [{ name: '홈', path: '/' }, { name: '자주 묻는 질문', path: '/bbs/board3' }];
  return (
    <main className="wrap hub qna">
      <JsonLd data={[breadcrumbJsonLd(crumbs)]} />
      <Crumbs items={crumbs.slice(0, 1)} />
      <h1>자주 묻는 질문</h1>
      <p className="lead">각 글 끝의 질문을 분류별로 모았습니다. 분류를 누르면 질문과 답을 한 쪽에서 볼 수 있습니다.</p>
      {CATS.map((c) => {
        const qs = all.filter((f) => f.post.cat === c.slug);
        return qs.length ? (
          <section key={c.slug} className="catblock">
            <h2><Link prefetch={false} href={`/bbs/board3/${c.slug}`}>{c.name} 질문 {qs.length}가지</Link></h2>
            <ul className="qlist">{qs.map((f) => <li key={f.q}><Link prefetch={false} href={postPath(f.post)}>{f.q}</Link></li>)}</ul>
          </section>
        ) : null;
      })}
    </main>
  );
}
