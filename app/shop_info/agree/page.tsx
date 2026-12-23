import type { Metadata } from 'next';
import { Crumbs, JsonLd } from '../../../components/Common';
import { breadcrumbJsonLd } from '../../../lib/jsonld';
import { BRAND, OPERATOR, UPDATED, shareMeta } from '../../../lib/site';

const title = `개인정보처리방침 | ${BRAND}`;
const description = `${BRAND}의 개인정보처리방침. 수집하는 정보, 이용 목적, 보관 기간, 쿠키와 광고에 관한 안내.`;
export const metadata: Metadata = { title, description, alternates: { canonical: '/shop_info/agree.htm' }, ...shareMeta('privacy', title, { title, description, url: '/shop_info/agree.htm' }) };

export default function Privacy() {
  const crumbs = [{ name: '홈', path: '/' }, { name: '개인정보처리방침', path: '/shop_info/agree.htm' }];
  return (
    <main className="wrap article">
      <JsonLd data={breadcrumbJsonLd(crumbs)} />
      <Crumbs items={crumbs.slice(0, 1)} />
      <h1>개인정보처리방침</h1>
      <div className="body">
        <p>{BRAND}(이하 "사이트")는 이용자의 개인정보를 중요하게 여기며, 개인정보 보호법 등 관련 법령을 지킵니다. 시행일 {UPDATED.replace(/-/g, '.')}.</p>
        <h2>1. 수집하는 정보</h2>
        <p>사이트는 회원가입을 받지 않으며 글을 읽는 데 개인정보를 요구하지 않습니다. 이메일로 문의하시는 경우 보내신 이메일 주소와 문의 내용만 받습니다.</p>
        <h2>2. 이용 목적과 보관 기간</h2>
        <p>문의에 답하고 글의 오류를 고치는 데만 쓰며, 답변을 마친 날부터 1년 동안 보관한 뒤 지웁니다. 법령에 따라 보관해야 하는 경우에는 그 기간을 따릅니다.</p>
        <h2>3. 제3자 제공</h2>
        <p>이용자의 개인정보를 다른 기관이나 업체에 제공하지 않습니다. 법령에 근거한 요청이 있는 경우는 예외입니다.</p>
        <h2>4. 쿠키와 광고</h2>
        <p>사이트는 방문 통계와 광고 게재를 위해 쿠키를 쓸 수 있습니다. Google 등 제3자 광고 사업자는 쿠키를 이용해 이용자가 이 사이트와 다른 사이트를 방문한 기록을 바탕으로 광고를 보여줄 수 있습니다. 이용자는 Google 광고 설정(adssettings.google.com)에서 맞춤 광고를 끌 수 있고, 브라우저 설정에서 쿠키 저장을 거부할 수 있습니다.</p>
        <p>글 안의 상품 링크 일부는 제휴 링크일 수 있으며, 해당 글에는 그 사실을 따로 표시합니다.</p>
        <h2>5. 이용자의 권리</h2>
        <p>이용자는 보낸 개인정보의 열람·정정·삭제를 요청할 수 있습니다. 요청은 문의 페이지의 연락처로 보내 주세요.</p>
        <h2>6. 개인정보 보호 책임자</h2>
        <p>{OPERATOR.name || `${BRAND} 운영팀`}{OPERATOR.email ? ` · ${OPERATOR.email}` : ''}</p>
      </div>
    </main>
  );
}
