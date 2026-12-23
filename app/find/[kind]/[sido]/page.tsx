// 시·도 허브 — /find/<종류>/<시도>
import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { KINDS, kindPath, sidoPath, sggPath, count, sggCounts, openLists, BASE, fit80 } from '../../../../lib/find';
import { breadcrumbJsonLd } from '../../../../lib/jsonld';
import { Crumbs, JsonLd } from '../../../../components/Common';
import { Sources } from '../../../../components/Find';
import { BRAND, shareMeta } from '../../../../lib/site';

export const dynamicParams = false;
export const generateStaticParams = () => [...new Set(openLists().map((x) => `${x.cat}|${x.sido}`))].map((k) => ({ kind: k.split('|')[0], sido: k.split('|')[1] }));
const dec = (s: string) => decodeURIComponent(s);
const meta = (c: string, s: string) => {
  const K = KINDS[c], rows = sggCounts(c, s).sort((a, b) => b[1] - a[1]);
  const base = `${s} ${K.kw} 기관 ${count(c, s).toLocaleString('ko-KR')}곳, 시·군·구별 기관 수와 목록`;
  return { title: `${base} | ${BRAND}`.length <= 40 ? `${base} | ${BRAND}` : base,
    description: fit80([`${s} ${K.kw} 기관 ${count(c, s).toLocaleString('ko-KR')}곳을 시·군·구별로 찾습니다.`, `${rows.slice(0, 2).map(([g, n]) => `${g} ${n}곳`).join(', ')}.`, `공단 자료 ${BASE['지정']} 기준.`, '주소·인력·평가등급.']) };
};
export function generateMetadata({ params }: { params: { kind: string; sido: string } }): Metadata {
  const c = dec(params.kind), s = dec(params.sido); if (!KINDS[c]) return {};
  const m = meta(c, s);
  return { ...m, alternates: { canonical: sidoPath(c, s) }, ...shareMeta('home', m.title, { ...m, url: sidoPath(c, s) }) };
}
export default function Page({ params }: { params: { kind: string; sido: string } }) {
  const c = dec(params.kind), s = dec(params.sido), K = KINDS[c]; if (!K) notFound();
  const crumbs = [{ name: '홈', path: '/' }, { name: c, path: kindPath(c) }, { name: s, path: sidoPath(c, s) }];
  const open = openLists().filter((x) => x.cat === c && x.sido === s).map((x) => x.sgg);
  const rows = sggCounts(c, s).sort((a, b) => a[0].localeCompare(b[0], 'ko'));
  const top = [...rows].sort((a, b) => b[1] - a[1]);
  return (
    <main className="wrap hub find">
      <JsonLd data={breadcrumbJsonLd(crumbs)} />
      <Crumbs items={crumbs.slice(0, 2)} />
      <p className="eyebrow">{K.q}</p>
      <h1><span>{s} {K.kw} 기관</span> <span className="h1-sub">시·군·구별 {count(c, s).toLocaleString('ko-KR')}곳</span></h1>
      <p className="lead">{s}에서 {c} 급여를 하는 장기요양기관은 {BASE['지정']} 기준 {count(c, s).toLocaleString('ko-KR')}곳입니다. {top.slice(0, 3).map(([g, n]) => `${g} ${n}곳`).join(', ')} 순으로 많고, 가장 적은 곳은 {top[top.length - 1][0]} {top[top.length - 1][1]}곳입니다.</p>
      <h2 className="list-h">{s} 시·군·구별 {K.kw} 기관 수</h2>
      <div className="table"><table>
        <thead><tr><th scope="col">시·군·구</th><th scope="col">기관 수</th></tr></thead>
        <tbody>{rows.map(([g, n]) => <tr key={g}><td data-l="시·군·구">{open.includes(g) ? <Link prefetch={false} href={sggPath(c, s, g)}>{g} {K.kw}</Link> : g}</td><td data-l="기관 수">{n}곳</td></tr>)}</tbody>
      </table></div>
      <Sources />
    </main>
  );
}
