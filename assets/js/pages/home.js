/* Home 페이지 동작 — 문구는 index.html, 목록은 data/ 에 있습니다. */
{
  const { $, esc } = G;

  /* ---------- 히어로 소시오그램 (좌표는 520×420 기준) ----------
     vis: 방문자 노드(HTML 버튼이 위에 겹침), a~g: 익명 노드, 나머지 작은 점은 분위기용 */
  const P = { hub: [260, 205], grad: [135, 95], teacher: [390, 90], student: [95, 285], intl: [430, 290], school: [260, 370],
              a: [255, 40], b: [470, 180], c: [45, 185], d: [185, 205], e: [335, 205], f: [175, 340], g: [355, 335] };
  const E = [['grad','hub'],['teacher','hub'],['student','hub'],['intl','hub'],['school','hub'],['grad','a'],['teacher','a'],['teacher','b'],['intl','b'],['grad','c'],['student','c'],['grad','d'],['student','d'],['d','hub'],['teacher','e'],['intl','e'],['e','hub'],['student','f'],['school','f'],['school','g'],['intl','g'],['f','d'],['g','e']];
  const extra = [['x1', 70, 60, 'c'], ['x2', 480, 50, 'b'], ['x3', 30, 360, 'f'], ['x4', 495, 380, 'g'], ['x5', 330, 30, 'a']];
  const nodes = [{ id: 'hub', x: 260, y: 205, r: 34, cls: 'hub', fixed: true, nodrag: true }];
  GUTS.visitors.forEach(v => nodes.push({ id: v.id, x: P[v.id][0], y: P[v.id][1], r: 14, cls: 'vis', fixed: true, nodrag: true }));
  'abcdefg'.split('').forEach(k => nodes.push({ id: k, x: P[k][0], y: P[k][1], ax: P[k][0], ay: P[k][1], r: 8, cls: 'pale', tip: '익명의 연결' }));
  extra.forEach(([id, x, y]) => nodes.push({ id, x, y, ax: x, ay: y, r: 4, cls: 'pale' }));
  const links = E.concat(extra.map(([id, , , to]) => [id, to]));

  const soc = $('#soc');
  const net = Net.mount(soc, { nodes, links }, { w: 520, h: 420, label: 'GUTS를 가운데 둔 방문자 관계망', charge: 120, lock: false,
    onPick: n => { if (GUTS.visitors.some(v => v.id === n.id)) pick(n.id); } });
  // 가운데 GUTS 노드: 퍼지는 테두리 + 글자
  const NS = 'http://www.w3.org/2000/svg', hub = net.byId.hub.el;
  const ring = document.createElementNS(NS, 'circle'); ring.setAttribute('class', 'pulse'); ring.setAttribute('cx', 260); ring.setAttribute('cy', 205); ring.setAttribute('r', 38);
  hub.before(ring);
  const ht = document.createElementNS(NS, 'text'); ht.setAttribute('class', 'hubt'); ht.setAttribute('x', 260); ht.setAttribute('y', 211); ht.setAttribute('text-anchor', 'middle'); ht.textContent = 'GUTS';
  net.svg.append(ht);

  // 방문자 버튼(글자 크기가 모바일에서도 유지되도록 HTML로 겹침)
  GUTS.visitors.forEach(v => {
    const b = document.createElement('button');
    b.className = 'vbtn'; b.type = 'button'; b.dataset.id = v.id; b.textContent = v.title;
    b.style.left = (P[v.id][0] / 520 * 100) + '%'; b.style.top = (P[v.id][1] / 420 * 100) + '%';
    b.setAttribute('aria-pressed', 'false');
    b.addEventListener('click', () => pick(v.id));
    b.addEventListener('mouseenter', () => { if (!picked) net.highlight(v.id); });
    b.addEventListener('mouseleave', () => { if (!picked) net.highlight(null); });
    soc.append(b);
  });

  let picked = null;
  function pick(id) {
    picked = picked === id ? null : id;
    G.setVisitor(picked);
    net.select(picked);
    soc.querySelectorAll('.vbtn').forEach(b => b.setAttribute('aria-pressed', b.dataset.id === picked));
    const v = GUTS.visitors.find(x => x.id === picked), box = $('#guide'), L = $('#g-links');
    box.classList.toggle('on', !!v);
    $('#g-title').textContent = v ? v.title : '노드를 하나 골라 보세요';
    $('#g-text').textContent = v ? v.hint : 'GUTS 주변에는 지원자, 교사, 학부생, 연구자, 학교가 이어져 있어요. 고르시면 필요한 정보와 챗봇 질문을 맞춰 드려요.';
    L.hidden = !v;
    L.innerHTML = v ? v.links.map(([t, u]) => `<a class="pill press" href="${u}">${esc(t)} →</a>`).join('') + '<button type="button" class="pill press" id="g-ask" style="background:var(--navy);color:var(--ivory)">Ask GUTS에 물어보기</button>' : '';
    if (v) $('#g-ask').addEventListener('click', () => { G.resetChat(); G.openChat(); });
  }
  // 이전 방문 때 고른 유형 복원
  const saved = G.visitor(); if (saved) pick(saved.id);

  /* ---------- 두 갈래 관계망: GUTS(네이비) ↔ 공동 모임 ↔ Internship(흰색) ---------- */
  const bn = [{ id: 'meet', label: 'GUTS Begins / Finale', r: 13, cls: 'sun', x: 300, y: 150, ax: 300, ay: 150, big: true, tip: '학기 초·말 공동 모임' }];
  const bl = [];
  for (let i = 0; i < 9; i++) { bn.push({ id: 'g' + i, r: 7, tip: 'GUTS · 대학원(현직 교사)', ax: 140, ay: 150 }); bn.push({ id: 'i' + i, r: 7, cls: 'alt', tip: 'GUTS Internship · 학부생', ax: 460, ay: 150 }); }
  for (let i = 0; i < 9; i++) { bl.push(['g' + i, 'g' + ((i + 1) % 9)], ['i' + i, 'i' + ((i + 2) % 9)]); if (i % 3 === 0) bl.push(['g' + i, 'meet'], ['i' + i, 'meet']); if (i % 2) bl.push(['g' + i, 'g' + ((i + 4) % 9)], ['i' + i, 'i' + ((i + 4) % 9)]); }
  Net.mount($('#net-branches'), { nodes: bn, links: bl }, { w: 600, h: 300, dist: 55, label: 'GUTS와 GUTS Internship 두 무리가 공동 모임으로 이어진 관계망', hint: '끌어 보거나 노드를 눌러 보세요' });

  /* ---------- 지식베이스 카드 + 미리보기 ---------- */
  const T = GUTS.talks, C = GUTS.cases;
  const KB = [
    { id: 'case', num: GUTS.caseStats.total, unit: '건', title: '사례연구 아카이브', desc: '학년·측정 문항·주제별로 찾아보는 학급 또래관계 사례', href: 'cases.html',
      items: C.slice(0, 3).map(c => c.q + (c.ready ? '' : ' (정리 중)')) },
    { id: 'lec', num: T.total, unit: '편', title: '강연 라이브러리', desc: 'WABF 기조강연부터 SIENA 방법론 강의까지, 한국어 요약', href: 'kb.html#talks',
      items: T.items.map(t => `${t.who} · ${t.title} (${t.event})`) },
    { id: 'lit', num: '', unit: '편', title: '문헌 지도', desc: '또래 맥락·역동, 괴롭힘, 교사의 역할을 잇는 주제별 핵심 논문', href: 'kb.html#literature',
      items: ['Cillessen & Rose (2005) Understanding popularity in the peer system', 'Salmivalli (2010) Bullying and the peer group: A review', 'Gest & Rodkin (2011) Teaching practices and elementary classroom peer ecologies'] }
  ];
  $('#kb-cards').innerHTML = KB.map(k => `
    <button type="button" class="card kb-card press" data-kb="${k.id}" aria-expanded="false" aria-controls="kb-preview">
      <div class="cover">${Net.cover('kb-' + k.id)}</div>
      ${k.num ? `<div class="big-num">${k.num}<small>${k.unit}</small></div>` : ''}
      <h3 style="margin:12px 0 6px;font-family:var(--sans)">${esc(k.title)}</h3>
      <div class="muted" style="font-size:15px;line-height:1.6">${esc(k.desc)}</div>
      <div class="go">미리보기 ▾</div>
    </button>`).join('');
  let kbOpen = null;
  $('#kb-cards').addEventListener('click', e => {
    const b = e.target.closest('[data-kb]'); if (!b) return;
    kbOpen = kbOpen === b.dataset.kb ? null : b.dataset.kb;
    document.querySelectorAll('[data-kb]').forEach(x => { const on = x.dataset.kb === kbOpen; x.setAttribute('aria-expanded', on); x.querySelector('.go').textContent = on ? '접기 ▴' : '미리보기 ▾'; });
    const k = KB.find(x => x.id === kbOpen), p = $('#kb-preview');
    p.hidden = !k;
    if (k) p.innerHTML = `<b>${esc(k.title)} 미리보기</b><ul class="dot-list" style="margin:10px 0 14px">${k.items.map(i => `<li>${esc(i)}</li>`).join('')}</ul><a href="${k.href}" style="font-weight:700">${esc(k.title)} 열기 →</a>`;
  });

  /* ---------- 소식 3건 ---------- */
  $('#news').innerHTML = GUTS.news.filter(n => n.home).slice(0, 3).map(n => `
    <article class="card plain news-card">
      <div class="cover">${Net.cover('news-' + n.title)}</div>
      <time>${esc(n.date)}</time><div class="t">${esc(n.title)}</div>
      <div class="muted" style="font-size:15px;line-height:1.6">${esc(n.desc)}</div>
    </article>`).join('');
}
