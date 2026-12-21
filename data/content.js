/* =========================================================
   목록형 콘텐츠 — 소식, 연혁, 사례연구, 문헌 지도, 강연, 사람, 교과
   문장 하나를 고치려면 여기서 찾아 바꾸면 됩니다.
   ⬜ 자리표시(내용 미확보)는 값을 '' 로 두거나 todo:true 로 표시하면 화면에 안 나옵니다.
   ========================================================= */
window.GUTS = window.GUTS || {};

/* ---------- 소식 (News 페이지 전체, Home에는 home:true 인 것 3건) ---------- */
GUTS.news = [
  { date: '2026.12', cat: '성과', home: true, title: '학교·교육심리 대학원 과정 출범',
    desc: 'GUTS가 대학원 과정과 학부 인턴 과정의 두 갈래로 새롭게 시작합니다.' },
  { date: '2026.11', cat: '행사', home: true, title: '미래교육원 GUTS Academy',
    desc: "예비교사 대상 '또래 생태와 교사의 보이지 않는 손' 특강을 열었습니다." },
  { date: '2026.06', cat: '성과', home: true, title: 'ISSBD 국제학회 발표',
    desc: '사회적 목표·또래공동체 연구를 포스터와 심포지엄으로 발표했습니다.' },
  { date: '2026.06', cat: '행사', title: 'Peer Lab in Busan',
    desc: 'Radboud 연구진이 부산을 방문해 학교 방문과 Spotlight Talk를 함께했습니다.' },
  { date: '2026-2학기', cat: '학기 리뷰', title: '2026-2학기 리뷰',
    desc: 'Research Seminar(학교폭력과 방관자), Workshop 1·2(클릭), GUTS Academy 1·2, PATHS 1~3.' },
  { date: '', cat: '성과', title: '김진구 교수 BRENET Researcher Spotlight 선정', desc: '' }
];

/* ---------- 연혁 (About) — step 은 관계망이 자라는 순서 ---------- */
GUTS.timeline = [
  ['2022.09', '교육심리 수업에서 첫 만남'],
  ['2023.12', 'S2BC 결성 — 지금 GUTS의 시작'],
  ['2024.01', '네덜란드 Radboud 대학교에서 GUTS 사례연구 첫 발표'],
  ['2024.06', '창립 멤버 14명'],
  ['2024.12', 'Takuya Yanagida 교수 초청 방법론 특강'],
  ['2025.05–06', '김차명·오인수 교수와 PATHS Workshop 시작'],
  ['2025.09', 'SchoolFriends 개발'],
  ['2026.03', '안태용 교수·옥효진 선생님과 PATHS Workshop 확장'],
  ['2026.04', 'Year of GUTS — 학교 프로젝트 확장, KREON 연구비 수주, 로고·후디 제작'],
  ['2026.06', 'ISSBD 국제학회 발표, Peer Lab in Busan'],
  ['2026.12', '학교·교육심리 대학원 과정 출범, GUTS / GUTS Internship 두 갈래 체제'],
  ['2027', '(예정) 현직 GUTS 프로그램, FAIRY Project']
];

/* ---------- 사례연구 아카이브 ----------
   현황 숫자(묶음별 건수)와 공개된 카드 목록. 카드를 늘리려면 cases 배열에 추가하세요.
   type: 'ug'(학부 사례연구) | 'grad'(대학원 사례연구) | 'int'(개입 사례)
   ready:false 는 "정리 중"으로 표시됩니다. */
GUTS.caseStats = {
  total: 21, asOf: '2025-2학기 기준',
  groups: [
    { label: '2024-1학기', n: 4 },
    { label: '2025-1학기', n: 10 },
    { label: '2025-2학기', n: 6 },
    { label: '별도(초등 5학년)', n: 1 }
  ],
  pending: [
    { label: '2026-1 Internal Workshop', n: 5 },
    { label: '대학원 선생님 사례연구(2026.7)', n: 5 }
  ]
};
GUTS.cases = [
  { id: 'GC-2025-1-ex', ready: true, sem: '2025-1', level: '초등', type: 'ug',
    q: '인기 추구 동기가 높으면 인기 있는 친구를 선망 친구로 지목할까?',
    topics: ['인기·사회적 선호'], methods: ['또래지명'] },
  { id: 'GC-2026-1-01', ready: false, sem: '2026-1', level: '', type: 'int',
    q: '공격성에 대한 교사 개입과 종단 추적, 자리배치에 따른 지위 재분배',
    topics: ['공격성·괴롭힘', '교사의 역할·SDM', '자리배치'], methods: [] },
  { id: 'GC-2026-1-02', ready: false, sem: '2026-1', level: '', type: 'int',
    q: "성별에 따른 또래관계와 성별을 잇는 '다리' 학생",
    topics: ['친구관계 네트워크'], methods: [] },
  { id: 'GC-2026-1-03', ready: false, sem: '2026-1', level: '', type: 'int',
    q: '반목 관계가 많은 학생의 특징과 교사 개입',
    topics: ['친구관계 네트워크', '교사의 역할·SDM'], methods: [] },
  { id: 'GC-2026-1-04', ready: false, sem: '2026-1', level: '', type: 'ug',
    q: '인기 있는 공격자와 배척받는 공격자를 가르는 요인',
    topics: ['공격성·괴롭힘', '인기·사회적 선호'], methods: [] },
  { id: 'GC-2026-1-05', ready: false, sem: '2026-1', level: '', type: 'ug',
    q: '자리배치와 또래관계',
    topics: ['자리배치'], methods: [] }
];
GUTS.caseTypes = { ug: '학부 사례연구', grad: '대학원 사례연구', int: '개입 사례' };
GUTS.tags = {
  topics: ['인기·사회적 선호', '친구관계 네트워크', '공격성·괴롭힘', '교사의 역할·SDM', '자리배치', 'EBD 학생', '학급 풍토·또래공동체의식', '교사-학생 관계(QTI)'],
  methods: ['또래지명·소시오메트리', 'SNA(SIENA)', '다층모형', 'SEM', '질적 접근', '시각화(R, Infogram)']
};

/* ---------- 문헌 지도 (Knowledge Base) — 5개 축 ---------- */
GUTS.literature = [
  { axis: 'Peer Context', ko: '또래맥락', papers: ['Cappella & Hwang (2015)', 'Garandeau & Cillessen (2006)', 'Bukowski & Sippola (2001)', 'Kim & Cillessen (2023, JEA)', 'Garandeau, Ahn, & Rodkin (2011)', 'DeLay & Bukowski (2021)', 'Krijnen et al. (2024)'] },
  { axis: 'Peer Dynamics', ko: '또래역동', papers: ['Veenstra et al. (2013)', '김진구 (2017)', 'Kim et al. (2024, JOYO)', 'Logis et al. (2013)'] },
  { axis: 'Teacher & SDM', ko: '교사의 역할', papers: ['Audley-Piotrowski et al. (2015)', 'Gest & Rodkin (2011)', 'Farmer et al. (2018)', 'Wubbels et al. (2014)', 'Ahn & Rodkin (2014)', 'Farmer et al. (2013, SEALS)', 'Madill (2014)', 'Hoekstra et al. (2023)', 'Steggerda et al. (2023)', 'Faur & Laursen (2022)'] },
  { axis: 'EBD', ko: '정서·행동 어려움', papers: ['Mikami et al. (2010)', 'Mikami & Normand (2015)', 'van den Berg & Stoltz (2018)', 'Granger et al. (2025)', 'GRIP manual'] },
  { axis: 'Bullying', ko: '괴롭힘', papers: ['Tolmatcheff & Veenstra (2025)', 'Troop-Gordon (2015)', 'Salmivalli (2010)', 'Juvonen & Graham (2014)', 'Tolmatcheff (2021, 박사논문)', 'Sutton et al. (1999)', 'Crick & Dodge (1999)'] }
];
// 축을 가로지르는 연결(문헌 지도 그림의 선). 함께 읽으면 좋은 짝을 추가하세요.
GUTS.litLinks = [['Sutton et al. (1999)', 'Crick & Dodge (1999)', '논쟁'], ['Kim & Cillessen (2023, JEA)', 'Gest & Rodkin (2011)'], ['Salmivalli (2010)', 'Veenstra et al. (2013)'], ['Mikami et al. (2010)', 'Farmer et al. (2018)']];

/* ---------- 강연 라이브러리 (36편 중 공개 미리보기) ---------- */
GUTS.talks = {
  total: 36, summarized: 29,
  items: [
    { who: 'Christina Salmivalli', title: 'Prevention: from celebrating success to analyzing failure', event: 'WABF 2023' },
    { who: 'Wendy Craig', title: 'What we know about peer defending', event: 'WABF 2021' },
    { who: 'David Schaefer', title: 'Siena Models', event: '방법론 강의' }
  ]
};

/* ---------- 사람 ---------- */
GUTS.collaborators = ['Toon Cillessen', 'Tessa Lansu', 'Yvonne van den Berg', 'Jelle Sijtsema', 'Dawn DeLay', 'Sarah Malamut', 'Claire Garandeau', 'Tim Mainhard', 'Ashwin Rambaran', 'Chloé Tolmatcheff', 'Simona Caravita', 'Christina Salmivalli', 'Theo Klimstra'];
// 멤버 카드 — 이름·소속·갈래·역할·관심 주제만. 연락처·출신지·기수 금지. (⬜ 최종 명단 HR 확정 후 입력)
GUTS.members = [
  // { name: '홍길동', affil: '초등 3년차 교사', branch: 'GUTS', role: 'Chair', topics: ['자리배치', 'SNA'] }
];

/* ---------- 대학원 세부 교육과정 12과목 (한 줄 설명은 전공 페이지 §4 문구로 채우기) ---------- */
GUTS.courses = [
  ['또래관계의 이론과 실제', ''], ['학교 및 교육심리 세미나', ''], ['학급또래생태', ''], ['데이터 기반 의사결정', ''],
  ['교육통계연구방법: 기초', ''], ['학술적 글쓰기', ''], ['사회정서학습', ''], ['또래괴롭힘의 집단역동', ''],
  ['학급또래생태의 평가', ''], ['인포그래픽 교육데이터 시각화', ''], ['교육통계연구방법: 심화(SEM·다층·SNA)', ''], ['학술적 의사소통', '']
];
