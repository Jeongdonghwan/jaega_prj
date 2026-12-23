import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { CATS, catOf, catPath } from '../../../../lib/cats';
import { allFaqs } from '../../../../lib/posts';
import { breadcrumbJsonLd, faqJsonLd } from '../../../../lib/jsonld';
import { Crumbs, JsonLd } from '../../../../components/Common';
import Qa from '../../../../components/Qa';
import { BRAND, shareMeta } from '../../../../lib/site';

const qsOf = (cat: string) => allFaqs().filter((f) => f.post.cat === cat);
export const dynamicParams = false;
export function generateStaticParams() {
  return CATS.filter((c) => qsOf(c.slug).length).map((c) => ({ cat: c.slug }));
}

export function generateMetadata({ params }: { params: { cat: string } }): Metadata {
  const c = catOf(params.cat)!;
  const n = qsOf(c.slug).length;
  const title = `${c.name} 자주 묻는 질문 ${n}가지 | ${BRAND}`;
  const description = `${c.name}에 대해 보호자가 자주 묻는 질문 ${n}가지와 답을 모았습니다. 답마다 자세한 설명이 있는 글로 이어집니다.`;
  const url = `/bbs/board3/${c.slug}`;
  return { title, description, alternates: { canonical: url }, ...shareMeta(`qna-${c.slug}`, title, { title, description, url }) };
}

export default function QnaCat({ params }: { params: { cat: string } }) {
  const c = catOf(params.cat);
  if (!c) notFound();
  const qs = qsOf(c.slug);
  const crumbs = [{ name: '홈', path: '/' }, { name: '자주 묻는 질문', path: '/bbs/board3' }, { name: c.name, path: `/bbs/board3/${c.slug}` }];
  return (
    <main className="wrap hub qna">
      <JsonLd data={[breadcrumbJsonLd(crumbs), faqJsonLd(qs)]} />
      <Crumbs items={crumbs.slice(0, 2)} />
      <h1>{c.name} 자주 묻는 질문</h1>
      <p className="lead">{c.desc}</p>
      <h2 className="list-h">질문 {qs.length}가지</h2>
      <Qa items={qs} />
      <p className="more"><Link prefetch={false} href={catPath(c.slug)}>{c.name} 글 전체 보기</Link></p>
    </main>
  );
}
