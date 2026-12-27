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
  /* 문헌 지도: 처음엔 여섯 축만 보이고(크기 = 문헌 수, 선 굵기 = 축 사이 관계 수),
     축을 누르면 그 축으로 확대해 들어가 그 축의 문헌과 다른 축으로 이어지는 관계를 보여 준다. */
  const box = $('#net-lit'), NARROW = box.clientWidth < 520, W = 600, H = 500;
  const axisOf = {}; L.forEach((a, i) => a.papers.forEach(p => { axisOf[p.id] = i; }));
  const short = id => { const m = id.match(/^(.*?)\s*\((\d{4})/); if (!m) return id; const au = m[1].includes(',') || (NARROW && m[1].includes('&')) ? m[1].split(/,| &/)[0] + ' et al.' : m[1]; return au + ' ' + m[2]; };
  const crumb = document.createElement('div'); crumb.className = 'lit-crumb'; box.closest('.lit').before(crumb);
  let net = null, view = -1;
  // 너무 가지런하지 않게: 이름마다 정해진 작은 흔들림(새로고침해도 같은 자리)
  const jit = (id, amp) => { let h = 2166136261; for (const c of String(id)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return ((h >>> 0) / 4294967296 - .5) * 2 * amp; };
  const hexPos = i => { const ang = -Math.PI / 2 + i / L.length * Math.PI * 2 + jit('a' + i, .13), rr = 1 + jit('r' + i, .09); return { ang, x: W / 2 + Math.cos(ang) * 190 * rr, y: H / 2 - 14 + Math.sin(ang) * 150 * rr }; };
  const REDUCE = matchMedia('(prefers-reduced-motion: reduce)').matches;
  // 확대·축소 전환: 이전 그림은 origin을 향해 커지며(또는 작아지며) 사라지고, 새 그림은 반대로 들어온다
  function swap(build, origin, dir) {
    const old = net && !REDUCE ? net.svg.cloneNode(true) : null;
    build();
    if (!old) return;
    const o = `${origin.x / W * 100}% ${origin.y / H * 100}%`, big = 'scale(2.8)', small = 'scale(.36)', t = { duration: 560, easing: 'cubic-bezier(.22,.7,.2,1)' };
    old.setAttribute('aria-hidden', 'true'); old.style.cssText = `position:absolute;left:0;top:0;width:100%;height:100%;pointer-events:none;transform-origin:${o}`;
    box.appendChild(old); box.style.overflow = 'hidden'; net.svg.style.transformOrigin = o;
    old.animate([{ transform: 'none', opacity: 1 }, { transform: dir === 'in' ? big : small, opacity: 0 }], t).onfinish = () => { old.remove(); box.style.overflow = ''; };
    net.svg.animate([{ transform: dir === 'in' ? small : big, opacity: 0 }, { transform: 'none', opacity: 1 }], t);
  }
  function goAxis(j) { // 지금 그림에서 그 축이 있는 자리를 중심으로 확대
    if (view === j) return;
    const n = net && net.byId['ax' + j], c = n ? { x: n.x, y: n.y } : { x: W / 2, y: H / 2 };
    swap(() => focus(j), c, 'in');
  }
  function overview() {
    view = -1; if (net) net.destroy();
    const nodes = L.map((a, i) => { const { ang, x, y } = hexPos(i), up = Math.sin(ang) < -.3;
      return { id: 'ax' + i, label: `${a.ko} ${a.papers.length}`, tip: `${a.axis} — 눌러서 이 축의 문헌 ${a.papers.length}편 보기`, r: 16 + a.papers.length * 1.1, cls: 'sun', big: true, x, y, ax: x, ay: y, lp: up ? 'top' : undefined, nodrag: false }; });
    const cnt = {}; GUTS.litLinks.forEach(([a, b]) => { const A = axisOf[a], B = axisOf[b]; if (A == null || B == null || A === B) return; const k = Math.min(A, B) + '-' + Math.max(A, B); cnt[k] = (cnt[k] || 0) + 1; });
    const links = Object.entries(cnt).map(([k, c]) => { const [a, b] = k.split('-'); return ['ax' + a, 'ax' + b, Math.hypot(nodes[a].x - nodes[b].x, nodes[a].y - nodes[b].y), 'ax' + (c > 1 ? ' w2' : '')]; });
    net = Net.mount(box, { nodes, links }, { w: W, h: H, charge: 60, anchor: .14, springBack: true, lock: false, kMax: 1.35, label: `문헌 지도: 여섯 축과 축 사이의 관계`, hint: '축을 누르면 그 축으로 확대 · 선 = 축 사이 문헌 관계', onPick: n => setAxis(+n.id.slice(2)) });
    crumb.innerHTML = `<span>여섯 축 · 핵심 문헌 <b>${total}</b>편</span>`;
  }
  function focus(i) {
    if (view === i) return; const prev = view; view = i;
    const a = L[i], CX = W / 2, CY = H / 2 + 12, nodes = [], links = [], seen = new Set();
    nodes.push({ id: 'ax' + i, label: a.ko, tip: a.axis, r: 22, cls: 'sun', big: true, x: CX, y: CY, ax: CX, ay: CY, lo: [0, 40] });
    const m = a.papers.length;
    a.papers.forEach((p, k) => {
      const t = -Math.PI / 2 + k / m * Math.PI * 2 + jit(p.id, .09), c = Math.cos(t), sn = Math.sin(t), rr = 1 + jit(p.id + 'r', .13), x = CX + c * (NARROW ? 85 : 100) * rr, y = CY + sn * 160 * rr;
      const side = Math.abs(c) > .25;
      nodes.push({ id: p.id, label: short(p.id), sm: true, tip: p.id + (p.about ? ' — ' + p.about : ''), r: p.talk ? 8 : 6.5, cls: 'alt' + (p.talk ? ' talk' : ''), x, y, ax: x, ay: y,
        ...(side ? { la: c > 0 ? 'start' : 'end', lo: [c > 0 ? 12 : -12, 0] } : sn < 0 ? { lp: 'top' } : {}) });
      links.push(['ax' + i, p.id, 0, 'spoke']);
    });
    // 다른 다섯 축은 위쪽 띠에 작게 — 이 축 문헌과 이어진 관계가 있으면 점선
    const others = L.map((o, j) => j).filter(j => j !== i);
    others.forEach((j, q) => { const x = 60 + q * (W - 120) / (others.length - 1) + jit('b' + j, 14), y = 26 + jit('c' + j, 6);
      nodes.push({ id: 'ax' + j, label: L[j].ko, sm: true, tip: `${L[j].axis} — 눌러서 이 축으로 이동`, r: 9, cls: 'sun dim', x, y, ax: x, ay: y, fixed: true, nodrag: true }); });
    GUTS.litLinks.forEach(([pa, pb]) => {
      const A = axisOf[pa], B = axisOf[pb]; if (A !== i && B !== i) return;
      if (A === i && B === i) links.push([pa, pb, 0, 'co']);
      else { const mine = A === i ? pa : pb, other = A === i ? B : A, k = mine + other; if (!seen.has(k)) { seen.add(k); links.push([mine, 'ax' + other, 0, 'x']); } }
    });
    const by = Object.fromEntries(nodes.map(n => [n.id, n])); links.forEach(l => { l[2] = Math.hypot(by[l[0]].x - by[l[1]].x, by[l[0]].y - by[l[1]].y); });
    if (net) net.destroy();
    net = Net.mount(box, { nodes, links }, { w: W, h: H, charge: 30, anchor: .16, springBack: true, kMax: NARROW ? 1.3 : 1.8,
      label: `${a.ko} 축의 문헌 ${m}편 관계망`, hint: '가운데 축을 다시 누르면 축소 · 실선 = 같은 축 관계 · 점선 = 다른 축',
      onPick: n => { if (n.id.startsWith('ax')) { const j = +n.id.slice(2); if (j !== i) setAxis(j); else setAxis(''); } else open(n.id, true); } });
    crumb.innerHTML = `<span><b>${esc(a.ko)}</b> · ${esc(a.axis)} · ${m}편 — 가운데 축을 다시 누르면 여섯 축으로 돌아갑니다</span>`;
    if (openId && axisOf[openId] === i) net.select(openId);
  }
  function setAxis(v) {
    axis = v === '' ? '' : String(v); openId = null; syncPills(); drawSide();
    if (axis === '') { if (view >= 0) { const c = hexPos(view); swap(overview, c, 'out'); } else overview(); } else goAxis(+axis);
  }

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
  function open(id, fromNet) {
    openId = openId === id ? null : id;
    const ai = axisOf[id];
    if (openId && ai != null && view !== ai) { axis = String(ai); syncPills(); goAxis(ai); }
    drawSide(); if (view >= 0) net.select(openId);
    if (fromNet) return;
    const on = side.querySelector('li.on'); if (on) on.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
  }
  function pickAxis(i) { setAxis(axis === String(i) ? '' : i); }
  function syncPills() { $$('[data-ax]').forEach(x => x.setAttribute('aria-pressed', x.dataset.ax === axis)); }
  side.addEventListener('click', e => {
    const t = e.target.closest('[data-talk]'); if (t) { e.preventDefault(); showTalk(+t.dataset.talk); return; }
    const b = e.target.closest('[data-p]'); if (b) open(b.dataset.p);
  });
  $('#axis-pills').innerHTML = `<button type="button" class="pill" data-ax="" aria-pressed="true">전체 ${total}</button>` + L.map((a, i) => `<button type="button" class="pill" data-ax="${i}" aria-pressed="false">${esc(a.ko)} ${a.papers.length}</button>`).join('');
  $('#axis-pills').addEventListener('click', e => {
    const b = e.target.closest('[data-ax]'); if (!b) return;
    if (b.dataset.ax === '') setAxis(''); else pickAxis(b.dataset.ax);
  });
  drawSide(); overview();

  /* ---------- 강연 라이브러리: 36편 모두 요약 + 유튜브 링크 (썸네일 대신 아이콘) ---------- */
  const order = T.map((t, i) => i).sort((a, b) => (T[b].ev !== '방법론 강의') - (T[a].ev !== '방법론 강의') || T[b].yr - T[a].yr);
  $('#talk-n').textContent = T.length;
  const EV = [...new Set(T.map(t => t.ev))], TOP = [...new Set(T.flatMap(t => t.topics))];
  const pills = (k, list) => `<button type="button" class="pill" data-${k}="" aria-pressed="true">전체</button>` + list.map(v => `<button type="button" class="pill" data-${k}="${esc(v)}" aria-pressed="false">${esc(v)}</button>`).join('');
  $('#talk-ev').innerHTML = pills('ev', EV); $('#talk-top').innerHTML = pills('top', TOP);
  const f = { ev: '', top: '', q: '', all: false }, opened = new Set();
  function drawTalks() {
    const q = f.q.toLowerCase();
    const list = order.filter(i => { const t = T[i]; return (!f.ev || t.ev === f.ev) && (!f.top || t.topics.includes(f.top)) && (!q || [t.t, t.sp, t.about, t.ev, ...t.topics, ...t.methods].map(x => x + ' ' + I18N.t(x || '')).join(' ').toLowerCase().includes(q)); });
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
