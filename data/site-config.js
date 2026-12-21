/* =========================================================
   사이트 공통 설정 — 메뉴, 푸터, 방문자 유형, Ask GUTS
   여기만 고치면 모든 페이지의 헤더·푸터·챗봇에 반영됩니다.
   ========================================================= */
window.GUTS = window.GUTS || {};

GUTS.site = {
  // 헤더 메뉴 (순서대로 표시). page 값은 각 HTML <body data-page="..."> 와 같아야 현재 위치가 표시됩니다.
  nav: [
    { page: 'about',      label: 'About',      href: 'about.html' },
    { page: 'people',     label: 'People',     href: 'people.html' },
    { page: 'guts',       label: 'GUTS',       href: 'guts.html' },
    { page: 'internship', label: 'Internship', href: 'internship.html' },
    { page: 'research',   label: 'Research',   href: 'research.html' },
    { page: 'cases',      label: '사례연구',    href: 'cases.html' },
    { page: 'kb',         label: '지식베이스',  href: 'kb.html' },
    { page: 'news',       label: 'News',       href: 'news.html' }
  ],
  members: { label: 'Members', href: 'members.html' },

  footer: {
    org: '부산교육대학교 교육학과 · GUTS',
    email: '',                 // ⬜ 연락처 이메일 — 확정되면 'guts@example.com' 처럼 넣으면 푸터에 표시됩니다.
    sourceDate: '2026-12-21'   // 노션 원본 기준일
  }
};

/* 방문자 유형 — Home 소시오그램 선택기 + Ask GUTS 추천 질문 */
GUTS.visitors = [
  { id: 'grad', title: '대학원 지원자',
    hint: '전공 소개, 입학 요건, 교육과정 맛보기를 먼저 보여드려요.',
    links: [['전공·트랙 소개', 'guts.html#tracks'], ['입학 요건', 'guts.html#admission'], ['교육과정 맛보기', 'guts.html#taste']],
    questions: ['입학 요건이 어떻게 되나요?', '연구자 트랙과 교사교육자 트랙은 뭐가 달라요?', '대학원 수업은 언제 열려요?'] },
  { id: 'teacher', title: '현직 교사',
    hint: '사례연구 아카이브와 교사용 리포트 예시를 먼저 보여드려요.',
    links: [['사례연구 아카이브', 'cases.html'], ['교사용 리포트 예시', 'guts.html#taste'], ['측정 방법 가이드', 'kb.html#methods']],
    questions: ['우리 반 또래관계는 어떻게 측정하나요?', '인기와 사회적 선호는 어떻게 달라요?', '자리배치로 또래관계를 바꿀 수 있나요?'] },
  { id: 'student', title: '학부생',
    hint: '인턴 활동, 사례연구 입문, 멤버 스토리를 먼저 보여드려요.',
    links: [['GUTS Internship', 'internship.html'], ['사례연구 입문', 'cases.html#howto'], ['멤버 스토리', 'people.html#stories']],
    questions: ['GUTS Internship은 어떻게 참여하나요?', '사례연구는 어떻게 시작하나요?', 'PATHS 워크숍은 뭐예요?'] },
  { id: 'intl', title: '국제 연구자',
    hint: '영문 소개와 진행 중인 프로젝트를 먼저 보여드려요.',
    links: [['English overview', 'en.html'], ['Projects', 'research.html#projects'], ['Collaborations', 'people.html#intl']],
    questions: ['What does GUTS research?', 'Who are GUTS collaborators?', 'How can we collaborate?'] },
  { id: 'school', title: '협력 학교',
    hint: '참여 절차, 연구윤리, 결과물 예시를 먼저 보여드려요.',
    links: [['참여 절차', 'research.html#schools'], ['연구윤리', 'research.html#ethics'], ['결과물 예시', 'guts.html#taste']],
    questions: ['연구 참여 절차가 궁금해요', '학교는 어떤 결과물을 받나요?', '학생 개인정보는 어떻게 보호하나요?'] }
];

/* Ask GUTS 챗봇
   endpoint 에 중계 서버 주소(Cloudflare Workers / Vercel 함수)를 넣으면 실제 답변이 연결됩니다.
   비워 두면 "준비 중" 안내 + 관련 페이지 링크만 보여 줍니다.
   ※ API 키는 절대 여기에 넣지 않습니다(서버 환경변수에만). */
GUTS.chat = {
  endpoint: '',
  greeting: '안녕하세요! GUTS 지식베이스에 대해 물어보세요.',
  greetingFor: '{유형}으로 오셨군요. 이런 질문부터 시작해 보세요.',
  defaultQuestions: ['GUTS는 어떤 곳인가요?', '사례연구는 어떻게 하나요?', '괴롭힘 연구 강연을 추천해 주세요'],
  notReady: 'Ask GUTS는 아직 준비 중이에요. 지식베이스와 연결되면 근거 페이지 링크와 함께 답해 드릴게요. 우선 이 페이지가 도움이 될 거예요:',
  unknown: '아직 공개된 자료가 없어요.',
  // 준비 중일 때 질문 낱말로 안내할 페이지
  routes: [
    [/입학|요건|IELTS|영어|지원|트랙|대학원|수업|admission/i, '대학원 과정 안내', 'guts.html#admission'],
    [/인턴|Internship|학부|참여|PATHS|Academy/i, 'GUTS Internship', 'internship.html'],
    [/사례|case/i, '사례연구 아카이브', 'cases.html'],
    [/측정|설문|지명|시각화|클릭|SIENA|방법|measure/i, '방법 가이드', 'kb.html#methods'],
    [/인기|선호|개념|자리배치|보이지 않는 손/i, '개념 Q&A', 'kb.html#qa'],
    [/강연|talk|lecture|추천/i, '강연 라이브러리', 'kb.html#talks'],
    [/문헌|논문|literature|paper/i, '문헌 지도', 'kb.html#literature'],
    [/학교|절차|개인정보|윤리|결과물|school/i, '협력 학교 안내', 'research.html#schools'],
    [/collaborat|research|who|what|English/i, 'English overview', 'en.html']
  ]
};
