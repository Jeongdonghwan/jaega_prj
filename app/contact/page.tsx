import type { Metadata } from 'next';
import { Crumbs, JsonLd } from '../../components/Common';
import { breadcrumbJsonLd } from '../../lib/jsonld';
import { BRAND, OPERATOR, shareMeta } from '../../lib/site';

const title = `문의와 오류 제보 | ${BRAND}`;
const description = `${BRAND}에 글의 오류, 바뀐 제도, 다뤄 주었으면 하는 주제를 알려 주세요. 개별 급여 판정은 국민건강보험공단에서 확인합니다.`;
export const metadata: Metadata = { title, description, alternates: { canonical: '/contact' }, ...shareMeta('contact', title, { title, description, url: '/contact' }) };

export default function Contact() {
  const crumbs = [{ name: '홈', path: '/' }, { name: '문의', path: '/contact' }];
  return (
    <main className="wrap article">
      <JsonLd data={breadcrumbJsonLd(crumbs)} />
      <Crumbs items={crumbs.slice(0, 1)} />
      <h1>문의</h1>
      <div className="body">
        <p>글의 오류, 바뀐 제도, 다뤄 주었으면 하는 주제가 있으면 아래로 알려 주세요. 확인한 뒤 글을 고치고 수정일을 갱신합니다.</p>
        {OPERATOR.email ? <p className="contact-mail">이메일 <a href={`mailto:${OPERATOR.email}`}>{OPERATOR.email}</a></p> : <p className="contact-mail">문의 이메일을 준비하고 있습니다.</p>}
        <h2>개별 상담이 필요할 때</h2>
        <ul>
          <li>장기요양등급 신청·판정·급여: 국민건강보험공단 고객센터 1577-1000, 노인장기요양보험 누리집(longtermcare.or.kr)</li>
          <li>치매 상담: 중앙치매센터 치매상담콜센터 1899-9988, 가까운 보건소 치매안심센터</li>
          <li>복지 서비스 전반: 보건복지상담센터 129</li>
        </ul>
        <p>이 사이트는 개별 사례를 판정하거나 특정 기관을 소개하지 않습니다.</p>
      </div>
    </main>
  );
}
