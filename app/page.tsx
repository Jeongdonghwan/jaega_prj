import type { Metadata } from 'next';
import Link from 'next/link';
import { CATS, P, catPath } from '../lib/cats';
import { getPosts, postsIn, postPath, homeFaqs } from '../lib/posts';
import Qa from '../components/Qa';
import { itemListJsonLd, faqJsonLd } from '../lib/jsonld';
import { JsonLd, LimitTable, PostList, TOOL_NAV } from '../components/Common';
import { SITE_NAME, SITE_DESC, shareMeta } from '../lib/site';
import { limitRows } from '../lib/tools';
import { fill } from '../lib/facts';

export const metadata: Metadata = { title: SITE_NAME, description: SITE_DESC, alternates: { canonical: '/' }, ...shareMeta('home', SITE_NAME, { title: SITE_NAME, description: SITE_DESC, url: '/' }) };

const pct = (k: string) => fill(`{{${k}}}`);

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
            <p><Link prefetch={false} href={P.guide} className="btn">처음이라면 읽는 순서</Link></p>
          </div>
          {guide.length > 0 && (
            <ol className="intro-steps">
              {guide.map((p, i) => <li key={p.slug}><span>{i + 1}</span><Link prefetch={false} href={postPath(p)}>{p.title}</Link></li>)}
            </ol>
          )}
        </div>
      </section>
      <section className="wrap home-tools">
        <h2>내 상황으로 찾기</h2>
        <div className="split">
          <ol className="ask">
            {TOOL_NAV.map((t) => <li key={t.path}><Link prefetch={false} href={t.path}><strong>{t.q}</strong><span>{t.name}</span></Link></li>)}
          </ol>
          <div className="numbox">
            <h3>2026년 등급별 재가급여 월 한도액</h3>
            <LimitTable rows={limitRows()} last="다 쓸 때 본인부담" />
            <p>본인부담은 한도액에 {pct('copay_home')}를 곱한 값입니다. <Link prefetch={false} href="/page/page15/monthly-limit-copay">본인부담금과 월 한도액</Link></p>
          </div>
        </div>
      </section>
      <section className="wrap cats">
        <h2>분류별로 보기</h2>
        <ul className="catgrid">
          {CATS.map((c) => (
            <li key={c.slug}>
              <Link prefetch={false} href={catPath(c.slug)}><strong>{c.name}</strong><span>{c.desc}</span><em>글 {postsIn(c.slug).length}편</em></Link>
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
          <div className="split">
            <div>
              <Qa items={faqs} />
              <p><Link prefetch={false} href={P.qna}>질문 전체 보기</Link></p>
            </div>
            <div className="numbox">
              <h3>본인부담 비율 (2026년)</h3>
              <table>
                <thead><tr><th scope="col">구분</th><th scope="col">재가급여</th><th scope="col">시설급여</th></tr></thead>
                <tbody>
                  <tr><td data-l="구분">일반</td><td data-l="재가급여">{pct('copay_home')}</td><td data-l="시설급여">{pct('copay_facility')}</td></tr>
                  <tr><td data-l="구분">기초생활수급자</td><td data-l="재가급여">면제</td><td data-l="시설급여">면제</td></tr>
                </tbody>
              </table>
              <p>감경 대상은 재가급여 9% 또는 6%를 냅니다. <Link prefetch={false} href="/page/page15/monthly-limit-copay">감경과 면제 대상</Link></p>
            </div>
          </div>
        </section>
      )}
    </main>
  );
}
