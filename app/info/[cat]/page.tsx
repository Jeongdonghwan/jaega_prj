import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { CATS, catOf } from '../../../lib/cats';
import { postsIn } from '../../../lib/posts';
import { breadcrumbJsonLd, itemListJsonLd } from '../../../lib/jsonld';
import { Crumbs, JsonLd, PostList } from '../../../components/Common';
import { BRAND, shareMeta } from '../../../lib/site';

export const dynamicParams = false;
export const generateStaticParams = () => CATS.map((c) => ({ cat: c.slug }));

export function generateMetadata({ params }: { params: { cat: string } }): Metadata {
  const c = catOf(params.cat);
  if (!c) return {};
  const title = `${c.name} 정리 | ${BRAND}`;
  const description = `${c.desc} ${c.name} 글을 검색이 많은 질문부터 차례로 모았습니다.`;
  return { title, description, alternates: { canonical: `/info/${c.slug}/` }, ...shareMeta('home', title, { title, description, url: `/info/${c.slug}/` }) };
}

export default function CatPage({ params }: { params: { cat: string } }) {
  const c = catOf(params.cat);
  if (!c) notFound();
  const ps = postsIn(c.slug).sort((a, b) => b.volume - a.volume);
  const crumbs = [{ name: '홈', path: '/' }, { name: c.name, path: `/info/${c.slug}/` }];
  return (
    <main className="wrap hub">
      <JsonLd data={[breadcrumbJsonLd(crumbs), ...(ps.length ? [itemListJsonLd(ps)] : [])]} />
      <Crumbs items={crumbs.slice(0, 1)} />
      <h1>{c.name}</h1>
      <p className="lead">{c.desc}</p>
      <h2 className="list-h">{c.name} 글 {ps.length}편</h2>
      {ps.length ? <PostList posts={ps} /> : <p>준비 중인 글입니다.</p>}
    </main>
  );
}
