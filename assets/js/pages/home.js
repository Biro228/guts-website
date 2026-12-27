/* Home 페이지 동작 — 문구는 index.html, 목록은 data/ 에 있습니다. */
{
  const { $, esc } = G;
  const REDUCE = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const EASE = 'cubic-bezier(.23,1,.32,1)'; /* tokens.css --p-ease-out */
  // 끼어들기 안전한 페이드: 진행 중인 애니메이션을 멈추고 '지금 보이는 투명도'에서 이어 간다(interrupt-ui)
  function fadeFrom(el, o) {
    const running = el.getAnimations();
    const start = running.length ? +getComputedStyle(el).opacity : 0; // 쉬는 중이면 0에서, 도는 중이면 지금 값에서
    running.forEach(a => a.cancel());
    if (start >= .99) return;
    el.animate([{ opacity: start, transform: o.dy && start === 0 ? `translateY(${o.dy}px)` : 'none' }, { opacity: 1, transform: 'none' }], { duration: o.duration * (1 - start), delay: start ? 0 : (o.delay || 0), easing: EASE, fill: 'backwards' });
  }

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
  // 가운데 GUTS 노드: 글자
  const NS = 'http://www.w3.org/2000/svg', hub = net.byId.hub.el;
  const ht = document.createElementNS(NS, 'text'); ht.setAttribute('class', 'hubt'); ht.setAttribute('x', 260); ht.setAttribute('y', 211); ht.setAttribute('text-anchor', 'middle'); ht.textContent = 'GUTS';
  net.svg.append(ht);
  // 가운데 노드를 GUTS 마스코트로 바꾸고, 방문자 노드를 고르거나 올리면 그쪽을 바라봄
  let look = null, hubm = null, KS = 1;
  (window.GutsMascot ? GutsMascot.load() : Promise.reject()).then(m => {
    const [, , W0, H0] = m.vb.split(/\s+/).map(Number), k = 46 / W0; KS = k;
    hubm = document.createElementNS(NS, 'g'); hubm.setAttribute('class', 'hubm'); hubm.setAttribute('aria-hidden', 'true');
    hubm.innerHTML = `<g transform="translate(${260 - W0 * k / 2 + 1} ${205 - H0 * k / 2 - 1}) scale(${k})"><g class="look">${GutsMascot.paths(m)}</g></g>`;
    look = hubm.querySelector('.look');
    ht.setAttribute('class', 'hubl'); ht.setAttribute('y', 205 + 34 + 17); ht.textContent = 'GUTS';
    net.svg.append(hubm); GutsMascot.blink(hubm);
    gaze(picked);
  }).catch(() => {});
  function gaze(id) {
    if (!look) return;
    if (!id || !P[id]) { look.style.transform = ''; return; }
    const dx = P[id][0] - 260, dy = P[id][1] - 205, d = Math.hypot(dx, dy) || 1, flip = dx < -20 ? -1 : 1;
    // 마스코트는 오른쪽을 보고 있음: 왼쪽 방문자면 좌우를 뒤집고, 위·아래로는 살짝 고개를 듦
    look.style.transform = `translate(${dx / d * 7 / KS}px, ${dy / d * 5 / KS}px) scaleX(${flip}) rotate(${Math.max(-16, Math.min(16, dy / d * 16 * flip))}deg)`;
    if (!REDUCE) { hubm.classList.remove('hop'); void hubm.getBBox(); hubm.classList.add('hop'); setTimeout(() => hubm && hubm.classList.remove('hop'), 600); }
  }

  // 방문자 버튼(글자 크기가 모바일에서도 유지되도록 HTML로 겹침)
  GUTS.visitors.forEach(v => {
    const b = document.createElement('button');
    b.className = 'vbtn'; b.type = 'button'; b.dataset.id = v.id; b.textContent = v.title;
    b.style.left = (P[v.id][0] / 520 * 100) + '%'; b.style.top = (P[v.id][1] / 420 * 100) + '%';
    b.setAttribute('aria-pressed', 'false');
    b.addEventListener('click', () => pick(v.id));
    b.addEventListener('mouseenter', () => { if (!picked) { net.highlight(v.id); gaze(v.id); } });
    b.addEventListener('mouseleave', () => { if (!picked) { net.highlight(null); gaze(null); } });
    soc.append(b);
  });
  // 이름표가 그림 밖으로 삐져나오면 안쪽으로 당김(영어처럼 긴 이름, 좁은 화면)
  const fitBtns = () => {
    const box = soc.getBoundingClientRect(), pad = 4;
    soc.querySelectorAll('.vbtn').forEach(b => {
      b.style.marginLeft = '0px';
      const r = b.getBoundingClientRect();
      const dx = Math.max(box.left + pad - r.left, 0) - Math.max(r.right - (box.right - pad), 0);
      if (dx) b.style.marginLeft = dx + 'px';
    });
  };
  requestAnimationFrame(fitBtns); addEventListener('load', fitBtns);
  if (window.ResizeObserver) new ResizeObserver(fitBtns).observe(soc);
  document.fonts && document.fonts.ready.then(fitBtns);

  let picked = null;
  function pick(id, fromUser = true) {
    picked = picked === id ? null : id;
    G.setVisitor(picked);
    net.select(picked); gaze(picked);
    if (fromUser) signal(picked);
    soc.querySelectorAll('.vbtn').forEach(b => b.setAttribute('aria-pressed', b.dataset.id === picked));
    const v = GUTS.visitors.find(x => x.id === picked), box = $('#guide'), L = $('#g-links');
    box.classList.toggle('on', !!v);
    $('#g-title').textContent = v ? v.title : '노드를 하나 골라 보세요';
    $('#g-text').textContent = v ? v.hint : 'GUTS 주변에는 지원자, 교사, 학부생, 연구자, 학교가 이어져 있어요. 고르시면 필요한 정보와 챗봇 질문을 맞춰 드려요.';
    L.hidden = !v;
    if (!REDUCE && fromUser) box.querySelectorAll('#g-title,#g-text,#g-links').forEach((el, i) => fadeFrom(el, { duration: 180, delay: i * 30, dy: 4 }));
    L.innerHTML = v ? '<ul class="g-list">' + v.links.map(([t, u]) => `<li><a href="${u}"${/^https?:/.test(u) ? ' target="_blank" rel="noopener"' : ''}>${esc(t)}</a></li>`).join('') + '</ul><button type="button" class="btn primary sm press" id="g-ask">Ask GUTS에 물어보기</button>' : '';
    if (v) $('#g-ask').addEventListener('click', () => { G.resetChat(); G.openChat(); });
  }

  /* ---------- 첫 화면 효과: 고른 사람에게서 퍼지는 신호 ----------
     노드를 고르면 해바라기색 신호가 그 사람의 연결선을 따라 이웃으로, 한 번 더 그 다음 이웃으로 흐른다.
     관계망 안에서만 움직이고(겹치는 배경 효과 없음), 한 번 흐르고 끝난다. SVG 선 몇 개, 1초 미만. */
  const sigG = document.createElementNS(NS, 'g');
  sigG.setAttribute('class', 'sig'); sigG.setAttribute('aria-hidden', 'true');
  net.svg.insertBefore(sigG, net.svg.children[1]); // 선 위, 노드 아래
  function signal(id) {
    sigG.replaceChildren(); // 다시 고르면 이전 신호는 즉시 정리(끊김 없는 교체)
    const ego = id && net.byId[id]; if (!ego || REDUCE || !Element.prototype.animate) return;
    const seen = new Set([ego]), hops = [[], []];
    net.links.forEach(l => { if (l.s === ego || l.t === ego) { const o = l.s === ego ? l.t : l.s; hops[0].push([ego, o]); seen.add(o); } });
    hops[0].forEach(([, m]) => net.links.forEach(l => {
      if (l.s !== m && l.t !== m) return; const o = l.s === m ? l.t : l.s;
      if (!seen.has(o)) { hops[1].push([m, o]); seen.add(o); }
    }));
    hops.forEach((list, h) => list.forEach(([a, b], i) => {
      const ln = document.createElementNS(NS, 'line');
      ln.setAttribute('x1', a.x); ln.setAttribute('y1', a.y); ln.setAttribute('x2', b.x); ln.setAttribute('y2', b.y);
      ln.setAttribute('pathLength', '1'); if (h) ln.setAttribute('class', 'far');
      sigG.append(ln);
      ln.animate([{ strokeDashoffset: .22 }, { strokeDashoffset: -1 }], { duration: h ? 460 : 520, delay: h ? 300 + i * 18 : i * 24, easing: 'cubic-bezier(.45,0,.2,1)', fill: 'both' })
        .finished.then(() => ln.remove()).catch(() => {});
      if (b.id === 'hub') {
        const ring = document.createElementNS(NS, 'circle');
        ring.setAttribute('cx', b.x); ring.setAttribute('cy', b.y); ring.setAttribute('r', b.r);
        ring.setAttribute('class', 'sig-ring'); ring.style.transformBox = 'fill-box'; ring.style.transformOrigin = 'center';
        sigG.append(ring);
        ring.animate([{ transform: 'scale(1)', opacity: .7 }, { transform: 'scale(1.45)', opacity: 0 }], { duration: 520, delay: (h ? 300 : 0) + 380, easing: EASE, fill: 'both' })
          .finished.then(() => ring.remove()).catch(() => {});
      }
    }));
  }
  // 이전 방문 때 고른 유형 복원
  const saved = G.visitor(); if (saved) pick(saved.id, false);


  /* ---------- 첫 화면 등장 (choreograph) ----------
     제목(주연) → 영문·본문(조연) → 관계망: GUTS에서 바깥으로 선이 그려지고, 선이 닿은 노드와 이름표가 켜짐.
     간격은 점점 줄어든다(균일한 지연 금지). 세션당 한 번, 투명도·변형만 쓰고 클릭은 막지 않는다. */
  (function intro() {
    let seen = false; try { seen = sessionStorage.getItem('guts.intro') === '1'; sessionStorage.setItem('guts.intro', '1'); } catch (e) {}
    if (REDUCE || seen || !Element.prototype.animate) return;
    const rise = (el, delay, dur, dy) => el && el.animate([{ opacity: 0, transform: `translateY(${dy}px)` }, { opacity: 1, transform: 'none' }], { duration: dur, delay, easing: EASE, fill: 'backwards' });
    rise($('.hero h1'), 0, 640, 14);
    rise($('.hero .en'), 90, 560, 10);
    rise($('.hero-copy'), 160, 520, 8);
    rise($('.picker .ask-who'), 220, 420, 0);
    const H = net.byId.hub, dist = n => Math.hypot(n.x - H.x, n.y - H.y);
    const order = net.links.slice().sort((a, b) => Math.max(dist(a.s), dist(a.t)) - Math.max(dist(b.s), dist(b.t)));
    const lit = new Map();
    order.forEach((l, i) => {
      const t = 260 + Math.round(520 * Math.sqrt(i / order.length)); // 줄어드는 간격
      l.el.setAttribute('pathLength', '1');
      l.el.animate([{ strokeDasharray: '1', strokeDashoffset: 1 }, { strokeDasharray: '1', strokeDashoffset: 0 }], { duration: 380, delay: t, easing: EASE, fill: 'backwards' })
        .finished.then(() => l.el.removeAttribute('pathLength')).catch(() => {});
      [l.s, l.t].forEach(n => { const end = t + 300; if (!lit.has(n) || lit.get(n) > end) lit.set(n, end); });
    });
    lit.set(H, 200);
    lit.forEach((t, n) => {
      n.el.style.transformBox = 'fill-box'; n.el.style.transformOrigin = 'center';
      n.el.animate([{ opacity: 0, transform: 'scale(.6)' }, { opacity: 1, transform: 'none' }], { duration: 320, delay: t, easing: EASE, fill: 'backwards' });
      const b = soc.querySelector(`.vbtn[data-id="${n.id}"]`);
      if (b) b.animate([{ opacity: 0, translate: '0 6px' }, { opacity: 1, translate: '0 0' }], { duration: 320, delay: t, easing: EASE, fill: 'backwards' });
    });
    const hubText = net.svg.querySelector('.hubt');
    hubText && hubText.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 300, delay: 260, easing: EASE, fill: 'backwards' });
    rise($('#guide'), 900, 420, 6);
  })();

  /* ---------- 두 갈래: GUTS(모노그램) ↔ 공동 모임 ↔ Internship(마스코트) — 아이콘 판 ---------- */
  Glyph.board($('#net-branches'), {
    w: 600, h: 300, label: 'GUTS와 GUTS Internship이 공동 모임과 세미나로 이어진 그림',
    hint: '아이콘을 눌러 두 갈래가 어디서 만나는지 보세요.',
    items: [
      { id: 'guts', logo: 'monogram-ivory', tone: 'navy', size: 'lg', label: 'GUTS', sub: '대학원 · 현직 교사', tip: 'GUTS — 현직 교사 중심의 대학원 과정. 연구자 트랙과 교사교육자·데이터과학 트랙.', x: 150, y: 140 },
      { id: 'intern', logo: 'mascot', size: 'lg', label: 'GUTS Internship', sub: '학부생', tip: 'GUTS Internship — 학부생 인턴. 사례연구, 대학원 수업 청강, Writing Day.', x: 450, y: 140 },
      { id: 'meet', icon: 'calendar', tone: 'sun', label: 'GUTS Begins · Finale', sub: '학기 초·말 공동 모임', tip: '두 갈래가 함께 여는 학기 초 GUTS Begins와 학기 말 GUTS Finale.', x: 300, y: 140 },
      { id: 'sem', icon: 'seminar', size: 'sm', label: 'Research Seminar', tip: '대학원생과 인턴이 함께 듣는 연구 세미나.', x: 300, y: 32 },
      { id: 'g1', icon: 'chart', size: 'sm', label: '연구자 트랙', tip: '학위논문과 국제학술지 출판을 목표로 하는 트랙.', x: 45, y: 50 },
      { id: 'g2', icon: 'teacher', size: 'sm', label: '교사교육자 트랙', tip: '교사연수·학교 컨설팅·모니터링 시스템 개발을 맡는 트랙.', x: 45, y: 245 },
      { id: 'i1', icon: 'clipboard', size: 'sm', label: '사례연구', tip: '실제 학급의 또래관계를 측정하고 교사에게 리포트를 전하는 사례연구.', x: 555, y: 50 },
      { id: 'i2', icon: 'pen', size: 'sm', label: 'Writing Day', tip: '함께 모여 글을 쓰는 날.', x: 555, y: 245 }
    ],
    links: [['guts', 'meet'], ['intern', 'meet'], ['sem', 'guts'], ['sem', 'intern'], ['guts', 'g1'], ['guts', 'g2'], ['intern', 'i1'], ['intern', 'i2']]
  });

  /* ---------- 지식베이스 카드 + 미리보기 ---------- */
  const T = GUTS.talks, C = GUTS.cases;
  const KB = [
    { id: 'case', num: GUTS.caseStats.total, unit: '건', title: '사례연구 아카이브', desc: '학년·측정 문항·주제별로 찾아보는 학급 또래관계 사례', href: 'cases.html',
      items: C.filter(c => c.ready !== false).slice(-3).reverse().map(c => `${c.level} · ${c.q}`) },
    { id: 'lec', num: T.total, unit: '편', title: '강연 라이브러리', desc: 'WABF 기조강연부터 SIENA 방법론 강의까지, 한국어 요약', href: 'kb.html#talks',
      items: T.items.slice(0, 3).map(t => `${t.sp} · ${t.t} (${t.ev} ${t.yr})`) },
    { id: 'lit', num: GUTS.literature.reduce((n, a) => n + a.papers.length, 0), unit: '편', title: '문헌 지도', desc: '또래 맥락·역동, 괴롭힘, 교사의 역할을 잇는 주제별 핵심 논문', href: 'kb.html#literature',
      items: GUTS.literature.slice(0, 3).map(a => `${a.ko} · ${a.papers[0].id} ${a.papers[0].t}`) }
  ];
  $('#kb-cards').innerHTML = KB.map(k => `
    <li><button type="button" class="kb-row press" data-kb="${k.id}" aria-expanded="false" aria-controls="kb-preview">
      <span class="kb-num">${k.num ? `<span class="big-num">${k.num}<small>${k.unit}</small></span>` : ''}</span>
      <span><span class="kb-t">${esc(k.title)}</span><span class="kb-d muted">${esc(k.desc)}</span></span>
      <span class="go"><span class="go-t">미리보기</span><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg></span>
    </button></li>`).join('');
  let kbOpen = null;
  $('#kb-cards').addEventListener('click', e => {
    const b = e.target.closest('[data-kb]'); if (!b) return;
    kbOpen = kbOpen === b.dataset.kb ? null : b.dataset.kb;
    document.querySelectorAll('[data-kb]').forEach(x => { const on = x.dataset.kb === kbOpen; x.setAttribute('aria-expanded', on); x.querySelector('.go-t').textContent = on ? '접기' : '미리보기'; });
    const k = KB.find(x => x.id === kbOpen), p = $('#kb-preview'), wrap = $('#kb-more');
    wrap.classList.toggle('open', !!k); wrap.setAttribute('aria-hidden', !k);
    if (k && !REDUCE && p.innerHTML) fadeFrom(p, { duration: 160 });
    if (k) p.innerHTML = `<h3>${esc(k.title)} 미리보기</h3><ul class="list-clean">${k.items.map(i => `<li>${esc(i)}</li>`).join('')}</ul><a class="more-link" href="${k.href}">${esc(k.title)} 열기</a>`;
  });

  /* ---------- 소식 3건 ---------- */
  $('#news').innerHTML = GUTS.news.filter(n => n.home).slice(0, 3).map(n => `
    <li><time>${esc(n.date)}</time><div><h3>${esc(n.title)}</h3><p class="muted">${esc(n.desc)}</p></div></li>`).join('');
}
