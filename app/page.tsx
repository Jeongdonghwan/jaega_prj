import type { Metadata } from 'next';
import Link from 'next/link';
import { CATS } from '../lib/cats';
import { getPosts, postsIn, postPath, homeFaqs } from '../lib/posts';
import Qa from '../components/Qa';
import { itemListJsonLd, faqJsonLd } from '../lib/jsonld';
import { JsonLd, PostList } from '../components/Common';
import { SITE_NAME, SITE_DESC, shareMeta } from '../lib/site';

export const metadata: Metadata = { title: SITE_NAME, description: SITE_DESC, alternates: { canonical: '/' }, ...shareMeta('home', SITE_NAME, { title: SITE_NAME, description: SITE_DESC, url: '/' }) };

export default function Home() {
  const all = getPosts();
  const guide = all.filter((p) => p.guide).sort((a, b) => a.guide! - b.guide!).slice(0, 6);
  const latest = all.slice(0, 6);
  const top = [...all].sort((a, b) => b.volume - a.volume).slice(0, 30);
  const faqs = homeFaqs();
  return (
    <main>
      {top.length > 0 && <JsonLd data={itemListJsonLd(top)} />}
      {faqs.length > 0 && <JsonLd data={faqJsonLd(faqs)} />}
      <section className="intro">
        <div className="wrap intro-grid">
          <div>
            <h1>부모님 돌봄, 장기요양등급부터 차례로</h1>
            <p>장기요양등급 신청, 방문요양과 주야간보호, 본인부담금, 가족요양, 복지용구, 요양보호사 자격까지. 국민건강보험공단과 보건복지부 자료를 기준으로, 수치마다 기준 연도와 출처를 붙여 정리합니다.</p>
            <p><Link prefetch={false} href="/guide/" className="btn">처음이라면 읽는 순서</Link></p>
          </div>
          {guide.length > 0 && (
            <ol className="intro-steps">
              {guide.map((p, i) => <li key={p.slug}><span>{i + 1}</span><Link prefetch={false} href={postPath(p)}>{p.title}</Link></li>)}
            </ol>
          )}
        </div>
      </section>
      <section className="wrap cats">
        <h2>분류별로 보기</h2>
        <ul className="catgrid">
          {CATS.map((c) => (
            <li key={c.slug}>
              <Link prefetch={false} href={`/info/${c.slug}/`}><strong>{c.name}</strong><span>{c.desc}</span><em>글 {postsIn(c.slug).length}편</em></Link>
            </li>
          ))}
        </ul>
      </section>
      {latest.length > 0 && (
        <section className="band">
          <div className="wrap">
            <h2>최근 글</h2>
            <PostList posts={latest} showCat />
          </div>
        </section>
      )}
      {faqs.length > 0 && (
        <section className="wrap home-faq">
          <h2>자주 묻는 질문</h2>
          <Qa items={faqs} />
          <p><Link prefetch={false} href="/qna/">질문 전체 보기</Link></p>
        </section>
      )}
    </main>
  );
}
