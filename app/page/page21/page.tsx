import type { Metadata } from 'next';
import { Crumbs, JsonLd } from '../../../components/Common';
import { breadcrumbJsonLd } from '../../../lib/jsonld';
import { BRAND, OPERATOR, UPDATED, shareMeta } from '../../../lib/site';
import { Side } from '../../../components/Find';
import { getPosts } from '../../../lib/posts';

const title = `사이트 소개와 글 작성 원칙 | ${BRAND}`;
const description = `${BRAND}는 장기요양등급과 재가요양 제도를 공단·보건복지부 자료 기준으로 정리하는 정보 사이트입니다. 글 작성 원칙과 출처 표기 방식.`;
export const metadata: Metadata = { title, description, alternates: { canonical: '/page/page21' }, ...shareMeta('about', title, { title, description, url: '/page/page21' }) };

export default function About() {
  const crumbs = [{ name: '홈', path: '/' }, { name: '사이트 소개', path: '/page/page21' }];
  return (
    <main className="wrap article">
      <JsonLd data={breadcrumbJsonLd(crumbs)} />
      <Crumbs items={crumbs.slice(0, 1)} />
      <h1>사이트 소개</h1>
      <div className="body">
        <Side title="이 사이트의 기준" rows={[['수치 기준', '2026년'], ['자료 출처', '국민건강보험공단, 보건복지부'], ['정보 글', `${getPosts().length}편`], ['최근 개정', UPDATED]]} />
        <p>{BRAND}는 부모님의 돌봄을 알아보는 보호자와 어르신 본인, 요양보호사로 일하려는 분을 위해 노인장기요양보험과 재가요양(방문요양·방문목욕·방문간호·주야간보호 등) 제도를 정리하는 정보 사이트입니다.</p>
        <h2>글을 쓰는 원칙</h2>
        <ul>
          <li>한 글은 한 가지 질문에 끝까지 답합니다. 글 위에 핵심 요약을 두어 그것만 읽어도 답을 얻을 수 있게 합니다.</li>
          <li>수가·월 한도액·본인부담률처럼 해마다 바뀌는 수치에는 기준 연도를 적고, 국민건강보험공단·보건복지부 고시 등 출처를 글 끝에 밝힙니다. 수치는 한 곳에서 관리해 제도가 바뀌면 모든 글을 함께 고칩니다.</li>
          <li>글마다 처음 쓴 날과 마지막으로 고친 날을 표시합니다.</li>
          <li>의학적 판단은 하지 않습니다. 질환과 치료에 관한 내용은 제도 안내 범위에 머물고, 개별 상황은 공단이나 의료진 상담을 권합니다.</li>
          <li>특정 기관을 추천하거나 순위를 매기지 않으며, 방문자를 다른 기관에 소개하고 대가를 받는 일을 하지 않습니다.</li>
        </ul>
        <h2>운영</h2>
        <p>{OPERATOR.name ? `운영: ${OPERATOR.name}` : `${BRAND} 운영팀`}{OPERATOR.email ? ` · 문의 ${OPERATOR.email}` : ''}</p>
        <p>잘못된 내용이나 바뀐 제도를 발견하시면 문의 페이지로 알려 주세요. 확인 후 글을 고치고 수정일을 갱신합니다.</p>
      </div>
    </main>
  );
}
