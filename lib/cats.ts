// 글 분류 — 기획서 5절. slug 는 주소(/info/<slug>/)라 바꾸지 않는다.
export interface Cat { slug: string; name: string; desc: string }

export const CATS: Cat[] = [
  { slug: 'grade', name: '장기요양등급', desc: '등급 신청 절차, 인정점수 기준, 등급별로 받을 수 있는 급여, 갱신과 이의신청.' },
  { slug: 'service', name: '재가서비스', desc: '방문요양·방문목욕·방문간호·주야간보호·단기보호가 하는 일과 고르는 기준.' },
  { slug: 'cost', name: '비용·본인부담', desc: '등급별 월 한도액, 본인부담률과 감경, 방문요양과 요양원 비용 비교.' },
  { slug: 'family-care', name: '가족요양', desc: '가족이 요양보호사로 돌볼 때의 조건, 인정 시간, 급여.' },
  { slug: 'equipment', name: '복지용구', desc: '복지용구 연간 한도, 구입·대여 품목, 품목별 고르는 법.' },
  { slug: 'care-tips', name: '돌봄 생활정보', desc: '치매 초기 대응, 욕창·낙상 예방, 보호자 지원 제도.' },
  { slug: 'caregiver', name: '요양보호사', desc: '자격 취득 교육과 시험, 하는 일, 급여 구조.' },
  { slug: 'choose', name: '센터 선택', desc: '장기요양기관 찾는 법, 평가등급 보는 법, 계약 전에 확인할 것.' },
];

export const catOf = (slug: string) => CATS.find((c) => c.slug === slug);
