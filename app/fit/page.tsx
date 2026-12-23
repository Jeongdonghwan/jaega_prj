import type { Metadata } from 'next';
import ToolPage from '../../components/ToolPage';
import { TOOLS, FIT_Q, fitItems } from '../../lib/tools';
import { BRAND, shareMeta } from '../../lib/site';

const T = TOOLS.fit;
const title = `방문요양·주야간보호·요양원 비교 고르는 기준 | ${BRAND}`;
const description = '돌보는 사람, 거동, 낮·밤 돌봄 필요에 답하면 방문요양·주야간보호·요양원 가운데 먼저 알아볼 방식과 관련 글이 나옵니다.';
export const metadata: Metadata = { title, description, alternates: { canonical: T.path }, ...shareMeta('fit', title, { title, description, url: T.path }) };

export default function Page() {
  return (
    <ToolPage path={T.path} name="돌봄 방식 고르기" ask="나에게 맞는 노인복지는?" h1="방문요양·주야간보호·요양원 비교" sub="고르는 기준"
      lead="어르신 돌봄은 집에서 받는 서비스, 낮에 다니는 주야간보호, 들어가 지내는 요양원 세 갈래입니다. 돌보는 사람과 거동, 낮과 밤의 사정에 답하면 먼저 알아볼 쪽이 남습니다."
      listH="방문요양·주야간보호·요양원 비교, 먼저 알아볼 방식" noun="방식" questions={FIT_Q} items={fitItems()}
      side={{ title: '본인부담 비율 (2026년)', rows: [['방문요양', '15%'], ['주야간보호', '15%'], ['요양원', '20%']], note: '기초생활수급자는 면제, 감경 대상은 더 낮습니다.' }}
      faqH="방문요양·주야간보호·요양원 비교 자주 묻는 질문"
      faq={[
        { q: '집에서 돌보다가 요양원으로 바꿀 수 있나요?', a: '재가급여를 쓰다가 시설급여로 바꿀 수 있습니다. 3~5등급은 시설 이용이 불가피하다고 등급판정위원회에서 인정받아야 하므로 절차를 공단에 확인합니다.' },
        { q: '요양원과 요양병원은 무엇이 다른가요?', a: '요양원은 장기요양보험의 시설급여이고 요양병원은 건강보험이 적용되는 의료기관입니다. 치료가 주된 목적이면 의료진과 먼저 상의해야 합니다.' },
        { q: '주야간보호는 매일 가야 하나요?', a: '주야간보호는 월 한도액 안에서 이용 일수를 정합니다. 며칠을 다닐지는 등급과 다른 급여 이용량에 따라 센터와 상의해 정합니다.' },
        { q: '이 결과대로 신청하면 되나요?', a: '이 결과는 먼저 알아볼 방향일 뿐이고 이용 자격을 정하지 않습니다. 급여 종류는 등급과 등급판정위원회 결정에 따르므로 국민건강보험공단에서 확인합니다.' },
      ]}>
      <h2>방문요양·주야간보호·요양원 비교표</h2>
      <div className="table"><table>
        <thead><tr><th scope="col">방식</th><th scope="col">지내는 곳</th><th scope="col">급여 구분</th><th scope="col">본인부담</th><th scope="col">이용 등급</th></tr></thead>
        <tbody>
          <tr><td data-l="방식">방문요양</td><td data-l="지내는 곳">집(요양보호사가 방문)</td><td data-l="급여 구분">재가급여</td><td data-l="본인부담">급여비용의 15%</td><td data-l="이용 등급">1~5등급</td></tr>
          <tr><td data-l="방식">주야간보호</td><td data-l="지내는 곳">낮에 센터, 저녁에 집</td><td data-l="급여 구분">재가급여</td><td data-l="본인부담">급여비용의 15%, 비급여는 따로</td><td data-l="이용 등급">1~5등급, 인지지원등급</td></tr>
          <tr><td data-l="방식">요양원</td><td data-l="지내는 곳">시설에 입소</td><td data-l="급여 구분">시설급여</td><td data-l="본인부담">급여비용의 20%, 식재료비 등 비급여는 따로</td><td data-l="이용 등급">1·2등급 원칙, 3~5등급은 인정받은 경우</td></tr>
        </tbody>
      </table></div>
      <p>재가급여는 등급별 월 한도액 안에서 쓰고, 요양원은 하루 단위 급여비용에 입소 일수를 곱해 계산합니다. 기초생활수급자는 본인부담이 면제되고 감경 대상은 부담률이 낮아집니다. 표의 비율은 2026년 기준입니다.</p>
      <h2>방문요양·주야간보호·요양원 비교 — 섞어 쓰는 경우</h2>
      <p>방문요양과 주야간보호는 둘 다 재가급여여서 월 한도액 안에서 요일을 나눠 함께 쓸 수 있습니다. 주 3일은 센터에 가고 나머지 날은 요양보호사가 오는 식입니다. 요양원은 시설급여라 재가급여와 같은 기간에 함께 쓰지 않습니다. 가족이 잠시 쉬어야 할 때는 단기보호가 그 사이를 메웁니다.</p>
      <h2>비급여 금액은 기관마다 다릅니다</h2>
      <p>식재료비, 간식비, 이미용비 같은 비급여 항목은 급여비용에 들어가지 않아 본인부담 비율과 별개로 따로 냅니다. 금액은 기관이 정하므로 계약 전에 항목별로 받아 봐야 합니다. 재가급여는 월 한도액을 넘긴 이용분도 전액 본인이 냅니다. 등급별 금액은 <a href="/homecare">등급별 재가서비스</a>와 <a href="/page/page15/nursing-home-cost">요양원비용</a> 글에 적어 두었습니다.</p>
    </ToolPage>
  );
}
