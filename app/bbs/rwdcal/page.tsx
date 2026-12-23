// "처음이라면" — 프런트매터 guide 번호가 있는 글을 순서대로 묶은 허브(기획서 4절)
import type { Metadata } from 'next';
import Link from 'next/link';
import { getPosts, postPath } from '../../../lib/posts';
import { breadcrumbJsonLd, itemListJsonLd } from '../../../lib/jsonld';
import { Crumbs, JsonLd } from '../../../components/Common';
import { BRAND, shareMeta } from '../../../lib/site';

const title = `장기요양 처음 알아볼 때 읽는 순서 | ${BRAND}`;
const description = '장기요양등급 신청부터 방문요양 이용, 비용, 가족요양까지 처음 알아보는 보호자가 읽을 순서대로 묶었습니다.';
export const metadata: Metadata = { title, description, alternates: { canonical: '/bbs/rwdcal' }, ...shareMeta('guide', title, { title, description, url: '/bbs/rwdcal' }) };

export default function Guide() {
  const ps = getPosts().filter((p) => p.guide).sort((a, b) => a.guide! - b.guide!);
  const crumbs = [{ name: '홈', path: '/' }, { name: '처음이라면', path: '/bbs/rwdcal' }];
  return (
    <main className="wrap hub">
      <JsonLd data={[breadcrumbJsonLd(crumbs), ...(ps.length ? [itemListJsonLd(ps)] : [])]} />
      <Crumbs items={crumbs.slice(0, 1)} />
      <h1>처음 알아볼 때 읽는 순서</h1>
      <p className="lead">부모님 돌봄을 처음 알아보는 보호자를 위해, 등급 신청에서 서비스 이용까지 실제로 거치는 순서대로 글을 묶었습니다.</p>
      <h2 className="list-h">등급 신청부터 이용까지 {ps.length}단계</h2>
      <ol className="steps">
        {ps.map((p, i) => (
          <li key={p.slug}>
            <span className="step-n">{i + 1}</span>
            <div><Link prefetch={false} href={postPath(p)}>{p.title}</Link><p>{p.description}</p></div>
          </li>
        ))}
      </ol>
    </main>
  );
}
