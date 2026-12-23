// 기관 찾기 첫 화면 — 종류부터 고른다
import type { Metadata } from 'next';
import Link from 'next/link';
import { KINDS, KIND_NAMES, FIND, kindPath, sggPath, count, openLists, BASE } from '../../lib/find';
import { breadcrumbJsonLd } from '../../lib/jsonld';
import { Crumbs, JsonLd } from '../../components/Common';
import { Sources } from '../../components/Find';
import { BRAND, shareMeta } from '../../lib/site';

const title = `서울·경기 요양원·주야간보호·방문요양 기관 찾기 | ${BRAND}`;
const description = '서울·경기 요양원·주야간보호·방문요양·방문목욕·방문간호 기관을 종류와 시·군·구로 찾습니다. 주소·정원·인력·평가등급, 공단 자료 기준.';
export const metadata: Metadata = { title, description, alternates: { canonical: FIND }, ...shareMeta('home', title, { title, description, url: FIND }) };

export default function Page() {
  const crumbs = [{ name: '홈', path: '/' }, { name: '기관 찾기', path: FIND }];
  const open = openLists();
  const total = (c: string) => count(c, '서울') + count(c, '경기');
  return (
    <main className="wrap hub find">
      <JsonLd data={breadcrumbJsonLd(crumbs)} />
      <Crumbs items={crumbs.slice(0, 1)} />
      <h1><span>서울·경기 장기요양기관 찾기</span> <span className="h1-sub">요양원·주야간보호·방문요양·방문목욕·방문간호</span></h1>
      <p className="lead">필요한 도움의 종류를 먼저 고르면 시·도와 시·군·구 순서로 좁혀집니다. 국민건강보험공단이 공개한 자료({BASE['지정']} 기준)에 있는 주소, 정원, 직종별 인력, 평가등급을 그대로 옮겼습니다.</p>
      <h2 className="list-h">무엇을 찾으세요?</h2>
      <ol className="ask counts">
        <li className="head" aria-hidden="true"><span>급여 종류</span><b>서울</b><b>경기</b><b>합계</b></li>
        {KIND_NAMES.map((c) => (
          <li key={c}>
            <Link prefetch={false} href={kindPath(c)}><strong>{KINDS[c].q}</strong><span>{c} · {KINDS[c].one}</span></Link>
            <b data-l="서울">{count(c, '서울').toLocaleString('ko-KR')}곳</b><b data-l="경기">{count(c, '경기').toLocaleString('ko-KR')}곳</b><b data-l="합계">{total(c).toLocaleString('ko-KR')}곳</b>
          </li>
        ))}
      </ol>
      <h2 className="list-h">지금 볼 수 있는 지역</h2>
      <ul className="links">{open.map((x) => <li key={x.cat + x.sgg}><Link prefetch={false} href={sggPath(x.cat, x.sido, x.sgg)}>{x.sgg} {KINDS[x.cat].kw}</Link></li>)}</ul>
      <Sources />
    </main>
  );
}
