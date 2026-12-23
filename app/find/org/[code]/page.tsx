// 기관 상세 — /find/org/<기관코드>. 여러 급여를 하는 기관도 한 쪽.
import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { KINDS, kindPath, sidoPath, sggPath, orgPath, openOrgs, orgOf, orgText, mainUnits, roomUnits, short, BASE } from '../../../../lib/find';
import { breadcrumbJsonLd, faqJsonLd } from '../../../../lib/jsonld';
import { Crumbs, JsonLd } from '../../../../components/Common';
import { Facts, Faq, Sources, Toc } from '../../../../components/Find';
import { SITE_URL, UPDATED, shareMeta } from '../../../../lib/site';

export const dynamicParams = false;
export const generateStaticParams = () => openOrgs().map((o) => ({ code: o.code }));
export function generateMetadata({ params }: { params: { code: string } }): Metadata {
  const o = orgOf(params.code); if (!o) return {};
  const t = orgText(o);
  return { title: t.title, description: t.description, alternates: { canonical: orgPath(o) }, ...shareMeta('home', t.title, { title: t.title, description: t.description, url: orgPath(o) }) };
}
export default function Page({ params }: { params: { code: string } }) {
  const o = orgOf(params.code); if (!o || !o.detail) notFound();
  const t = orgText(o), c = t.cat;
  const crumbs = [{ name: '홈', path: '/' }, { name: c, path: kindPath(c) }, { name: o.sido, path: sidoPath(c, o.sido) }, { name: `${short(o.sgg)} ${KINDS[c].kw}`, path: sggPath(c, o.sido, o.sgg) }, { name: o.name, path: orgPath(o) }];
  const near = [...t.peers.filter((p) => p.code !== o.code && p.dong === o.dong), ...t.peers.filter((p) => p.code !== o.code && p.dong !== o.dong)].slice(0, 10);
  const units = [...mainUnits(o), ...roomUnits(o)].filter((u) => u.staff && Object.keys(u.staff).length);
  return (
    <main className="wrap hub find">
      <JsonLd data={[breadcrumbJsonLd(crumbs), faqJsonLd(t.faq), { '@context': 'https://schema.org', '@type': 'WebPage', name: t.title, url: `${SITE_URL}${orgPath(o)}`, dateModified: UPDATED }]} />
      <Crumbs items={crumbs.slice(0, 4)} />
      <p className="eyebrow">{o.sido} {o.sgg} · {o.cats.join(' · ')}</p>
      <h1><span>{o.name}</span> <span className="h1-sub">{short(o.sgg)} {o.dong} {c} {t.sub}</span></h1>
      <p className="lead">{t.lead}</p>
      <p className="upd">최종 수정 <time dateTime={UPDATED}>{UPDATED}</time> · 자료 기준일 {BASE['지정']}</p>
      <div className="col">
      <Toc items={[...t.sections.map((x, i) => [`s${i + 1}`, x.h.replace(`${o.name}, `, '').replace(`${o.name} `, '').replace(/\?$/, '')] as [string, string]), ['faq', '자주 묻는 질문'], ['src', '자료 출처']]} />
      <section className="sum"><h2>{o.name} 핵심 요약</h2><p>{t.summary}</p><Facts items={t.facts} /></section>
      {t.sections.map((x, i) => (
        <section key={x.h} id={`s${i + 1}`}>
          <h2><i>{String(i + 1).padStart(2, '0')}</i>{x.h}</h2>
          {x.ps.map((p) => <p key={p}>{p}</p>)}
          {x.kind === 'staff' && units.length > 0 && (
            <div className="table"><table>
              <thead><tr><th scope="col">급여 종류</th><th scope="col">직종</th><th scope="col">인원</th></tr></thead>
              <tbody>{units.flatMap((u) => Object.entries(u.staff!).map(([k, n], idx) => <tr key={u.code + k}><td data-l="급여 종류">{idx === 0 ? u.name : '〃'}</td><td data-l="직종">{k}</td><td data-l="인원">{n}명</td></tr>))}</tbody>
            </table></div>
          )}
          {x.kind === 'eval' && o.evals.length > 0 && (
            <div className="table ev"><table>
              <thead><tr><th scope="col">평가</th><th scope="col">평가일</th><th scope="col">급여 종류</th><th scope="col">등급</th><th scope="col">총점</th><th scope="col">영역별 점수</th></tr></thead>
              <tbody>{o.evals.map((e) => <tr key={e.label + e.date}><td data-l="평가">{e.label}</td><td data-l="평가일">{e.date}</td><td data-l="급여 종류">{e.svc}</td><td data-l="등급">{e.grade}</td><td data-l="총점">{e.total}</td><td data-l="영역별 점수">{Object.entries(e.subs).map(([k, v]) => `${k.replace('(2025)', '')} ${v}`).join(' · ')}</td></tr>)}</tbody>
            </table></div>
          )}
          {x.kind === 'peers' && (
            <>
              <p>{o.sgg}에서 {c} 급여를 하는 기관 {t.peers.length}곳 가운데 {o.dong}과 가까운 순이 아니라, 같은 동을 먼저 적고 나머지는 동 이름순으로 {near.length}곳을 적었습니다.</p>
              <ul className="rows">{near.map((p) => <li key={p.code}><div className="r-name">{p.detail ? <Link prefetch={false} href={orgPath(p)}>{p.name}</Link> : p.name}</div><div className="r-addr">{p.addr}</div></li>)}</ul>
              <ul className="links">{o.cats.map((k) => <li key={k}><Link prefetch={false} href={sggPath(k, o.sido, o.sgg)}>{short(o.sgg)} {KINDS[k].kw} 기관 전체</Link></li>)}<li><Link prefetch={false} href={sidoPath(c, o.sido)}>{o.sido} {KINDS[c].kw} 시·군·구별</Link></li><li><Link prefetch={false} href="/homecare">등급별 재가서비스</Link></li><li><Link prefetch={false} href="/fit">방문요양·주야간보호·요양원 비교</Link></li><li><Link prefetch={false} href={KINDS[c].post}>{c} 설명 글</Link></li><li><Link prefetch={false} href="/page/page15/monthly-limit-copay">본인부담금과 월 한도액</Link></li><li><Link prefetch={false} href="/bbs/rwdboard/choose/choose-home-care-center">계약 전에 확인할 것</Link></li></ul>
            </>
          )}
        </section>
      ))}
      <h2 id="faq">{o.name} 자주 묻는 질문</h2>
      <Faq items={t.faq} />
      <Sources />
      </div>
    </main>
  );
}
