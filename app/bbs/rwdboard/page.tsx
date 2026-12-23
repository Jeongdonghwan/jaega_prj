import type { Metadata } from 'next';
import Link from 'next/link';
import { CATS, catPath } from '../../../lib/cats';
import { getPosts, postsIn } from '../../../lib/posts';
import { breadcrumbJsonLd, itemListJsonLd } from '../../../lib/jsonld';
import { Crumbs, JsonLd, PostList } from '../../../components/Common';
import { BRAND, shareMeta } from '../../../lib/site';

const title = `장기요양·재가요양 정보 전체 | ${BRAND}`;
const description = '장기요양등급, 재가서비스, 비용과 본인부담, 가족요양, 복지용구, 요양보호사, 센터 선택까지 분류별 전체 글.';
export const metadata: Metadata = { title, description, alternates: { canonical: '/bbs/rwdboard' }, ...shareMeta('all', title, { title, description, url: '/bbs/rwdboard' }) };

export default function InfoIndex() {
  const crumbs = [{ name: '홈', path: '/' }, { name: '전체 글', path: '/bbs/rwdboard' }];
  return (
    <main className="wrap hub">
      <JsonLd data={[breadcrumbJsonLd(crumbs), itemListJsonLd(getPosts())]} />
      <Crumbs items={crumbs.slice(0, 1)} />
      <h1>전체 글</h1>
      {CATS.map((c) => {
        const ps = postsIn(c.slug);
        if (!ps.length) return null;
        return (
          <section key={c.slug} className="catblock">
            <h2><Link prefetch={false} href={catPath(c.slug)}>{c.name}</Link></h2>
            <PostList posts={ps.sort((a, b) => b.volume - a.volume)} />
          </section>
        );
      })}
    </main>
  );
}
