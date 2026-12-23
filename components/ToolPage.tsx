// 기능 쪽 공통 틀 — 질문 고르기(Picker) + 고르지 않아도 읽히는 본문 + 자주 묻는 질문
import type { ReactNode } from 'react';
import Picker, { type Q, type Item } from './Picker';
import { Crumbs, JsonLd } from './Common';
import { Faq, Side } from './Find';
import { breadcrumbJsonLd, faqJsonLd } from '../lib/jsonld';
import { SITE_URL, UPDATED } from '../lib/site';

export default function ToolPage(p: { path: string; name: string; h1: string; sub: string; ask: string; lead: string; listH: string; noun: string; questions: Q[]; items: Item[]; children?: ReactNode; side: { title: string; rows: [string, string][]; note?: string }; faqH: string; faq: { q: string; a: string }[] }) {
  const crumbs = [{ name: '홈', path: '/' }, { name: p.name, path: p.path }];
  return (
    <main className="wrap hub tool">
      <JsonLd data={[breadcrumbJsonLd(crumbs), faqJsonLd(p.faq), { '@context': 'https://schema.org', '@type': 'WebPage', name: p.h1, url: `${SITE_URL}${p.path}`, dateModified: UPDATED }]} />
      <Crumbs items={crumbs.slice(0, 1)} />
      <p className="eyebrow">{p.ask}</p>
      <h1><span>{p.h1}</span> <span className="h1-sub">{p.sub}</span></h1>
      <p className="lead">{p.lead}</p>
      <p className="upd">최종 수정 <time dateTime={UPDATED}>{UPDATED}</time> · 고른 답은 이 화면에서만 쓰이고 저장하거나 보내지 않습니다.</p>
      <div className="col">
      <Side {...p.side} />
      <h2>{p.listH}</h2>
      <Picker questions={p.questions} items={p.items} noun={p.noun} />
      {p.children}
      <h2>{p.faqH}</h2>
      <Faq items={p.faq} />
      </div>
    </main>
  );
}
