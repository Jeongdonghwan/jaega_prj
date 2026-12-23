// 종류 + 시·군·구 목록(키워드 쪽) — /find/<종류>/<시도>/<시군구>
import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { KINDS, KIND_NAMES, kindPath, sidoPath, sggPath, orgPath, openLists, listText, inSgg, capOf, latest, staffSum, BASE } from '../../../../../lib/find';
import { breadcrumbJsonLd, faqJsonLd } from '../../../../../lib/jsonld';
import { Crumbs, JsonLd } from '../../../../../components/Common';
import { Facts, Faq, Sources, Toc } from '../../../../../components/Find';
import { SITE_URL, UPDATED, shareMeta } from '../../../../../lib/site';

export const dynamicParams = false;
export const generateStaticParams = () => openLists().map((x) => ({ kind: x.cat, sido: x.sido, sgg: x.sgg.replace(/ /g, '-') }));
const P = (p: { kind: string; sido: string; sgg: string }) => ({ c: decodeURIComponent(p.kind), s: decodeURIComponent(p.sido), g: decodeURIComponent(p.sgg).replace(/-/g, ' ') });
export function generateMetadata({ params }: { params: { kind: string; sido: string; sgg: string } }): Metadata {
  const { c, s, g } = P(params); if (!KINDS[c]) return {};
  const t = listText(c, s, g);
  return { title: t.title, description: t.description, alternates: { canonical: sggPath(c, s, g) }, ...shareMeta('home', t.title, { title: t.title, description: t.description, url: sggPath(c, s, g) }) };
}
export default function Page({ params }: { params: { kind: string; sido: string; sgg: string } }) {
  const { c, s, g } = P(params); if (!KINDS[c] || !inSgg(c, s, g).length) notFound();
  const t = listText(c, s, g), K = t.K;
  const crumbs = [{ name: '홈', path: '/' }, { name: c, path: kindPath(c) }, { name: s, path: sidoPath(c, s) }, { name: t.kw, path: sggPath(c, s, g) }];
  const others = KIND_NAMES.filter((k) => k !== c && inSgg(k, s, g).length);
  const otherSgg = openLists().filter((x) => x.cat === c && x.sgg !== g);
  return (
    <main className="wrap hub find">
      <JsonLd data={[breadcrumbJsonLd(crumbs), faqJsonLd(t.faq), { '@context': 'https://schema.org', '@type': 'WebPage', name: t.title, url: `${SITE_URL}${sggPath(c, s, g)}`, dateModified: UPDATED }]} />
      <Crumbs items={crumbs.slice(0, 3)} />
      <p className="eyebrow">{s} {g} · {c}</p>
      <h1><span>{t.kw}</span> <span className="h1-sub">{t.sub}</span></h1>
      <p className="lead">{t.lead}</p>
      <p className="upd">최종 수정 <time dateTime={UPDATED}>{UPDATED}</time></p>
      <div className="col">
      <Toc title={`${g.split(' ').pop()} 동별로 보기`} items={[...t.dongs.map(([d, list]) => [`d-${d}`, `${d} ${list.length}곳`] as [string, string]), ['faq', '자주 묻는 질문'], ['rel', '함께 볼 것'], ['src', '자료 출처']]} />
      <section className="sum"><h2>{t.kw} 핵심 요약</h2><p>{t.summary}</p><Facts items={t.facts} /></section>
      <h2>{t.kw} 기관, 동별 목록</h2>
      <p className="note">동 이름순, 같은 동 안에서는 기관 이름순입니다. {K.cap ? '정원은 지정받은 최대 인원입니다.' : '방문형 급여라 정원 칸이 없습니다.'}</p>
      {t.dongs.map(([d, list]) => (
        <section key={d} className="dong" id={`d-${d}`}>
          <h3>{d} <span>{list.length}곳</span></h3>
          <ul className="rows">
            {list.map((o) => { const e = latest(o), cw = staffSum(o)['요양보호사']; return (
              <li key={o.code}>
                <div className="r-name">{o.detail ? <Link prefetch={false} href={orgPath(o)}>{o.name}</Link> : o.name}{o.cats.length > 1 && <small>{o.cats.filter((x) => x !== c).join('·')} 함께</small>}</div>
                <div className="r-addr">{o.addr}</div>
                <div className="r-nums">{K.cap && capOf(o, c) > 0 && <span>정원 {capOf(o, c)}명</span>}{cw ? <span>요양보호사 {cw}명</span> : null}<span>{e ? `${e.label.replace('년 ', ' ')} ${e.grade}등급` : '평가 기록 없음'}</span></div>
              </li>
            ); })}
          </ul>
        </section>
      ))}
      {t.sections.map((x) => (
        <section key={x.h}>
          <h2>{x.h}</h2>
          <p>{x.p}</p>
          {'kind' in x && x.kind === 'dist' && (
            <div className="table"><table><thead><tr><th scope="col">최근 평가등급</th><th scope="col">기관 수</th></tr></thead>
              <tbody>{t.dist.map(([gr, n]) => <tr key={gr}><td data-l="최근 평가등급">{gr === '기록 없음' ? gr : `${gr}등급`}</td><td data-l="기관 수">{n}곳</td></tr>)}</tbody></table></div>
          )}
        </section>
      ))}
      <h2 id="faq">{t.kw} 자주 묻는 질문</h2>
      <Faq items={t.faq} />
      <h2 id="rel">{t.kw}와 함께 볼 것</h2>
      <div className="rel">
        {others.length > 0 && <div><h3>{g}의 다른 급여</h3><ul className="links">{others.map((k) => <li key={k}><Link prefetch={false} href={sggPath(k, s, g)}>{g.split(' ').pop()} {KINDS[k].kw}</Link></li>)}</ul></div>}
        {otherSgg.length > 0 && <div><h3>다른 지역의 {c}</h3><ul className="links">{otherSgg.map((x) => <li key={x.sgg}><Link prefetch={false} href={sggPath(c, x.sido, x.sgg)}>{x.sgg.split(' ').pop()} {K.kw}</Link></li>)}<li><Link prefetch={false} href={sidoPath(c, s)}>{s} {K.kw} 전체</Link></li></ul></div>}
        <div><h3>{c} 알아보기</h3><ul className="links"><li><Link prefetch={false} href={K.post}>{c} 설명 글</Link></li><li><Link prefetch={false} href="/page/page15/monthly-limit-copay">본인부담금과 월 한도액</Link></li><li><Link prefetch={false} href="/bbs/rwdboard/choose/find-agency">공단 누리집에서 기관 찾는 법</Link></li><li><Link prefetch={false} href="/homecare">내가 받을 수 있는 재가서비스는?</Link></li></ul></div>
      </div>
      <Sources />
      </div>
    </main>
  );
}
