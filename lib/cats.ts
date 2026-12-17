// 글 분류 — 기획서 5절. slug 는 주소(/info/<slug>/)라 바꾸지 않는다.
export interface Cat { slug: string; name: string; desc: string; title: string }  // title = 검색어로 채운 분류 쪽 제목(seo-meta)

export const CATS: Cat[] = [
  { slug: 'grade', title: '장기요양등급 신청·기준·혜택, 4등급과 인지지원등급', name: '장기요양등급', desc: '등급 신청 절차, 인정점수 기준, 등급별로 받을 수 있는 급여, 갱신과 이의신청.' },
  { slug: 'service', title: '방문요양·주야간보호센터·방문목욕서비스·방문간호 비교', name: '재가서비스', desc: '방문요양·방문목욕·방문간호·주야간보호·단기보호가 하는 일과 고르는 기준.' },
  { slug: 'cost', title: '요양원비용·방문요양비용, 본인부담금과 등급별 한도', name: '비용·본인부담', desc: '등급별 월 한도액, 본인부담률과 감경, 방문요양과 요양원 비용 비교.' },
  { slug: 'family-care', title: '가족요양 조건과 가족요양보호사 급여, 가족요양비', name: '가족요양', desc: '가족이 요양보호사로 돌볼 때의 조건, 인정 시간, 급여.' },
  { slug: 'equipment', title: '장기요양 복지용구 품목, 침대·욕창방지매트 고르기', name: '복지용구', desc: '복지용구 연간 한도, 구입·대여 품목, 품목별 고르는 법.' },
  { slug: 'care-tips', title: '치매초기증상·치매안심센터·욕창단계·낙상사고 예방', name: '돌봄 생활정보', desc: '치매 초기 대응, 욕창·낙상 예방, 보호자 지원 제도.' },
  { slug: 'caregiver', title: '요양보호사자격증·요양보호사시험·요양보호사월급', name: '요양보호사', desc: '자격 취득 교육과 시험, 하는 일, 급여 구조.' },
  { slug: 'choose', title: '방문요양센터 고르는 법과 장기요양기관찾기', name: '센터 선택', desc: '장기요양기관 찾는 법, 평가등급 보는 법, 계약 전에 확인할 것.' },
];

export const catOf = (slug: string) => CATS.find((c) => c.slug === slug);
