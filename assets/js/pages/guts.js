/* GUTS 대학원 과정 페이지 그림 */
{
  const { $, $$, esc } = G;

  /* 두 트랙 관계망: 트랙(큰 노드) — 과목(작은 노드), 공통 과목은 양쪽에 연결 */
  const R = ['Research Methods Basic', 'SEM', 'Multilevel', 'SNA'];
  const T = ['Identity Development', 'Psycho-educational Assessment', 'Personality', 'Child Abnormal Psychology', 'Data Science', 'Monitoring System Development'];
  const net = Glyph.board($('#net-tracks'), {
    w: 600, h: 400, label: '두 트랙과 공통 과목을 잇는 그림', hint: '해바라기색 = 두 트랙 공통 과목. 아이콘을 눌러 보세요.',
    items: [
      { id: 'r', icon: 'chart', tone: 'navy', size: 'lg', label: '연구자 트랙', tip: '연구자 트랙 — 학위논문과 국제학술지 출판.', x: 140, y: 200 },
      { id: 't', icon: 'teacher', tone: 'navy', size: 'lg', label: '교사교육자·데이터과학', tip: '교사교육자·데이터과학 트랙 — 교사연수, 학교 컨설팅, 모니터링 시스템.', x: 460, y: 200 },
      { id: 'C0', logo: 'monogram', tone: 'sun', label: 'Peer Relationship 1–4', tip: '공통 · Peer Relationship 1–4', x: 300, y: 200 },
      { id: 'C1', icon: 'clipboard', tone: 'sun', size: 'sm', label: 'Research Supervision', tip: '공통 · Research Supervision', x: 300, y: 55 },
      { id: 'C2', icon: 'globe', tone: 'sun', size: 'sm', label: 'Academic English', tip: '공통 · Academic English', x: 300, y: 345 },
      { id: 'R', icon: 'data', size: 'sm', label: '연구방법 4과목', tip: R.join(' · '), x: 80, y: 60 },
      { id: 'T', icon: 'layers', size: 'sm', label: '전공 6과목', tip: T.join(' · '), x: 520, y: 60 }
    ],
    links: [['r', 'R'], ['t', 'T'], ...['C0', 'C1', 'C2'].flatMap(c => [['r', c], ['t', c]])],
    onPick: id => { const k = id === 'r' || id === 't' ? id : ''; $$('[data-track]').forEach(x => x.setAttribute('aria-pressed', x.dataset.track === k)); $('#track-grid').className = 'track-grid' + (k ? ' focus-' + k : ''); }
  });

  $$('[data-track]').forEach(b => b.addEventListener('click', () => {
    const k = b.dataset.track;
    $$('[data-track]').forEach(x => x.setAttribute('aria-pressed', x === b));
    $('#track-grid').className = 'track-grid' + (k ? ' focus-' + k : '');
    net.select(k || null);
  }));

  /* 12과목 (설명이 있으면 마우스를 올렸을 때 보임) */
  $('#course-list').innerHTML = GUTS.courses.map(([n, d]) => `<li${d ? ` title="${esc(d)}"` : ''}>${esc(n)}${d ? `<small style="display:block;font-weight:400;font-size:14px;margin-top:4px">${esc(d)}</small>` : ''}</li>`).join('');

  /* 교육과정 맛보기: 학급 소시오그램 */
  Net.classDemo($('#net-class'), $('#demo-ctl'), 'grade6', { n: 26, groups: 4 });
}
