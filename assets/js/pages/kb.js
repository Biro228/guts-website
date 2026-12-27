/* Knowledge Base 페이지 — 데이터는 data/library.js 의 GUTS.literature / GUTS.litLinks / GUTS.talks / GUTS.cases */
{
  const { $, $$, esc } = G;
  const L = GUTS.literature, T = GUTS.talks.items;
  const scholar = p => 'https://scholar.google.com/scholar?q=' + encodeURIComponent(p.t ? `"${p.t}"` : p.id);
  const talkIdx = url => T.findIndex(t => t.url === url);
  const EV_ICON = { 'WABF': 'mic', '학회 기조강연': 'megaphone', '대학 강연': 'cap', '방법론 강의': 'chart' };
  const ext = Glyph.icon('external', 'ext');
  const N = GUTS.notion || {};
  // 논문 링크: DOI가 있으면 출판사 페이지(doi.org), 없으면 Google Scholar 검색
  const paperUrl = p => p.doi ? 'https://doi.org/' + p.doi : scholar(p);
  const notionA = (u, txt) => u ? `<a class="nt" href="${esc(u)}" target="_blank" rel="noopener">${esc(txt)} <span class="lk">멤버 전용</span><span class="sr">(노션, 새 창)</span></a>` : '';

  /* ---------- 문헌 지도 ---------- */
  const total = L.reduce((n, a) => n + a.papers.length, 0);
  $('#lit-n').textContent = total; $('#ax-n').textContent = L.length;
  // 정돈된 배치: 여섯 축을 육각형 꼭짓점에, 각 축의 문헌은 바깥쪽으로 부채꼴(두 줄)로 펼친다.
  // 축끼리 직접 잇는 선은 없애고, 서로 다른 축 문헌 사이의 관계(litLinks)만 점선으로 그린다.
  const NARROW = $('#net-lit').clientWidth < 520; // 좁은 화면: 이름표가 커지므로 모두 위·아래에 씀
  const W = 600, H = 500, CX = W / 2, CY = H / 2 - 6, nodes = [], links = [];
  L.forEach((a, i) => {
    const ang = -Math.PI / 2 + i / L.length * Math.PI * 2, x = CX + Math.cos(ang) * 172, y = CY + Math.sin(ang) * 148;
    // 축 이름은 언제나 가운데 쪽(문헌 부채꼴의 반대편)에 쓴다
    nodes.push({ id: 'ax' + i, label: a.ko, tip: a.ko + ' · ' + a.axis + ` (${a.papers.length}편)`, r: 15, cls: 'sun hub', big: true, x, y, ax: x, ay: y, ...(Math.abs(Math.cos(ang)) < .2 || NARROW ? { lo: [0, (Math.sin(ang) < 0 ? 1 : -1) * 30] } : { la: Math.cos(ang) > 0 ? 'end' : 'start', lo: [-Math.sign(Math.cos(ang)) * 22, 0] }) });
    const m = a.papers.length, rows = m > 8 ? 3 : 2, per = Math.ceil(m / rows), step = Math.min(24, 120 / Math.max(1, per - 1)) * Math.PI / 180;
    a.papers.forEach((p, k) => {
      const row = k % rows, col = Math.floor(k / rows), cols = Math.ceil((m - row) / rows);
      const t = ang + (col - (cols - 1) / 2) * step + (row === 1 ? step / 2 : 0) * (cols < per ? 0 : 1) * 0, rr = 42 + row * 17;
      const px = Math.max(10, Math.min(W - 10, x + Math.cos(t) * rr)), py = Math.max(10, Math.min(H - 34, y + Math.sin(t) * rr));
      nodes.push({ id: p.id, tip: p.id + (p.about ? ' — ' + p.about : ''), r: p.talk ? 7 : 5.5, cls: 'alt' + (p.talk ? ' talk' : ''), axis: i, x: px, y: py, ax: px, ay: py });
      links.push(['ax' + i, p.id, Math.hypot(px - x, py - y), 'spoke']);
    });
  });
  GUTS.litLinks.forEach(([a, b]) => { const A = nodes.find(n => n.id === a), B = nodes.find(n => n.id === b); if (A && B) links.push([a, b, Math.hypot(A.x - B.x, A.y - B.y), 'x']); });
  const net = Net.mount($('#net-lit'), { nodes, links }, { w: W, h: H, charge: 40, anchor: .14, springBack: true, label: `여섯 축과 핵심 문헌 ${total}편의 관계망`, hint: '굵은 테두리 = 관련 강연 · 점선 = 다른 축과의 관계' });

  const side = $('#lit-side');
  let axis = '', openId = null;
  function drawSide() {
    side.innerHTML = L.map((a, i) => axis !== '' && +axis !== i ? '' : `
      <h3><span class="ic-badge">${Glyph.icon(a.icon)}</span><span>${esc(a.axis)}<small>${esc(a.ko)} · ${a.papers.length}편</small></span></h3>
      <ul>${a.papers.map(p => {
        const on = p.id === openId, ti = p.talk ? talkIdx(p.talk) : -1;
        return `<li class="${on ? 'on' : ''}"><button type="button" class="lit-p" data-p="${esc(p.id)}" aria-expanded="${on}">
          <b>${esc(p.id)}</b>${p.t ? `<span>${esc(p.t)}</span>` : ''}</button>
          ${on ? `<div class="lit-d">
            ${p.v ? `<p class="v">${esc(p.v)}</p>` : ''}
            <p>${p.about ? esc(p.about) : '한 줄 소개는 준비 중입니다.'}</p>
            <p class="lit-a">${p.doi ? `<a href="${paperUrl(p)}" target="_blank" rel="noopener">논문 보기 (DOI)${ext}</a>` : ''}<a href="${scholar(p)}" target="_blank" rel="noopener">Google Scholar${p.doi ? '' : '에서 찾기'}${ext}</a>${ti > -1 ? `<a href="#talk-${ti}" data-talk="${ti}">관련 강연: ${esc(T[ti].sp.split(/[,(]/)[0])}</a>` : ''}</p>
          </div>` : ''}</li>`;
      }).join('')}</ul>`).join('');
  }
  function open(id) {
    openId = openId === id ? null : id;
    const p = nodes.find(n => n.id === id);
    if (p && axis !== '' && +axis !== p.axis) { axis = ''; syncPills(); }
    drawSide(); net.select(openId);
    const on = side.querySelector('li.on'); if (on) on.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
  }
  function pickAxis(i) { axis = axis === String(i) ? '' : String(i); openId = null; syncPills(); drawSide(); net.select(axis === '' ? null : 'ax' + axis); }
  function syncPills() { $$('[data-ax]').forEach(x => x.setAttribute('aria-pressed', x.dataset.ax === axis)); }
  side.addEventListener('click', e => {
    const t = e.target.closest('[data-talk]'); if (t) { e.preventDefault(); showTalk(+t.dataset.talk); return; }
    const b = e.target.closest('[data-p]'); if (b) open(b.dataset.p);
  });
  $('#axis-pills').innerHTML = `<button type="button" class="pill" data-ax="" aria-pressed="true">전체 ${total}</button>` + L.map((a, i) => `<button type="button" class="pill" data-ax="${i}" aria-pressed="false">${esc(a.ko)} ${a.papers.length}</button>`).join('');
  $('#axis-pills').addEventListener('click', e => {
    const b = e.target.closest('[data-ax]'); if (!b) return;
    if (b.dataset.ax === '') { axis = ''; openId = null; syncPills(); drawSide(); net.select(null); } else pickAxis(b.dataset.ax);
  });
  drawSide();

  /* ---------- 강연 라이브러리: 36편 모두 요약 + 유튜브 링크 (썸네일 대신 아이콘) ---------- */
  const order = T.map((t, i) => i).sort((a, b) => (T[b].ev !== '방법론 강의') - (T[a].ev !== '방법론 강의') || T[b].yr - T[a].yr);
  $('#talk-n').textContent = T.length;
  const EV = [...new Set(T.map(t => t.ev))], TOP = [...new Set(T.flatMap(t => t.topics))];
  const pills = (k, list) => `<button type="button" class="pill" data-${k}="" aria-pressed="true">전체</button>` + list.map(v => `<button type="button" class="pill" data-${k}="${esc(v)}" aria-pressed="false">${esc(v)}</button>`).join('');
  $('#talk-ev').innerHTML = pills('ev', EV); $('#talk-top').innerHTML = pills('top', TOP);
  const f = { ev: '', top: '', q: '', all: false }, opened = new Set();
  function drawTalks() {
    const q = f.q.toLowerCase();
    const list = order.filter(i => { const t = T[i]; return (!f.ev || t.ev === f.ev) && (!f.top || t.topics.includes(f.top)) && (!q || [t.t, t.sp, t.about, t.ev, ...t.topics, ...t.methods].join(' ').toLowerCase().includes(q)); });
    const filtered = f.ev || f.top || q, shown = filtered || f.all ? list : list.slice(0, 8);
    $('#talk-count').textContent = filtered ? `${list.length}편` : `전체 ${list.length}편 중 ${shown.length}편`;
    $('#talk-list').innerHTML = shown.length ? shown.map(i => {
      const t = T[i], on = opened.has(i);
      return `<li class="talk${on ? ' open' : ''}" id="talk-${i}">
        <span class="ic-badge${t.ev === 'WABF' ? '' : ' sun'}">${Glyph.icon(EV_ICON[t.ev] || 'play')}</span>
        <div class="talk-main">
          <p class="talk-meta">${esc(t.ev)} ${t.yr}${t.min ? ` · ${t.min}분` : ''}</p>
          <h3>${esc(t.t)}</h3>
          <p class="who">${esc(t.sp)}</p>
          <p class="about">${esc(t.about)}</p>
          <div class="talk-act">
            <button type="button" class="btn sm" data-open="${i}" aria-expanded="${on}" aria-controls="talk-d-${i}">${on ? '접기' : '핵심 3가지'}</button>
            <a class="btn sm primary" href="${esc(t.url)}" target="_blank" rel="noopener">${Glyph.icon('play')}유튜브에서 보기<span class="sr">(새 창)</span></a>
            ${notionA(t.notion, '노션 요약')}
          </div>
          <div class="talk-d" id="talk-d-${i}"${on ? '' : ' hidden'}>
            <ol>${t.pts.map(p => `<li>${esc(p)}</li>`).join('')}</ol>
            ${t.tip ? `<p class="tip"><b>교실에서</b>${esc(t.tip)}</p>` : ''}
            <div>${t.topics.concat(t.methods).map(x => `<span class="tag">${esc(x)}</span>`).join('')}</div>
          </div>
        </div></li>`;
    }).join('') : '<li class="empty">조건에 맞는 강연이 없어요. 필터를 바꿔 보세요.</li>';
    $('#talk-more').hidden = filtered || f.all || list.length <= 8;
  }
  function setPill(k, v) { f[k] = v; $$(`[data-${k}]`).forEach(x => x.setAttribute('aria-pressed', x.dataset[k] === v)); }
  $('#talk-ev').addEventListener('click', e => { const b = e.target.closest('[data-ev]'); if (b) { setPill('ev', b.dataset.ev); drawTalks(); } });
  $('#talk-top').addEventListener('click', e => { const b = e.target.closest('[data-top]'); if (b) { setPill('top', b.dataset.top); drawTalks(); } });
  $('#tq').addEventListener('input', e => { f.q = e.target.value.trim(); drawTalks(); });
  $('#talk-more').addEventListener('click', () => { f.all = true; drawTalks(); });
  $('#talk-list').addEventListener('click', e => {
    const b = e.target.closest('[data-open]'); if (!b) return;
    const i = +b.dataset.open, on = !opened.has(i); on ? opened.add(i) : opened.delete(i);
    const li = b.closest('.talk'); li.classList.toggle('open', on);
    b.setAttribute('aria-expanded', on); b.textContent = on ? '접기' : '핵심 3가지';
    li.querySelector('.talk-d').hidden = !on;
  });
  function showTalk(i) {
    setPill('ev', ''); setPill('top', ''); $('#tq').value = ''; f.q = ''; f.all = true; opened.add(i); drawTalks();
    const li = $('#talk-' + i); li.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'center' });
    li.querySelector('[data-open]').focus({ preventScroll: true });
  }
  drawTalks();
  const m = location.hash.match(/^#talk-(\d+)$/); if (m && T[+m[1]]) showTalk(+m[1]);

  /* ---------- 방법 가이드 데모 ---------- */
  Net.classDemo($('#net-method'), $('#demo-ctl'), 'method-guide', { n: 24, groups: 4, h: 360 });

  /* ---------- 개념 Q&A → 챗봇 ---------- */
  $('#qa-grid').addEventListener('click', e => { const b = e.target.closest('.qbtn'); if (b) G.openChat(b.firstChild.textContent.trim() + '?'); });

  /* ---------- 연구자 스포트라이트: Mikami (아이콘 판) ---------- */
  const all = L.flatMap(a => a.papers), byId = id => all.find(p => p.id === id);
  const SP = ['Mikami et al. (2010)', 'Mikami et al. (2012)', 'Mikami et al. (2013)'].map(byId).filter(Boolean);
  const sTalk = T.findIndex(t => /Colpin/.test(t.sp)), sCase = GUTS.cases.find(c => c.id === 'GC-2025-2-06');
  const items = [
    { id: 'm', icon: 'heart', label: 'Amori Yee Mikami', sub: '또래 배척 · 교사의 실천', tip: '정서·행동 어려움이 있는 학생이 또래에게 배척되는 이유를, 학생 개인이 아니라 학급 맥락과 교사의 실천에서 찾는 연구자.', x: 300, y: 165, size: 'lg', tone: 'sun' },
    ...SP.map((p, i) => ({ id: 'p' + i, icon: 'book', label: p.id.replace(' et al.', ''), tip: p.t + ' — ' + p.about, x: [110, 300, 490][i], y: i === 1 ? 40 : 75, size: 'sm' })),
    { id: 'talk', icon: 'play', label: '관련 강연', sub: T[sTalk] ? 'Colpin 외 (WABF ' + T[sTalk].yr + ')' : '', tip: T[sTalk] ? T[sTalk].t + ' — ' + T[sTalk].about : '', x: 105, y: 285, size: 'md' },
    { id: 'case', logo: 'monogram', label: 'GUTS 사례 1건', sub: sCase ? sCase.level + ' · ' + sCase.sem : '', tip: sCase ? 'GUTS 사례 · ' + sCase.q : '', x: 495, y: 285, size: 'md', tone: 'light' }
  ];
  Glyph.board($('#net-spot'), {
    w: 600, h: 340, items, label: 'Mikami 스포트라이트: 대표 연구 3편, 관련 강연, GUTS 사례',
    links: [['m', 'p0'], ['m', 'p1'], ['m', 'p2'], ['m', 'talk'], ['m', 'case'], ['p1', 'case'], ['talk', 'p1']],
    hint: '아이콘을 누르면 무엇에 대한 연구인지 보여 줍니다.'
  });
  $('#spot-links').innerHTML = SP.map(p => `<li><a href="${paperUrl(p)}" target="_blank" rel="noopener">${esc(p.id)}${ext}</a> <span class="muted">${esc(p.t)}</span></li>`).join('')
    + (sTalk > -1 ? `<li><a href="#talk-${sTalk}" data-talk="${sTalk}">관련 강연 · ${esc(T[sTalk].t)}</a></li>` : '')
    + (sCase ? `<li><a href="cases.html#${sCase.id}">GUTS 사례 · ${esc(sCase.q)}</a></li>` : '');
  $('#spot-links').addEventListener('click', e => { const t = e.target.closest('[data-talk]'); if (t) { e.preventDefault(); showTalk(+t.dataset.talk); } });
}
