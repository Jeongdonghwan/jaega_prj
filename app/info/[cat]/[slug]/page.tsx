// 글 상세 — 기획서 6절 순서: 경로 › 제목·작성일·수정일·기준 연도 › 핵심 요약 › 목차 › 본문 › 자주 묻는 질문 › 출처 › 관련 글
import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { getPosts, getPost, postPath, ogKey, relatedOf } from '../../../../lib/posts';
import { catOf } from '../../../../lib/cats';
import { articleJsonLd, breadcrumbJsonLd, faqJsonLd } from '../../../../lib/jsonld';
import { Blocks, Crumbs, Inline, JsonLd, PostList, fmt } from '../../../../components/Common';
import FontSize from '../../../../components/FontSize';
import { BRAND, shareMeta } from '../../../../lib/site';

export const dynamicParams = false;

export function generateStaticParams() {
  const ps = getPosts();
  return ps.length ? ps.map((p) => ({ cat: p.cat, slug: p.slug })) : [{ cat: 'grade', slug: '_none' }];
}

export function generateMetadata({ params }: { params: { cat: string; slug: string } }): Metadata {
  const p = getPost(params.cat, params.slug);
  if (!p) return {};
  const url = postPath(p);
  const share = shareMeta(ogKey(p), p.title, { title: p.title, description: p.description, url });
  return {
    title: p.title.length + BRAND.length + 3 <= 40 ? `${p.title} | ${BRAND}` : p.title,
    description: p.description,
    alternates: { canonical: url },
    ...share,
    openGraph: { ...share.openGraph, type: 'article', publishedTime: p.date, modifiedTime: p.updated },
  };
}

export default function PostPage({ params }: { params: { cat: string; slug: string } }) {
  const p = getPost(params.cat, params.slug);
  if (!p) notFound();
  const c = catOf(p.cat)!;
  const path = postPath(p);
  const rel = relatedOf(p);
  const crumbs = [{ name: '홈', path: '/' }, { name: c.name, path: `/info/${c.slug}/` }, { name: p.title, path }];
  return (
    <main className="wrap article">
      <JsonLd data={[breadcrumbJsonLd(crumbs), articleJsonLd(p), ...(p.faq.length ? [faqJsonLd(p.faq)] : [])]} />
      <Crumbs items={crumbs.slice(0, 2)} />
      <h1>{p.title}</h1>
      <div className="meta-row">
        <div className="meta">{fmt(p.date)} 작성 · {fmt(p.updated)} 수정 · <b>{p.baseYear}년 기준</b></div>
        <FontSize />
      </div>
      {p.summary.length > 0 && (
        <section className="summary" aria-labelledby="sum-h">
          <h2 id="sum-h">핵심 요약</h2>
          <ul>{p.summary.map((s, i) => <li key={i}><Inline text={s} /></li>)}</ul>
        </section>
      )}
      <div className="body">
        <Blocks blocks={p.lead} />
        {p.sections.length > 2 && (
          <nav className="toc" aria-labelledby="toc-h">
            <p id="toc-h">목차</p>
            <ol>{p.sections.map((s) => <li key={s.id}><a href={`#${s.id}`}>{s.h}</a></li>)}{p.faq.length > 0 && <li><a href="#faq">자주 묻는 질문</a></li>}</ol>
          </nav>
        )}
        {p.sections.map((s) => (
          <section key={s.id} id={s.id}>
            <h2>{s.h}</h2>
            <Blocks blocks={s.blocks} />
          </section>
        ))}
        {p.faq.length > 0 && (
          <section id="faq" className="faq">
            <h2>자주 묻는 질문</h2>
            {p.faq.map((f, i) => (
              <details key={i} open={i === 0}>
                <summary>{f.q}</summary>
                <p><Inline text={f.a} /></p>
              </details>
            ))}
          </section>
        )}
        {p.sources.length > 0 && (
          <section className="sources">
            <h2>출처</h2>
            <ol>{p.sources.map((s, i) => <li key={i}><a href={s.url} target="_blank" rel="noopener">{s.org} — {s.doc}</a>{s.checked && <span> ({fmt(s.checked)} 확인)</span>}</li>)}</ol>
          </section>
        )}
      </div>
      {rel.length > 0 && (
        <section className="related">
          <h2>함께 읽으면 좋은 글</h2>
          <PostList posts={rel} showCat brief />
        </section>
      )}
      <p className="back"><Link prefetch={false} href={`/info/${c.slug}/`}>{c.name} 글 전체</Link></p>
    </main>
  );
}
