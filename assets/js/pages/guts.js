/* GUTS 대학원 과정 페이지 그림 */
{
  const { $, $$, esc } = G;

  /* 두 트랙 관계망: 트랙(큰 노드) — 과목(작은 노드), 공통 과목은 양쪽에 연결 */
  const R = ['Research Methods Basic', 'SEM', 'Multilevel', 'SNA'];
  const T = ['Identity Development', 'Psycho-educational Assessment', 'Personality', 'Child Abnormal Psychology', 'Data Science', 'Monitoring System Development'];
  const Cm = ['Peer Relationship 1–4', 'Research Supervision', 'Academic English'];
  const nodes = [
    { id: 'r', label: '연구자 트랙', r: 16, big: true, x: 150, y: 200, ax: 150, ay: 200, tip: '학위논문·국제학술지 출판' },
    { id: 't', label: '교사교육자·데이터과학', r: 16, cls: 'alt', big: true, x: 450, y: 200, ax: 450, ay: 200, tip: '교사연수·학교 컨설팅·모니터링 시스템' }
  ], links = [];
  R.forEach((c, i) => { nodes.push({ id: 'R' + i, r: 6, tip: c }); links.push(['r', 'R' + i, 60]); });
  T.forEach((c, i) => { nodes.push({ id: 'T' + i, r: 6, cls: 'alt', tip: c }); links.push(['t', 'T' + i, 60]); });
  Cm.forEach((c, i) => { nodes.push({ id: 'C' + i, r: 8, cls: 'sun', tip: '공통 · ' + c }); links.push(['r', 'C' + i, 150], ['t', 'C' + i, 150]); });
  const net = Net.mount($('#net-tracks'), { nodes, links }, { label: '두 트랙과 과목의 관계망', hint: '해바라기색 = 두 트랙 공통 과목' });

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
