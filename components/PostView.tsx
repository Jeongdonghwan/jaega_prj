// 글 상세 — 기획서 6절 순서: 경로 › 제목·작성일·수정일·기준 연도 › 핵심 요약 › 목차 › 본문 › 자주 묻는 질문 › 출처 › 관련 글
import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { getPost, postPath, ogKey, relatedOf } from '../lib/posts';
import { P, PAGE_OF, catOf, catPath } from '../lib/cats';
import { articleJsonLd, breadcrumbJsonLd, faqJsonLd, itemListJsonLd } from '../lib/jsonld';
import { Blocks, Crumbs, Inline, JsonLd, PostList, fmt } from './Common';
import FontSize from './FontSize';
import { BRAND, shareMeta, keywordsFor } from '../lib/site';

export function postMeta(cat: string, slug: string): Metadata {
  const p = getPost(cat, slug);
  if (!p) return {};
  const url = postPath(p);
  const title = p.title.length + BRAND.length + 3 <= 40 ? `${p.title} | ${BRAND}` : p.title; // og:title 도 같은 값
  const share = shareMeta(ogKey(p), p.title, { title, description: p.description, url });
  return {
    title,
    description: p.description,
    keywords: keywordsFor(p.keyword),
    alternates: { canonical: url },
    ...share,
    openGraph: { ...share.openGraph, type: 'article', publishedTime: p.date, modifiedTime: p.updated },
  };
}

export default function PostView({ cat, slug }: { cat: string; slug: string }) {
  const p = getPost(cat, slug);
  if (!p) notFound();
  const c = catOf(p.cat)!;
  const path = postPath(p);
  const rel = relatedOf(p);
  const crumbs = [{ name: '홈', path: '/' }, ...(PAGE_OF[c.slug] ? [] : [{ name: '전체 글', path: P.all }]), { name: c.name, path: catPath(c.slug) }, { name: p.title, path }];
  return (
    <main className="wrap article">
      <JsonLd data={[breadcrumbJsonLd(crumbs), articleJsonLd(p), ...(p.faq.length ? [faqJsonLd(p.faq)] : []), ...(rel.length ? [itemListJsonLd(rel)] : [])]} />
      <Crumbs items={crumbs.slice(0, -1)} />
      <h1>{p.title}</h1>
      <div className="meta-row">
        <div className="meta"><time dateTime={p.date}>{fmt(p.date)}</time> 작성 · <time dateTime={p.updated}>{fmt(p.updated)}</time> 수정 · <b>{p.baseYear}년 기준</b></div>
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
            <div>
              <p id="toc-h">목차</p>
              <ol>{p.sections.map((s) => <li key={s.id}><a href={`#${s.id}`}>{s.h}</a></li>)}{p.faq.length > 0 && <li><a href="#faq">자주 묻는 질문</a></li>}</ol>
            </div>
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
      <p className="back"><Link prefetch={false} href={catPath(c.slug)}>{c.name} 글 전체</Link></p>
    </main>
  );
}
