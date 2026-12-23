// 기능 세 쪽의 질문과 항목. 수치는 data/facts.json 값만({{키}}), 제도 설명은 사이트 글(content/info)에 출처가 달린 내용만.
// 결과는 "알아볼 만한 제도"다 — 자격은 공단·행정복지센터가 정한다. 셋의 역할: /welfare = 제도, /homecare = 등급별 재가급여와 금액, /fit = 돌봄 방식.
import { fill, FACTS } from './facts';
import type { Q, Item } from '../components/Picker';
import { FIND_ON } from './site';

const num = (k: string) => Number(FACTS.get(k)!.value);
const won = (n: number) => `${Math.round(n).toLocaleString('ko-KR')}원`;
const find = (kind: string, label: string): [string, string][] => (FIND_ON ? [[`/find/${encodeURIComponent(kind)}`, label]] : []);

export const TOOLS = {
  welfare: { path: '/welfare', q: '내가 받을 수 있는 복지는?', small: '노인복지 제도 찾기' },
  homecare: { path: '/homecare', q: '내가 받을 수 있는 재가서비스는?', small: '등급별 재가서비스' },
  fit: { path: '/fit', q: '나에게 맞는 노인복지는?', small: '돌봄 방식 고르기' },
};

// ── 1. 내가 받을 수 있는 복지는?
export const WELFARE_Q: Q[] = [
  { id: 'age', label: '나이는 어떻게 되시나요?', options: [['u65', '65세 미만'], ['o65', '65세 이상']] },
  { id: 'home', label: '누구와 사시나요?', options: [['alone', '혼자 산다'], ['couple', '부부만 산다'], ['grand', '손주를 돌보며 산다'], ['family', '자녀와 함께 산다']] },
  { id: 'means', label: '형편은 어디에 가까운가요?', options: [['basic', '기초생활수급자'], ['near', '차상위계층'], ['pension', '기초연금을 받는다'], ['none', '해당 없음·모름']] },
  { id: 'health', label: '지금 가장 걱정되는 것은요?', options: [['help', '씻기·식사·이동에 도움이 필요하다'], ['dementia', '치매가 의심되거나 진단받았다'], ['discharge', '병원에서 막 퇴원했다'], ['ok', '아직은 혼자 지낼 만하다']] },
];
export const welfareItems = (): Item[] => [
  { id: 'ltc', tag: '국민건강보험공단', title: '노인장기요양보험 등급 신청',
    body: [fill('65세 이상이거나, 65세 미만이라도 치매·뇌혈관성질환·파킨슨병 같은 노인성 질병이 있으면 신청할 수 있습니다. 신청하면 공단 직원의 방문조사와 등급판정위원회를 거쳐 신청서를 낸 날부터 30일 안에 결과가 나옵니다.')],
    rows: [['대상', '65세 이상, 또는 65세 미만 노인성 질병'], ['신청하는 곳', '공단 지사 방문·우편·팩스·인터넷'], ['받게 되는 것', '등급에 따라 방문요양·주야간보호·시설 입소·복지용구']],
    links: [['/bbs/rwdboard/grade/grade-application', '등급 신청 순서'], ['/bbs/rwdboard/grade/grade-criteria', '등급 점수 기준'], ['/homecare', '등급별 재가서비스 보기']],
    src: '국민건강보험공단 노인장기요양보험(2026년 기준)', match: { health: ['help', 'dementia', 'discharge'] } },
  { id: 'care', tag: '보건복지부 · 행정복지센터', title: '노인맞춤돌봄서비스',
    body: ['장기요양등급이 없거나 등급이 나오지 않은 어르신이 먼저 알아볼 만한 제도입니다. 안부 확인과 생활 교육, 식사 준비·청소·외출 동행 같은 일상생활 지원을 받습니다. 선정도구로 필요도를 평가해 우선순위를 정하므로 조건에 맞아도 대기가 생길 수 있고, 장기요양 등급자는 유사중복사업으로 제외하는 지역이 있습니다.'],
    rows: [['대상', '65세 이상 기초생활수급자·차상위계층·기초연금수급자 가운데 독거·조손가구 등'], ['신청하는 곳', '주소지 읍·면·동 행정복지센터']],
    links: [['/bbs/rwdboard/care-tips/elderly-care-service', '노인맞춤돌봄서비스 대상과 신청']],
    src: '보건복지부 정책 안내(2026년 기준)', match: { age: ['o65'], means: ['basic', 'near', 'pension'], health: ['help', 'ok', 'discharge'] } },
  { id: 'discharge', tag: '보건복지부 · 행정복지센터', title: '퇴원환자 단기집중서비스',
    body: ['병원에서 퇴원한 직후 집에서 지낼 준비가 안 됐을 때 알아볼 제도입니다. 통합돌봄으로 의뢰된 퇴원환자가 영양·가사·동행 지원을 1개월(44시간) 받고 1개월 연장할 수 있습니다. 퇴원 뒤 14일 안에 신청해야 합니다.'],
    rows: [['대상', '기초연금수급 이하 65세 이상 독거노인·조손가구·고령부부 가운데 의뢰된 퇴원환자'], ['신청하는 곳', '주소지 읍·면·동 행정복지센터']],
    links: [['/bbs/rwdboard/care-tips/elderly-care-service', '퇴원 직후 지원 자세히']],
    src: '보건복지부 보도자료(2026-07-22)', match: { age: ['o65'], health: ['discharge'], means: ['basic', 'near', 'pension'], home: ['alone', 'couple', 'grand'] } },
  { id: 'dementia', tag: '시·군·구 보건소', title: '치매안심센터',
    body: ['치매가 의심될 때 가장 먼저 갈 곳입니다. 시·군·구 보건소에 있고 선별검사, 진단검사 연계, 쉼터, 가족 지원을 받을 수 있습니다. 진단은 의료진이 하므로 센터에서는 검사와 연결을 돕습니다.'],
    rows: [['대상', '치매가 의심되거나 진단받은 어르신과 가족'], ['신청하는 곳', '주소지 시·군·구 보건소의 치매안심센터(전화 상담부터)']],
    links: [['/bbs/rwdboard/care-tips/dementia-center', '치매안심센터 이용 순서'], ['/bbs/rwdboard/care-tips/dementia-early-signs', '치매 초기 증상'], ['/bbs/rwdboard/grade/cognitive-support-grade', '인지지원등급']],
    src: '정책브리핑(보건복지부)', match: { health: ['dementia'] } },
  { id: 'urgent', tag: '보건복지부 · 지역별 시행', title: '긴급돌봄 지원사업',
    body: ['보호자가 갑자기 돌볼 수 없게 됐거나 일시적으로 돌봄이 비었을 때 알아볼 제도입니다. 2026년 기준 최대 72시간(하루 8시간 이내)을 지원하고, 수급자와 차상위는 본인부담이 면제됩니다. 지역별로 시행하므로 사는 곳에서 하는지부터 확인해야 합니다.'],
    rows: [['대상', '13세 이상으로 일시적 돌봄이 필요한 사람'], ['신청하는 곳', '거주지 시·군·구 또는 행정복지센터에 시행 여부 문의']],
    links: [['/bbs/rwdboard/care-tips/elderly-care-service', '긴급돌봄 지원 내용']],
    src: '보건복지부 정책 안내(2026년 기준)', match: { health: ['help', 'discharge', 'dementia'] } },
  { id: 'copay', tag: '국민건강보험공단', title: '장기요양 본인부담 면제·감경',
    body: [fill('장기요양 급여를 쓸 때 수급자는 재가급여 {{copay_home}}, 시설급여 {{copay_facility}}를 냅니다. 국민기초생활보장법상 수급자는 본인부담이 면제되고, 감경 대상으로 인정되면 재가급여 부담이 9% 또는 6%로 낮아집니다. 감경 대상인지는 건강보험료 순위 등으로 공단이 정합니다.')],
    rows: [['대상', '기초생활수급자(면제), 의료급여 수급권자·보험료 순위 기준 해당자(감경)'], ['신청하는 곳', '국민건강보험공단 지사(1577-1000)']],
    links: [['/page/page15/monthly-limit-copay', '본인부담금과 감경']],
    src: '노인장기요양보험법·국민건강보험공단(2026년 기준)', match: { means: ['basic', 'near', 'pension'], health: ['help', 'dementia', 'discharge'] } },
  { id: 'equip', tag: '국민건강보험공단', title: '복지용구 구입·대여',
    body: [fill('장기요양등급을 받으면 1인당 연 {{welfare_equip_limit}} 한도 안에서 복지용구를 사거나 빌릴 수 있습니다. 침대와 휠체어는 대여 품목이고 지팡이·안전손잡이·목욕의자는 구입 품목입니다. 수급자 부담은 {{copay_home}}입니다.')],
    rows: [['대상', '장기요양등급(인지지원등급 포함)을 받은 수급자'], ['신청하는 곳', '복지용구 사업소(장기요양인정서 확인 뒤)']],
    links: [['/bbs/rwdboard/equipment/welfare-equipment', '복지용구 한도와 품목'], ...find('복지용구', '복지용구 사업소 찾기')],
    src: '보건복지부 고시(한도 2026년 기준, 품목 2025년 기준)', match: { health: ['help', 'dementia'] } },
  { id: 'leave', tag: '국민건강보험공단', title: '장기요양 가족휴가제',
    body: ['집에서 돌보는 가족이 쉴 수 있게 만든 제도입니다. 1·2등급이거나 치매가 있는 수급자는 2026년 기준 한 해 12일 안에서 월 한도액과 별도로 단기보호를 쓰거나 종일 방문요양을 쓸 수 있습니다.'],
    rows: [['대상', '1·2등급 또는 치매가 있는 장기요양 수급자의 가족'], ['신청하는 곳', '이용 중인 장기요양기관 또는 공단 지사']],
    links: [['/bbs/rwdboard/grade/grade-benefits', '등급별 혜택']],
    src: '보건복지부 고시(2026년 기준)', match: { home: ['couple', 'family', 'grand'], health: ['help', 'dementia'] } },
  { id: 'cash', tag: '국민건강보험공단', title: '가족요양비(특별현금급여)',
    body: [fill('섬·벽지처럼 장기요양기관을 이용하기 어려운 곳에 사는 수급자에게 월 {{family_care_allowance}}을 현금으로 주는 제도입니다. 가족이 요양보호사 자격을 따서 돌보는 가족요양과는 다른 제도입니다.')],
    rows: [['대상', '섬·벽지 거주 등으로 기관 이용이 어려운 장기요양 수급자'], ['신청하는 곳', '국민건강보험공단 지사']],
    links: [['/page/page25/family-care-allowance', '가족요양비'], ['/page/page25/family-care-conditions', '가족요양 조건']],
    src: '보건복지부 고시(2026년 기준)', match: { home: ['couple', 'family', 'grand'], health: ['help', 'dementia'] } },
];

// ── 2. 내가 받을 수 있는 재가서비스는?
const GRADES: [string, string, string | null][] = [['g1', '1등급', 'home_limit_2026_g1'], ['g2', '2등급', 'home_limit_2026_g2'], ['g3', '3등급', 'home_limit_2026_g3'], ['g4', '4등급', 'home_limit_2026_g4'], ['g5', '5등급', 'home_limit_2026_g5'], ['cog', '인지지원등급', 'home_limit_2026_gcog'], ['none', '등급 없음·모름', null]];
export const HOMECARE_Q: Q[] = [
  { id: 'grade', label: '장기요양등급은 무엇인가요?', options: GRADES.map(([v, t]) => [v, t] as [string, string]) },
  { id: 'need', label: '어떤 도움이 필요하세요?', options: [['care', '식사·옷 갈아입기·집안일'], ['bath', '목욕'], ['nurse', '간호·투약·상처 관리'], ['day', '낮 동안 보호'], ['short', '며칠 맡기기'], ['tool', '침대·휠체어 같은 용구']] },
];
const G15 = ['g1', 'g2', 'g3', 'g4', 'g5'];
export const limitRows = () => GRADES.filter((g) => g[2]).map(([, t, k]) => [t, won(num(k!)), won(num(k!) * num('copay_home') / 100)] as [string, string, string]);
export const homecareItems = (): Item[] => [
  ...GRADES.filter((g) => g[2]).map(([v, t, k]): Item => ({ id: `limit-${v}`, tag: `${t} 월 한도액`, title: `${t}은 한 달에 ${won(num(k!))}까지`,
    body: [`${t} 수급자가 2026년에 재가급여로 쓸 수 있는 금액은 한 달 ${won(num(k!))}입니다(복지용구 제외). 한도액을 다 쓰면 본인부담 ${num('copay_home')}%는 ${won(num(k!) * num('copay_home') / 100)}이고, 한도를 넘긴 금액은 전부 본인이 냅니다.${v === 'cog' ? ' 인지지원등급은 주야간보호, 가족휴가제 단기보호, 종일 방문요양, 복지용구만 이용할 수 있습니다.' : ''}`],
    links: [['/page/page15/monthly-limit-copay', '본인부담금 계산']], src: '국민건강보험공단 노인장기요양보험(2026년 기준, 본인부담액은 한도액×15% 계산값)', match: { grade: [v] } })),
  { id: 'nograde', tag: '등급이 없을 때', title: '등급 신청이 먼저입니다',
    body: ['재가급여는 장기요양등급을 받은 뒤에 쓸 수 있습니다. 65세 이상이거나 65세 미만 노인성 질병이 있으면 공단 지사에 신청하고, 결과는 신청일부터 30일 안에 나옵니다. 등급이 나오지 않았다면 노인맞춤돌봄서비스를 알아볼 만합니다.'],
    links: [['/bbs/rwdboard/grade/grade-application', '등급 신청 순서'], ['/welfare', '등급 없이 알아볼 제도']], src: '국민건강보험공단 노인장기요양보험(2026년 기준)', match: { grade: ['none'] } },
  { id: 'visit', tag: '방문요양', title: '요양보호사가 집으로 옵니다',
    body: [fill('방문요양은 요양보호사가 집에 와서 식사·옷 갈아입기 같은 신체활동과 가사활동을 돕는 급여입니다. 1회 급여비용은 60분 이상 {{visit_care_60}}, 120분 이상 {{visit_care_120}}, 180분 이상 {{visit_care_180}}입니다.')],
    rows: [['1회 본인부담(15%)', `60분 ${won(num('visit_care_60') * 0.15)} · 120분 ${won(num('visit_care_120') * 0.15)} · 180분 ${won(num('visit_care_180') * 0.15)}`]],
    links: [['/page/page26/home-care-visit', '방문요양이 해 주는 일'], ['/page/page15/home-care-cost', '방문요양 비용 계산'], ...find('방문요양', '방문요양 기관 찾기')], src: '국민건강보험공단 노인장기요양보험(2026년 기준)', match: { grade: G15, need: ['care'] } },
  { id: 'bath', tag: '방문목욕', title: '집에서 목욕을 돕습니다',
    body: [fill('방문목욕은 목욕 장비를 갖춘 요양보호사가 찾아와 씻겨 드리는 급여입니다. 1회 급여비용은 목욕 차량 안에서 하면 {{bath_vehicle_in}}, 차량 없이 집에서 하면 {{bath_no_vehicle}}입니다.')],
    rows: [['1회 본인부담(15%)', `차량 안 ${won(num('bath_vehicle_in') * 0.15)} · 차량 없이 ${won(num('bath_no_vehicle') * 0.15)}`]],
    links: [['/page/page26/bath-visit', '방문목욕 방식'], ...find('방문목욕', '방문목욕 기관 찾기')], src: '국민건강보험공단 노인장기요양보험(2026년 기준)', match: { grade: G15, need: ['bath'] } },
  { id: 'nurse', tag: '방문간호', title: '간호사가 집으로 옵니다',
    body: [fill('방문간호는 간호사 등이 의사의 방문간호지시서에 따라 집에서 간호와 진료 보조를 하는 급여입니다. 1회 급여비용은 30분 이상 60분 미만 {{nursing_30_60}}, 60분 이상 {{nursing_60}}입니다.')],
    rows: [['1회 본인부담(15%)', `30~60분 ${won(num('nursing_30_60') * 0.15)} · 60분 이상 ${won(num('nursing_60') * 0.15)}`]],
    links: [['/page/page26/home-nursing', '방문간호와 지시서'], ...find('방문간호', '방문간호 기관 찾기')], src: '국민건강보험공단 노인장기요양보험(2026년 기준)', match: { grade: G15, need: ['nurse'] } },
  { id: 'day', tag: '주야간보호', title: '낮 동안 센터에서 지냅니다',
    body: [fill('주야간보호는 낮 동안 센터에서 식사와 건강 확인, 프로그램을 받고 같은 날 집으로 돌아오는 급여입니다. 하루 8시간 이상 10시간 미만 이용하면 1일 급여비용은 3등급 {{daycare_8_10_g3}}, 4등급 {{daycare_8_10_g4}}, 인지지원등급 {{daycare_8_10_gcog}}입니다.')],
    rows: [['1일 본인부담(15%)', `3등급 ${won(num('daycare_8_10_g3') * 0.15)} · 4등급 ${won(num('daycare_8_10_g4') * 0.15)}`]],
    links: [['/page/page26/day-care-center', '주야간보호센터 하루 일과'], ...find('주야간보호', '주야간보호 기관 찾기')], src: '국민건강보험공단 노인장기요양보험(2026년 기준)', match: { grade: [...G15, 'cog'], need: ['day'] } },
  { id: 'short', tag: '단기보호', title: '며칠 동안 시설에 맡깁니다',
    body: [fill('단기보호는 일정 기간 시설에서 보호받는 급여입니다. 1일 급여비용은 1등급 {{shortstay_g1}}, 3등급 {{shortstay_g3}}, 5등급 {{shortstay_g5}}입니다. 1·2등급이거나 치매가 있는 수급자는 가족휴가제로 한 해 12일까지 월 한도액과 별도로 쓸 수 있습니다.')],
    links: [['/bbs/rwdboard/grade/grade-benefits', '등급별 혜택'], ...find('단기보호', '단기보호 기관 찾기')], src: '국민건강보험공단·보건복지부 고시(2026년 기준)', match: { grade: [...G15, 'cog'], need: ['short'] } },
  { id: 'tool', tag: '복지용구', title: '월 한도액과 따로 계산합니다',
    body: [fill('복지용구는 재가급여 월 한도액과 별도로 1인당 연 {{welfare_equip_limit}}까지 쓸 수 있습니다. 수동휠체어·전동침대·수동침대는 대여, 이동변기·목욕의자·성인용보행기·안전손잡이는 구입 품목입니다.')],
    links: [['/bbs/rwdboard/equipment/welfare-equipment', '복지용구 품목'], ['/bbs/rwdboard/equipment/equipment-bed', '침대 고르기'], ...find('복지용구', '복지용구 사업소 찾기')], src: '보건복지부 고시(한도 2026년 기준, 품목 2025년 기준)', match: { grade: [...G15, 'cog'], need: ['tool'] } },
];

// ── 3. 나에게 맞는 노인복지는?
export const FIT_Q: Q[] = [
  { id: 'who', label: '주로 누가 돌보나요?', options: [['live', '같이 사는 가족'], ['apart', '따로 사는 가족'], ['nobody', '돌볼 사람이 없다']] },
  { id: 'move', label: '거동은 어떠신가요?', options: [['walk', '혼자 걷는다'], ['assist', '부축이 있어야 걷는다'], ['bed', '주로 누워 지낸다']] },
  { id: 'day', label: '낮에 곁에 사람이 있어야 하나요?', options: [['yes', '낮에 혼자 두기 어렵다'], ['no', '낮에는 혼자 있을 수 있다']] },
  { id: 'night', label: '밤에도 돌봄이 필요한가요?', options: [['yes', '밤에도 손이 필요하다'], ['no', '밤에는 괜찮다']] },
];
export const fitItems = (): Item[] => [
  { id: 'home', tag: '집에서 받는 서비스', title: '사는 집을 그대로 두고 필요한 시간만',
    body: ['낮에 혼자 있을 수 있고 밤에도 큰 손이 필요하지 않다면 방문요양부터 알아볼 만합니다. 요양보호사가 정한 시간에 와서 식사와 위생, 집안일을 돕고, 목욕이 어렵다면 방문목욕을, 상처 관리나 투약 확인이 필요하면 방문간호를 더합니다. 누워 지내는 분도 가족이 같이 살면 집에서 받는 급여와 복지용구(침대·욕창예방매트리스)를 묶어 쓸 수 있습니다.'],
    links: [['/page/page26/home-care-visit', '방문요양'], ['/page/page26/bath-visit', '방문목욕'], ['/page/page26/home-nursing', '방문간호'], ['/homecare', '등급별 금액 보기'], ...find('방문요양', '우리 동네 방문요양 기관')],
    src: '요양가이드 재가서비스 글(국민건강보험공단 자료 기준)', match: { who: ['live', 'apart'], day: ['no'], night: ['no'] } },
  { id: 'day', tag: '주야간보호', title: '낮에는 센터에서, 저녁에는 집에서',
    body: ['낮에 혼자 두기 어렵지만 걷거나 부축을 받아 움직일 수 있다면 주야간보호가 맞을 수 있습니다. 송영 차량으로 센터에 가서 식사와 건강 확인, 프로그램을 받고 같은 날 집으로 돌아옵니다. 보호자가 낮에 일을 나가야 할 때 알아보는 방식이고, 인지지원등급도 이용할 수 있습니다.'],
    links: [['/page/page26/day-care-center', '주야간보호센터 하루 일과'], ['/bbs/rwdboard/grade/cognitive-support-grade', '인지지원등급'], ...find('주야간보호', '우리 동네 주야간보호 기관')],
    src: '요양가이드 재가서비스 글(국민건강보험공단 자료 기준)', match: { who: ['live', 'apart'], move: ['walk', 'assist'], day: ['yes'] } },
  { id: 'facility', tag: '요양원', title: '밤낮으로 돌봄이 이어져야 할 때',
    body: ['밤에도 손이 필요한데 돌볼 사람이 없거나 가족이 감당하기 어렵다면 요양원 입소를 알아볼 만합니다. 장기요양 1·2등급은 원칙적으로 입소할 수 있고, 3~5등급은 가족의 수발이 곤란하거나 주거환경이 열악한 경우처럼 등급판정위원회가 시설급여가 필요하다고 인정해야 합니다. 요양원은 요양병원과 제도가 다르므로 치료가 주된 목적이면 의료진과 먼저 상의합니다.'],
    links: [['/page/page26/nursing-home-admission', '요양원 입소 조건'], ['/page/page15/nursing-home-cost', '요양원 비용'], ...find('요양원', '우리 동네 요양원')],
    src: '보건복지부 고시·요양가이드 요양원 입소 글', match: { night: ['yes'] } },
  { id: 'first', tag: '아직 등급이 없다면', title: '어느 쪽이든 등급 신청부터',
    body: ['세 가지 방식 모두 장기요양등급을 받아야 급여로 이용할 수 있습니다. 등급이 없거나 결과를 기다리는 동안에는 노인맞춤돌봄서비스나 치매안심센터처럼 등급 없이 알아볼 제도가 있습니다.'],
    links: [['/bbs/rwdboard/grade/grade-application', '등급 신청 순서'], ['/welfare', '내가 받을 수 있는 복지는?']],
    src: '국민건강보험공단 노인장기요양보험', match: {} },
];
