// 종류 허브 — /find/<종류>
import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { KINDS, KIND_NAMES, kindPath, sidoPath, sggPath, count, openLists, costOf, BASE } from '../../../lib/find';
import { breadcrumbJsonLd } from '../../../lib/jsonld';
import { Crumbs, JsonLd } from '../../../components/Common';
import { Sources } from '../../../components/Find';
import { BRAND, shareMeta } from '../../../lib/site';

export const dynamicParams = false;
export const generateStaticParams = () => KIND_NAMES.filter((c) => openLists().some((x) => x.cat === c)).map((kind) => ({ kind }));
const dec = (s: string) => decodeURIComponent(s);
const meta = (c: string) => {
  const K = KINDS[c], s = count(c, '서울'), g = count(c, '경기');
  return { title: `서울·경기 ${K.kw} 기관 ${(s + g).toLocaleString('ko-KR')}곳, 시·군·구별 찾기 | ${BRAND}`.replace(/ \| .*$/, (m) => (`서울·경기 ${K.kw} 기관 ${(s + g).toLocaleString('ko-KR')}곳, 시·군·구별 찾기${m}`.length <= 40 ? m : '')),
    description: `서울 ${K.kw} ${s.toLocaleString('ko-KR')}곳, 경기 ${K.kw} ${g.toLocaleString('ko-KR')}곳을 시·군·구별로 찾습니다. 주소·인력·평가등급, 공단 자료 ${BASE['지정']} 기준.` };
};
export function generateMetadata({ params }: { params: { kind: string } }): Metadata {
  const c = dec(params.kind); if (!KINDS[c]) return {};
  const m = meta(c);
  return { ...m, alternates: { canonical: kindPath(c) }, ...shareMeta('home', m.title, { ...m, url: kindPath(c) }) };
}
export default function Page({ params }: { params: { kind: string } }) {
  const c = dec(params.kind), K = KINDS[c]; if (!K) notFound();
  const crumbs = [{ name: '홈', path: '/' }, { name: c, path: kindPath(c) }];
  const open = openLists().filter((x) => x.cat === c);
  return (
    <main className="wrap hub find">
      <JsonLd data={breadcrumbJsonLd(crumbs)} />
      <Crumbs items={crumbs.slice(0, 1)} />
      <p className="eyebrow">{K.q}</p>
      <h1><span>서울·경기 {K.kw} 기관</span> <span className="h1-sub">시·도와 시·군·구로 찾기</span></h1>
      <p className="lead">{c}{/[가-힣]$/.test(c) ? '' : ''} — {K.one}. 서울에 {count(c, '서울').toLocaleString('ko-KR')}곳, 경기에 {count(c, '경기').toLocaleString('ko-KR')}곳이 지정돼 있습니다({BASE['지정']} 기준). <Link prefetch={false} href={K.post}>{c} 설명 글</Link></p>
      <h2 className="list-h">시·도 고르기</h2>
      <ul className="links">{['서울', '경기'].filter((s) => open.some((x) => x.sido === s)).map((s) => <li key={s}><Link prefetch={false} href={sidoPath(c, s)}>{s} {K.kw} {count(c, s).toLocaleString('ko-KR')}곳</Link></li>)}</ul>
      <h2 className="list-h">시·군·구 바로 가기</h2>
      <ul className="links">{open.map((x) => <li key={x.sgg}><Link prefetch={false} href={sggPath(c, x.sido, x.sgg)}>{x.sgg} {K.kw} {count(c, x.sido, x.sgg)}곳</Link></li>)}</ul>
      <h2 className="list-h">{c} 급여비용</h2>
      <p>{costOf(c)} 금액은 2026년 기준입니다.</p>
      <Sources />
    </main>
  );
}
