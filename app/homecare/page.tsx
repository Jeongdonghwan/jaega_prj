import type { Metadata } from 'next';
import ToolPage from '../../components/ToolPage';
import { Flow, LimitTable } from '../../components/Common';
import { TOOLS, HOMECARE_Q, homecareItems, limitRows } from '../../lib/tools';
import { BRAND, shareMeta } from '../../lib/site';

const T = TOOLS.homecare;
const title = `등급별 재가서비스 월 한도액과 본인부담금 | ${BRAND}`;
const description = '장기요양등급과 필요한 도움을 고르면 방문요양·방문목욕·방문간호·주야간보호 급여비용과 2026년 월 한도액, 본인부담금이 나옵니다.';
export const metadata: Metadata = { title, description, alternates: { canonical: T.path }, ...shareMeta('homecare', title, { title, description, url: T.path }) };

export default function Page() {
  return (
    <ToolPage path={T.path} name="등급별 재가서비스" ask="내가 받을 수 있는 재가서비스는?" h1="등급별 재가서비스" sub="월 한도액과 본인부담금"
      lead="장기요양등급을 고르면 한 달에 쓸 수 있는 금액이, 필요한 도움을 고르면 그에 맞는 급여와 1회 비용이 나옵니다. 금액은 모두 2026년 고시 기준입니다."
      listH="내 등급과 필요한 도움에 맞는 등급별 재가서비스" noun="항목" questions={HOMECARE_Q} items={homecareItems()}
      side={{ title: '본인부담 비율 (2026년)', rows: [['일반', '15%'], ['감경 대상', '9% 또는 6%'], ['기초생활수급자', '면제']], note: '월 한도액 표는 아래에 있습니다. 복지용구는 이 한도와 따로 계산합니다.' }}
      faqH="등급별 재가서비스 자주 묻는 질문"
      faq={[
        { q: '월 한도액을 넘겨서 쓰면 어떻게 되나요?', a: '월 한도액을 넘긴 금액은 전액 본인이 부담합니다. 한도 안에서는 급여비용의 15%만 내므로 이용 횟수를 한도에 맞춰 정하는 것이 보통입니다.' },
        { q: '방문요양과 주야간보호를 같이 쓸 수 있나요?', a: '방문요양과 주야간보호는 월 한도액 안에서 함께 쓸 수 있습니다. 두 급여의 비용을 합친 금액이 한도액을 넘지 않게 계획을 세웁니다.' },
        { q: '인지지원등급은 방문요양을 못 쓰나요?', a: '인지지원등급은 일반 방문요양을 이용할 수 없고, 가족휴가제 범위의 종일 방문요양만 가능합니다. 일반 방문요양은 1~5등급 수급자가 이용합니다.' },
        { q: '복지용구도 월 한도액에 들어가나요?', a: '복지용구는 월 한도액과 별도로 계산합니다. 1인당 연 한도 안에서 따로 사거나 빌립니다.' },
      ]}>
      <h2>등급별 재가서비스 월 한도액 (2026년)</h2>
      <div className="table"><LimitTable rows={limitRows()} last="한도액을 다 쓸 때 본인부담(15%)" /></div>
      <p>본인부담 칸은 한도액에 15%를 곱한 계산값입니다. 기초생활수급자는 본인부담이 면제되고 감경 대상은 9% 또는 6%를 냅니다. 한도액에는 복지용구가 들어가지 않습니다.</p>
      <h2>등급별 재가서비스를 쓰기까지의 순서</h2>
      <Flow steps={[['인정서 받기', '장기요양인정서와 이용계획서'], ['급여 종류 정하기', '방문요양·주야간보호 등'], ['기관과 계약', '평가 결과·계약서 확인'], ['이용 시작', '급여 제공 계획에 따라']]} />
      <p>등급을 받으면 공단이 장기요양인정서와 이용계획서를 함께 보냅니다. 그 뒤 급여 종류를 정해 기관과 계약하고, 기관이 세운 급여 제공 계획에 따라 이용을 시작합니다. 계약 전에 평가 결과와 요양보호사 배정·교체 방식, 계약서를 확인해 두면 뒤에 바꿀 일이 줄어듭니다.</p>
    </ToolPage>
  );
}
