/* Knowledge Base 페이지 — 문헌 목록은 data/content.js 의 GUTS.literature / GUTS.litLinks */
{
  const { $, $$, esc } = G;
  const L = GUTS.literature;

  /* ---------- 문헌 지도 ---------- */
  const W = 600, H = 480, nodes = [], links = [];
  L.forEach((a, i) => {
    const ang = -Math.PI / 2 + i / L.length * Math.PI * 2, x = W / 2 + Math.cos(ang) * 175, y = H / 2 + Math.sin(ang) * 165;
    nodes.push({ id: 'ax' + i, label: a.axis, tip: a.axis + ' · ' + a.ko, r: 16, cls: 'sun', big: true, x, y, ax: x, ay: y });
    a.papers.forEach(p => { nodes.push({ id: p, tip: p, r: 6, cls: 'alt', axis: i, ax: x, ay: y }); links.push(['ax' + i, p, 55]); });
    links.push(['ax' + i, 'ax' + ((i + 1) % L.length), 200]);
  });
  GUTS.litLinks.forEach(([a, b]) => links.push([a, b, 120]));
  const net = Net.mount($('#net-lit'), { nodes, links }, { w: W, h: H, charge: 380, label: '다섯 축과 핵심 문헌의 관계망', hint: '해바라기색 = 축 · 흰 노드 = 문헌', onPick: n => mark(n.id) });

  const side = $('#lit-side');
  let axis = '';
  function drawSide() {
    side.innerHTML = L.map((a, i) => axis !== '' && +axis !== i ? '' :
      `<h3>${esc(a.axis)} <span style="font-weight:500;opacity:.8;color:var(--ivory)">${esc(a.ko)}</span></h3><ul>${a.papers.map(p => `<li tabindex="0" data-p="${esc(p)}">${esc(p)}</li>`).join('')}</ul>`).join('');
  }
  function mark(id) {
    side.querySelectorAll('li').forEach(li => li.classList.toggle('on', li.dataset.p === id));
    const on = side.querySelector('li.on'); if (on) on.scrollIntoView({ block: 'nearest' });
  }
  side.addEventListener('click', e => { const li = e.target.closest('[data-p]'); if (li) { net.select(li.dataset.p); mark(li.dataset.p); } });
  side.addEventListener('keydown', e => { if (e.key === 'Enter' && e.target.dataset.p) e.target.click(); });

  $('#axis-pills').innerHTML = `<button type="button" class="pill" data-ax="" aria-pressed="true">전체</button>` + L.map((a, i) => `<button type="button" class="pill" data-ax="${i}" aria-pressed="false">${esc(a.axis)}</button>`).join('');
  $('#axis-pills').addEventListener('click', e => {
    const b = e.target.closest('[data-ax]'); if (!b) return;
    axis = b.dataset.ax; $$('[data-ax]').forEach(x => x.setAttribute('aria-pressed', x === b));
    net.select(axis === '' ? null : 'ax' + axis); drawSide();
  });
  drawSide();

  /* ---------- 강연 (커버는 YouTube 썸네일 대신 네트워크 패턴) ---------- */
  const T = GUTS.talks;
  $('#talk-n').textContent = T.total; $('#talk-s').textContent = T.summarized;
  $('#talk-grid').innerHTML = T.items.map(t => `
    <article class="card talk"><div class="cover">${Net.cover('talk-' + t.title)}</div>
    <div class="ev">${esc(t.event)}</div><div class="who">${esc(t.who)}</div><h3 style="font-family:var(--sans);font-size:17px;margin-top:4px">${esc(t.title)}</h3></article>`).join('');

  /* ---------- 방법 가이드 데모 ---------- */
  Net.classDemo($('#net-method'), $('#demo-ctl'), 'method-guide', { n: 24, groups: 4, h: 360 });

  /* ---------- 개념 Q&A → 챗봇 ---------- */
  $('#qa-grid').addEventListener('click', e => { const b = e.target.closest('.qbtn'); if (b) G.openChat(b.firstChild.textContent.trim() + '?'); });

  /* ---------- 스포트라이트 형식 ---------- */
  const sn = [{ id: 'm', label: 'Mikami', r: 18, cls: 'sun', big: true, x: 300, y: 170, fixed: true }], sl = [];
  [['p1', '대표 연구 1'], ['p2', '대표 연구 2'], ['p3', '대표 연구 3']].forEach(([id, l]) => { sn.push({ id, label: l, r: 9, cls: 'alt' }); sl.push(['m', id, 110]); });
  sn.push({ id: 'talk', label: '관련 강연', r: 10 }, { id: 'case', label: 'GUTS 사례 1건', r: 10, cls: 'sun' });
  sl.push(['m', 'talk', 120], ['m', 'case', 120], ['p1', 'case', 140], ['talk', 'p2', 120]);
  Net.mount($('#net-spot'), { nodes: sn, links: sl }, { h: 340, charge: 1400, label: '연구자 스포트라이트 구성도' });
}
