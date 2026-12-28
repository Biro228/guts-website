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
    { page: 'cases',      label: '사례연구',    labelEn: 'Cases',          href: 'cases.html' },
    { page: 'kb',         label: '지식베이스',  labelEn: 'Knowledge Base', href: 'kb.html' },
    { page: 'news',       label: 'News',       href: 'news.html' }
  ],
  members: { label: 'For Members', href: 'members.html' },

  // 언어 선택 (헤더 오른쪽). 기본은 한국어. 영어는 en.html 한 페이지(영문 개요)로 연결됩니다.
  lang: { ko: { label: 'KO', name: '한국어', href: 'index.html' }, en: { label: 'EN', name: 'English', href: 'en.html' } },

  /* 노션 링크 — 워크스페이스에 초대받은 멤버만 열립니다(화면에는 "멤버 전용"으로 표시). */
  notion: {
    rules:      'https://www.notion.so/38132384cc9a805fa84bc944919050f0', // Guts 활동 규정
    calendar:   'https://www.notion.so/7823469974f44c8ca8b1051b0f6fb79c', // GUTS Calendar (회의·행사 페이지 포함)
    lab:        'https://www.notion.so/28ae83a9115b46dc838fb8f48bf713e3', // Lab Work Flow (LAB Calendar)
    data:       'https://www.notion.so/fc2658e09a304f568891442ec1beac14', // 데이터수집 (데이터셋 구성)
    cases:      'https://www.notion.so/2df32384cc9a805cbd3add60af38c94f', // 사례연구 아카이브 DB
    talks:      'https://www.notion.so/43d32384cc9a817eaf65ce6f50a278ca', // GUTS 강연 라이브러리
    literature: 'https://www.notion.so/2d432384cc9a80739443cac09171178c'  // Selected Literature (원본, 읽기 전용)
  },

  footer: {
    org: '',                   // 비워 두면 푸터에 기관 문구를 쓰지 않음
    email: '',                 // ⬜ 연락처 이메일 — 확정되면 'guts@example.com' 처럼 넣으면 푸터에 표시됩니다.
    sourceDate: '2026-12-21'   // 노션 원본 기준일
  }
};

/* GUTS Internship 모집 상태 — "모집하지 않습니다" 안내를 누르면 뜨는 팝업 내용.
   모집을 다시 열면 open: true 로 바꾸고 문구를 고치세요. */
GUTS.recruit = {
  open: false,
  title: 'GUTS Internship 모집 안내',
  status: '현재 모집하지 않습니다',
  body: 'GUTS Internship은 지금 새 인턴을 모집하고 있지 않습니다.\n참여 방법이나 다음 모집 일정이 궁금하면 아래 메일로 문의해 주세요. 확인하는 대로 답장드립니다.',
  email: 'gutsclass@gmail.com',
  subject: 'GUTS Internship 문의'
};

/* 방문자 유형 — Home 소시오그램 선택기 + Ask GUTS 추천 질문 */
GUTS.visitors = [
  { id: 'grad', title: '대학원 지원자',
    hint: '전공 소개, 입학 요건, 교육과정 맛보기를 먼저 보여드려요.',
    links: [['전공·트랙 소개', 'guts.html#tracks'], ['입학 요건', 'guts.html#admission'], ['교육대학원 모집요강 (학교·교육심리)', 'https://gs.bnue.ac.kr/board/detail/board01/44483'], ['교육과정 맛보기', 'guts.html#taste']],
    questions: ['입학 요건이 어떻게 되나요?', '연구자 트랙과 교사교육자 트랙은 뭐가 달라요?', '대학원 수업은 언제 열려요?'] },
  { id: 'teacher', title: '현직 교사',
    hint: '사례연구 아카이브와 교사용 리포트 예시를 먼저 보여드려요.',
    links: [['사례연구 아카이브', 'cases.html'], ['교사용 리포트 예시', 'guts.html#taste'], ['측정 방법 가이드', 'kb.html#methods']],
    questions: ['우리 반 또래관계는 어떻게 측정하나요?', '인기와 사회적 선호는 어떻게 달라요?', '자리배치로 또래관계를 바꿀 수 있나요?'] },
  { id: 'student', title: '학부생',
    hint: '인턴 활동, 사례연구 입문, 멤버 스토리를 먼저 보여드려요. (Internship은 현재 모집하지 않으며, 문의는 gutsclass@gmail.com)',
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
  // Ask GUTS AI 요약 서버(Cloudflare Worker) 주소. 비우면 브라우저 검색만으로 답함. 켜는 방법: docs/ASK-GUTS-WORKER.md
  endpoint: '',
  greeting: '안녕하세요! GUTS 지식베이스에 대해 물어보세요.',
  greetingFor: '{유형}으로 오셨군요. 이런 질문부터 시작해 보세요.',
  defaultQuestions: ['GUTS는 어떤 곳인가요?', '사례연구는 어떻게 하나요?', '괴롭힘 연구 강연을 추천해 주세요'],
  notReady: 'Ask GUTS는 아직 준비 중이에요. 지식베이스와 연결되면 근거 페이지 링크와 함께 답해 드릴게요. 우선 이 페이지가 도움이 될 거예요:',
  unknown: '아직 공개된 자료가 없어요.',
  // 준비 중일 때 질문 낱말로 안내할 페이지
  routes: [
    [/입학|요건|IELTS|영어|지원|트랙|대학원|수업|admission|requirement|apply|track|graduate/i, '대학원 과정 안내', 'guts.html#admission'],
    [/인턴|Internship|학부|참여|PATHS|Academy|intern|undergrad|join/i, 'GUTS Internship (현재 모집 없음 · 문의 gutsclass@gmail.com)', 'internship.html#join'],
    [/사례|case/i, '사례연구 아카이브', 'cases.html'],
    [/측정|설문|지명|시각화|클릭|SIENA|방법|measure|survey|nominat|visuali|method|clique/i, '방법 가이드', 'kb.html#methods'],
    [/인기|선호|개념|자리배치|보이지 않는 손|popular|preference|concept|seat|invisible hand/i, '개념 Q&A', 'kb.html#qa'],
    [/강연|talk|lecture|추천|recommend|bully/i, '강연 라이브러리', 'kb.html#talks'],
    [/문헌|논문|literature|paper/i, '문헌 지도', 'kb.html#literature'],
    [/학교|절차|개인정보|윤리|결과물|school|privacy|ethic|procedure|output/i, '협력 학교 안내', 'research.html#schools'],
    [/collaborat|research|who|what|English/i, 'English overview', 'en.html']
  ]
};
