// 글 분류 — 기획서 5절. slug 는 주소에 들어가므로 바꾸지 않는다.
// 주소(2026-12-23): 도메인의 예전 주소 8개를 그대로 쓴다 — SITE.md '주소' 표.
export interface Cat { slug: string; name: string; desc: string; title: string; intro: string }  // title = 검색어로 채운 분류 쪽 제목(seo-meta), intro = 분류 쪽에만 나오는 소개(그 분류 글에 있는 내용만)

export const CATS: Cat[] = [
  { slug: 'grade', title: '장기요양등급 신청·기준·혜택, 4등급과 인지지원등급', name: '장기요양등급', desc: '등급 신청 절차, 인정점수 기준, 등급별로 받을 수 있는 급여, 갱신과 이의신청.', intro: '등급이 아직 없다면 신청 글부터 읽으면 됩니다. 신청하면 방문조사와 등급판정위원회를 거쳐 신청일부터 30일 안에 결과가 나옵니다. 결과를 받은 뒤에는 인정점수 기준과 등급별 혜택 글에서 쓸 수 있는 급여를 확인합니다.' },
  { slug: 'service', title: '방문요양·주야간보호센터·방문목욕서비스·방문간호 비교', name: '재가서비스', desc: '방문요양·방문목욕·방문간호·주야간보호·단기보호가 하는 일과 고르는 기준.', intro: '집에서 받는 급여는 방문요양·방문목욕·방문간호이고, 낮 동안 센터에 다녀오는 급여가 주야간보호입니다. 요양원 입소는 1·2등급이 원칙이어서 3~5등급은 재가서비스부터 살펴보게 됩니다.' },
  { slug: 'cost', title: '요양원비용·방문요양비용, 본인부담금과 등급별 한도', name: '비용·본인부담', desc: '등급별 월 한도액, 본인부담률과 감경, 방문요양과 요양원 비용 비교.', intro: '장기요양 본인부담금은 재가 15%, 시설 20%입니다. 등급별 월 한도액을 넘긴 금액은 전액 본인이 냅니다. 방문요양과 요양원 글에 한 달 금액을 계산하는 순서가 있습니다.' },
  { slug: 'family-care', title: '가족요양 조건과 가족요양보호사 급여, 가족요양비', name: '가족요양', desc: '가족이 요양보호사로 돌볼 때의 조건, 인정 시간, 급여.', intro: '가족요양은 요양보호사 자격증이 있는 가족이 센터에 소속되어 돌보는 방식이고, 하루 인정 시간은 60분이 원칙입니다. 이름이 비슷한 가족요양비는 섬·벽지처럼 시설 이용이 어려운 수급자에게 현금을 주는 다른 제도입니다.' },
  { slug: 'equipment', title: '장기요양 복지용구 품목, 침대·욕창방지매트 고르기', name: '복지용구', desc: '복지용구 연간 한도, 구입·대여 품목, 품목별 고르는 법.', intro: '복지용구는 1인당 연 한도 안에서 본인부담금을 내고 사거나 빌립니다. 침대는 수동과 전동 모두 대여 품목이고, 욕창예방매트리스는 구입과 대여가 다 됩니다.' },
  { slug: 'care-tips', title: '치매초기증상·치매안심센터·욕창단계·낙상사고 예방', name: '돌봄 생활정보', desc: '치매 초기 대응, 욕창·낙상 예방, 보호자 지원 제도.', intro: '치매가 의심되면 시·군·구 보건소의 치매안심센터에서 선별검사부터 받습니다. 욕창은 자세 바꾸기·피부 확인·매트 사용으로 예방하고, 낙상은 욕실·현관·침대 옆부터 점검합니다.' },
  { slug: 'caregiver', title: '요양보호사자격증·요양보호사시험·요양보호사월급', name: '요양보호사', desc: '자격 취득 교육과 시험, 하는 일, 급여 구조.', intro: '요양보호사 자격증은 교육기관에서 표준교육과정을 마치고 국가시험에 합격하면 받습니다. 시험은 상시 CBT로 보며 필기와 실기 각각 60% 이상이 합격선입니다.' },
  { slug: 'choose', title: '방문요양센터 고르는 법과 장기요양기관찾기', name: '센터 선택', desc: '장기요양기관 찾는 법, 평가등급 보는 법, 계약 전에 확인할 것.', intro: '장기요양기관은 국민건강보험공단 노인장기요양보험 누리집에서 지역과 급여 종류로 찾습니다. 계약 전에는 평가 결과, 요양보호사 배정·교체, 급여 제공 계획, 계약서를 확인합니다.' },
];

export const catOf = (slug: string) => CATS.find((c) => c.slug === slug);

// 고정 주소(끝에 / 없음)
export const P = { guide: '/bbs/rwdcal', qna: '/bbs/board3', all: '/bbs/rwdboard', about: '/page/page21', privacy: '/shop_info/agree.htm', contact: '/contact' };
// /page/<번호> 를 쓰는 세 분류. 나머지는 /bbs/rwdboard/<분류>
export const PAGE_OF: Record<string, string> = { 'family-care': 'page25', service: 'page26', cost: 'page15' };
export const catPath = (slug: string) => (PAGE_OF[slug] ? `/page/${PAGE_OF[slug]}` : `${P.all}/${slug}`);
export const BOARD_CATS = CATS.filter((c) => !PAGE_OF[c.slug]);
