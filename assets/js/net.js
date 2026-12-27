/* =========================================================
   net.js — 관계망(소시오그램) 인터랙티브 그림 엔진
   사이트의 모든 "이미지"는 이 파일 하나로 그립니다.

   쓰는 법
     const net = Net.mount(상자요소, { nodes:[...], links:[[a,b],...] }, 옵션)
   노드 필드
     id(필수) label tip r cls('alt'|'sun'|'pale'|'g1'~'g5') x y fixed step group
   옵션
     w,h       그림 좌표계 크기(기본 600×400) — 상자 비율도 이걸로 정해짐
     dist      선 길이(기본 70)   charge 밀어내는 힘(기본 900)
     drift     노드가 살짝 떠다님(기본 false — 장식 움직임이라 4단계에서 끔)
     onPick    노드를 눌렀을 때 실행할 함수(node)
     lock      누른 노드의 강조를 유지(다시 누르면 해제, 기본 true)
     hint      그림 아래 작은 안내 문구
     anchor    자리(ax,ay)로 돌아가는 힘(기본 .02) — 크게 하면 정돈된 배치가 유지됨
     kMax      좁은 화면에서 이름표를 키우는 최대 배율(기본 1.8)
     from      {x,y} — 노드가 이 점에서 퍼져 나오며 자리를 잡음(다시 그릴 때 확대 효과)
     springBack 끌어 놓은 노드가 원래 자리로 돌아감(기본 false: 놓은 자리에 머묾)
   노드 sm:true 작은 이름표, la:'start'|'end' 이름표 정렬, lo:[dx,dy] 이면 이름표를 노드 중심에서 그만큼 옮겨 씀, lp:'top' 이면 이름표를 노드 위에 씀 / 선은 [a,b,길이,class] 로 class를 줄 수 있음
   반환값(net)
     net.highlight(id|null)  net.select(id|null)  net.showUpTo(step)
     net.setGroups(fn)       net.reheat()   net.destroy() (같은 상자에 다시 그리기 전에)
   마우스·손가락: 노드를 잡고 끌어 옮길 수 있고(놓으면 그 자리에서 다시 자리를 잡음),
   노드끼리는 서로 밀어내 겹치지 않으며, 올리면(또는 누르면) 연결된 관계만 강조됩니다.
   포인터가 가까이 와도 노드가 피하지 않습니다.
   prefers-reduced-motion 이면 움직임 없이 정지된 그림으로 그립니다.
   ========================================================= */
(function () {
  const NS = 'http://www.w3.org/2000/svg';
  const REDUCE = matchMedia('(prefers-reduced-motion: reduce)').matches;

  function hash(str) { let h = 2166136261; for (const c of String(str)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; }
  function rng(seed) { let s = hash(seed) || 1; return () => { s ^= s << 13; s ^= s >>> 17; s ^= s << 5; return (s >>> 0) / 4294967296; }; }
  function el(tag, attrs, parent) { const e = document.createElementNS(NS, tag); for (const k in attrs) e.setAttribute(k, attrs[k]); if (parent) parent.appendChild(e); return e; }

  function mount(box, graph, opt) {
    opt = Object.assign({ w: 600, h: 400, dist: 70, charge: 900, drift: false, lock: true, labels: true }, opt || {});
    const W = opt.w, H = opt.h, rand = rng(opt.seed || box.id || 'net');
    box.classList.add('net-box');
    box.style.setProperty('--ratio', W + '/' + H);
    const svg = el('svg', { viewBox: `0 0 ${W} ${H}`, class: 'net', role: 'img', 'aria-label': opt.label || '관계망 그림' }, box);
    // 좁은 화면에서 그림이 줄어들면 이름표도 같이 작아져 읽을 수 없게 된다 → 글자만 거꾸로 키운다(최대 1.8배)
    let k = 1;
    const fit = () => { const bw = box.clientWidth; if (!bw) return; const nk = Math.min(opt.kMax || 1.8, Math.max(1, W / bw)); if (Math.abs(nk - k) > .01) { k = nk; svg.style.setProperty('--k', k.toFixed(3)); if (typeof render === 'function') render(); } };
    const ro = 'ResizeObserver' in window ? new ResizeObserver(fit) : null; if (ro) ro.observe(box);
    const gL = el('g', {}, svg), gN = el('g', {}, svg), gT = el('g', {}, svg);
    const tip = document.createElement('div'); tip.className = 'net-tip'; box.appendChild(tip);
    if (opt.hint) { const h = document.createElement('div'); h.className = 'hint'; h.textContent = opt.hint; box.appendChild(h); }

    const nodes = graph.nodes.map(n => Object.assign({
      x: n.x ?? W / 2 + (rand() - .5) * W * .6,
      y: n.y ?? H / 2 + (rand() - .5) * H * .6, vx: 0, vy: 0, r: 7, on: true
    }, n));
    const byId = {}; nodes.forEach(n => { byId[n.id] = n; n.nb = new Set(); if (n.fixed) { n.fx = n.x; n.fy = n.y; } });
    const links = graph.links.filter(([a, b]) => byId[a] && byId[b]).map(([a, b, len, cls]) => {
      const s = byId[a], t = byId[b]; s.nb.add(t.id); t.nb.add(s.id);
      return { s, t, len: len || opt.dist, el: el('line', cls ? { class: cls } : {}, gL) };
    });
    nodes.forEach(n => {
      n.el = el('circle', { r: n.r, class: 'n ' + (n.cls || '') }, gN);
      n.el.dataset.id = n.id;
      if (n.label && opt.labels) {
        n.tx = el('text', { 'text-anchor': n.la || 'middle', class: n.big ? 'big' : n.sm ? 'sm' : '' }, gT);
        n.tx.textContent = n.label;
      }
    });

    let alpha = 1, raf = 0, visible = false, ptr = null, drag = null, locked = null;

    function tick() {
      let moved = 0;
      const live = nodes.filter(n => n.on);
      for (let i = 0; i < live.length; i++) {
        const a = live[i];
        for (let j = i + 1; j < live.length; j++) {
          const b = live[j]; let dx = b.x - a.x, dy = b.y - a.y, d2 = dx * dx + dy * dy || 1;
          if (d2 > 40000) continue;
          const d = Math.sqrt(d2); dx /= d; dy /= d;
          let f = opt.charge * Math.max(alpha, .3) / d2;
          // 겹침 방지: 두 노드가 (반지름 합 + 여유)보다 가까우면 세게 떼어 놓는다 — 끌고 가는 노드가 다른 노드를 밀고 지나감
          const gap = a.r + b.r + 8; if (d < gap) f += (gap - d) * .5;
          const ka = a === drag || a.fx != null ? 0 : 1, kb = b === drag || b.fx != null ? 0 : 1;
          a.vx -= dx * f * ka; a.vy -= dy * f * ka; b.vx += dx * f * kb; b.vy += dy * f * kb;
        }
      }
      links.forEach(l => {
        if (!l.s.on || !l.t.on) return;
        const dx = l.t.x - l.s.x, dy = l.t.y - l.s.y, d = Math.hypot(dx, dy) || 1, k = (d - l.len) / d * .05 * Math.max(alpha, .3);
        l.s.vx += dx * k; l.s.vy += dy * k; l.t.vx -= dx * k; l.t.vy -= dy * k;
      });
      live.forEach(n => {
        if (n.ax != null) { const ka = n === drag ? 0 : (opt.anchor || .02); n.vx += (n.ax - n.x) * ka; n.vy += (n.ay - n.y) * ka; }
        else { n.vx += (W / 2 - n.x) * .004 * alpha; n.vy += (H / 2 - n.y) * .004 * alpha; }
        if (opt.drift && !REDUCE) { n.vx += (rand() - .5) * .18; n.vy += (rand() - .5) * .18; }
        if (n.fx != null && n !== drag) { n.x = n.fx; n.y = n.fy; n.vx = n.vy = 0; return; }
        if (n === drag) { n.vx = n.vy = 0; return; }
        n.vx *= .8; n.vy *= .8; n.x += n.vx; n.y += n.vy; moved = Math.max(moved, Math.abs(n.vx) + Math.abs(n.vy));
        const p = n.r + 16; n.x = Math.max(p, Math.min(W - p, n.x)); n.y = Math.max(p, Math.min(H - p, n.y));
      });
      alpha = Math.max(alpha * .985, .04);
      return moved;
    }
    // 이름표가 서로 겹치면 덜 중요한 쪽(작은 노드, 뒤에 나온 노드)을 숨긴다. 숨긴 이름은 노드를 누르면 말풍선으로 보인다.
    function declutter() {
      const kept = [];
      nodes.filter(n => n.tx && n.on).sort((a, b) => (b.big ? 1 : 0) - (a.big ? 1 : 0)).forEach(n => {
        const fs = (n.big ? 16 : n.sm ? 12 : 14) * k, w = lw(n), y = ly(n);
        const cx = lx(n), l0 = n.la === 'start' ? cx : n.la === 'end' ? cx - w : cx - w / 2, r = { l: l0, r: l0 + w, t: y - fs, b: y + fs * .25 };
        const hit = kept.some(o => r.l < o.r && o.l < r.r && r.t < o.b && o.t < r.b);
        n.tx.style.display = hit ? 'none' : '';
        if (!hit) kept.push(r);
      });
    }
    const ly = n => n.lo ? n.y + n.lo[1] * k + 5 * k : n.lp === 'top' ? n.y - n.r - 7 * k : n.y + n.r + 16 * k;
    // 이름표가 그림 가장자리 밖으로 나가지 않게 가로 위치를 안쪽으로 당김
    const lw = n => [...(n.tx ? n.tx.textContent : n.label)].reduce((t, c) => t + (/[가-힣]/.test(c) ? 1 : .54), 0) * (n.big ? 16 : n.sm ? 12 : 14) * k;
    const lx = n => {
      const x = n.lo ? n.x + n.lo[0] * k : n.x, w = lw(n), pad = 4;
      const l = n.la === 'start' ? x : n.la === 'end' ? x - w : x - w / 2;
      return x + Math.max(pad - l, 0) - Math.max(l + w - (W - pad), 0);
    };
    function render() {
      links.forEach(l => {
        const show = l.s.on && l.t.on; l.el.style.display = show ? '' : 'none';
        if (show) { l.el.setAttribute('x1', l.s.x.toFixed(1)); l.el.setAttribute('y1', l.s.y.toFixed(1)); l.el.setAttribute('x2', l.t.x.toFixed(1)); l.el.setAttribute('y2', l.t.y.toFixed(1)); }
      });
      nodes.forEach(n => {
        n.el.style.display = n.on ? '' : 'none';
        n.el.setAttribute('cx', n.x.toFixed(1)); n.el.setAttribute('cy', n.y.toFixed(1));
        if (n.tx) { n.tx.style.display = n.on ? '' : 'none'; n.tx.setAttribute('x', lx(n).toFixed(1)); n.tx.setAttribute('y', ly(n).toFixed(1)); }
      });
      declutter();
    }
    // 멈춘 그림은 다시 그리지 않는다(포인터·끌기가 없고 움직임이 거의 없으면 루프 종료)
    function loop() { const m = tick(); render(); const idle = !drag && m < .03; raf = visible && !idle ? requestAnimationFrame(loop) : 0; }
    function start() { if (!raf && !REDUCE) raf = requestAnimationFrame(loop); }
    // 처음부터 자리 잡은 그림을 보여 준다(마운트 때 노드가 튀어 흩어지는 움직임 없음)
    // opt.from:{x,y} 이면 모든 노드가 그 점에서 퍼져 나오며 자리를 잡는다(확대해 들어가는 느낌)
    if (opt.from && !REDUCE) { nodes.forEach(n => { if (n.fx == null) { n.x = opt.from.x + (rand() - .5) * 4; n.y = opt.from.y + (rand() - .5) * 4; } }); alpha = .6; visible = true; }
    else for (let i = 0; i < 260; i++) tick();
    render();
    if (opt.from && !REDUCE) start();

    const io = new IntersectionObserver(es => { visible = es[0].isIntersecting; });
    io.observe(box);

    // ---- 강조 ----
    function highlight(id) {
      svg.querySelectorAll('.hot').forEach(e => e.classList.remove('hot', 'ego'));
      const n = id && byId[id];
      svg.classList.toggle('dim', !!n);
      if (!n) return;
      n.el.classList.add('hot', 'ego'); n.tx && n.tx.classList.add('hot');
      n.nb.forEach(k => { byId[k].el.classList.add('hot'); byId[k].tx && byId[k].tx.classList.add('hot'); });
      links.forEach(l => { if (l.s === n || l.t === n) l.el.classList.add('hot'); });
    }
    function showTip(n) {
      const text = n.tip || n.label; if (!text) return hideTip();
      tip.textContent = text;
      tip.style.left = (n.x / W * 100) + '%'; tip.style.top = ((n.y - n.r) / H * 100) + '%';
      tip.classList.add('show');
    }
    function hideTip() { tip.classList.remove('show'); }

    // ---- 포인터 ----
    function toLocal(e) { const r = svg.getBoundingClientRect(); return { x: (e.clientX - r.left) / r.width * W, y: (e.clientY - r.top) / r.height * H }; }
    svg.addEventListener('pointermove', e => {
      ptr = toLocal(e);
      if (!drag) return;
      const p = drag.r + 4; drag.x = Math.max(p, Math.min(W - p, ptr.x)); drag.y = Math.max(p, Math.min(H - p, ptr.y));
      if (drag.fx != null) { drag.fx = drag.x; drag.fy = drag.y; }
      if (drag.ax != null && !opt.springBack) { drag.ax = drag.x; drag.ay = drag.y; }
      alpha = Math.max(alpha, .5); hideTip();
      if (REDUCE) { for (let i = 0; i < 3; i++) tick(); render(); } else start();
    });
    svg.addEventListener('pointerleave', () => { ptr = null; if (!locked) highlight(null); hideTip(); });
    svg.addEventListener('pointerover', e => { const n = byId[e.target.dataset && e.target.dataset.id]; if (n) { if (!locked) highlight(n.id); showTip(n); } });
    svg.addEventListener('pointerout', e => { if (e.target.dataset && e.target.dataset.id) { if (!locked) highlight(null); hideTip(); } });
    let downAt = null;
    svg.addEventListener('pointerdown', e => {
      const n = byId[e.target.dataset && e.target.dataset.id]; if (!n) return;
      if (n.nodrag) { downAt = { n, x: e.clientX, y: e.clientY }; return; }
      drag = n; downAt = { n, x: e.clientX, y: e.clientY }; svg.setPointerCapture(e.pointerId); e.preventDefault();
      svg.classList.add('dragging');
    });
    const drop = e => {
      const d = downAt; drag = null; downAt = null; svg.classList.remove('dragging');
      if (d && e.type === 'pointerup' && Math.hypot(e.clientX - d.x, e.clientY - d.y) < 6) pick(d.n);
      else start();
    };
    svg.addEventListener('pointerup', drop);
    svg.addEventListener('pointercancel', drop);
    // 손가락으로 노드를 잡았을 때는 화면이 스크롤되지 않게(노드 밖에서는 평소처럼 스크롤)
    svg.addEventListener('touchstart', e => { if (e.target.dataset && byId[e.target.dataset.id] && !byId[e.target.dataset.id].nodrag) e.preventDefault(); }, { passive: false });
    function pick(n) {
      if (opt.lock) { locked = locked === n.id ? null : n.id; highlight(locked); }
      showTip(n);
      opt.onPick && opt.onPick(n, locked === n.id || !opt.lock);
    }

    const api = {
      svg, nodes, byId, links,
      highlight(id) { highlight(id); },
      destroy() { cancelAnimationFrame(raf); raf = 0; visible = false; io.disconnect(); if (ro) ro.disconnect(); svg.remove(); tip.remove(); box.querySelectorAll('.hint').forEach(h => h.remove()); },
      select(id) { locked = id; highlight(id); },
      reheat(a) { alpha = a || .8; start(); },
      showUpTo(step, still) { // still: 자리 잡힌 위치 그대로 켜고 끄기만(물리 계산 없음 — 스크롤 연동용)
        nodes.forEach(n => {
          const was = n.on; n.on = (n.step || 0) <= step;
          if (n.on && !was && !still) { const p = [...n.nb].map(k => byId[k]).find(m => m.on); if (p) { n.x = p.x + (rand() - .5) * 20; n.y = p.y + (rand() - .5) * 20; } }
        });
        if (still) return render();
        alpha = .7; if (REDUCE) { for (let i = 0; i < 200; i++) tick(); } render(); start();
      },
      setGroups(fn) {
        nodes.forEach(n => { n.el.classList.remove('g1', 'g2', 'g3', 'g4', 'g5'); const g = fn(n); if (g) n.el.classList.add(g); });
      }
    };
    return api;
  }

  /* ---------- 학급 관계망 만들기 (가명 코드) ----------
     classroom(seed, {n:학생 수, groups:무리 수, cross:무리 사이 연결 수}) */
  function classroom(seed, o) {
    o = Object.assign({ n: 24, groups: 4, cross: 5, prefix: 'S' }, o || {});
    const r = rng(seed), nodes = [], links = [], seen = new Set();
    const add = (a, b) => { const k = a < b ? a + '|' + b : b + '|' + a; if (a !== b && !seen.has(k)) { seen.add(k); links.push([a, b]); } };
    for (let i = 0; i < o.n; i++) {
      const id = o.prefix + String(i + 1).padStart(2, '0');
      nodes.push({ id, group: i % o.groups, tip: id + ' (가명 코드)', r: 7 });
    }
    for (let g = 0; g < o.groups; g++) {
      const m = nodes.filter(n => n.group === g);
      m.forEach((a, i) => { add(a.id, m[(i + 1) % m.length].id); if (r() < .6) add(a.id, m[Math.floor(r() * m.length)].id); });
    }
    for (let c = 0; c < o.cross; c++) add(nodes[Math.floor(r() * o.n)].id, nodes[Math.floor(r() * o.n)].id);
    return { nodes, links };
  }

  /* ---------- 정적 커버 (카드 썸네일, 가명 소시오그램) ----------
     cover(seed) → SVG 문자열. 카드에 마우스를 올리면 가운데 학생의 관계가 강조됩니다. */
  function cover(seed, o) {
    o = Object.assign({ w: 320, h: 180, n: 13 }, o || {});
    const r = rng(seed), P = [];
    P.push({ x: o.w * (.4 + r() * .2), y: o.h * (.4 + r() * .2) });
    let guard = 0;
    while (P.length < o.n && guard++ < 500) {
      const p = { x: 18 + r() * (o.w - 36), y: 16 + r() * (o.h - 32) };
      if (P.every(q => Math.hypot(q.x - p.x, q.y - p.y) > 34)) P.push(p);
    }
    const E = new Set(), lines = [];
    P.forEach((p, i) => {
      const near = P.map((q, j) => [Math.hypot(q.x - p.x, q.y - p.y), j]).sort((a, b) => a[0] - b[0]).slice(1, i === 0 ? 5 : 3);
      near.forEach(([, j]) => { const k = Math.min(i, j) + '-' + Math.max(i, j); if (!E.has(k)) { E.add(k); lines.push([i, j]); } });
    });
    const nb = new Set(lines.filter(([a, b]) => a === 0 || b === 0).map(([a, b]) => a === 0 ? b : a));
    const ls = lines.map(([a, b]) => `<line ${a === 0 || b === 0 ? 'class="e"' : ''} x1="${P[a].x.toFixed(0)}" y1="${P[a].y.toFixed(0)}" x2="${P[b].x.toFixed(0)}" y2="${P[b].y.toFixed(0)}"/>`).join('');
    const cs = P.map((p, i) => `<circle ${i === 0 ? 'class="ego"' : nb.has(i) ? 'class="nb"' : ''} cx="${p.x.toFixed(0)}" cy="${p.y.toFixed(0)}" r="${i === 0 ? 8 : 5}"/>`).join('');
    return `<svg class="cover" viewBox="0 0 ${o.w} ${o.h}" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${ls}${cs}</svg>`;
  }


  /* ---------- 학급 소시오그램 데모 ----------
     classDemo(그림상자, 버튼상자, seed) — 버튼: 그대로 / 인기(많이 지명받음) / 클릭(무리) / 다리 학생 */
  function classDemo(box, ctl, seed, o) {
    o = Object.assign({ n: 24, groups: 4 }, o || {});
    const g = classroom(seed, o);
    const deg = {}; g.links.forEach(([a, b]) => { deg[a] = (deg[a] || 0) + 1; deg[b] = (deg[b] || 0) + 1; });
    const grp = {}; g.nodes.forEach(n => grp[n.id] = n.group);
    const bridge = new Set(); g.links.forEach(([a, b]) => { if (grp[a] !== grp[b]) { bridge.add(a); bridge.add(b); } });
    g.nodes.forEach(n => n.tip = `${n.id} (가명 코드) · 지명 ${deg[n.id] || 0}회`);
    const net = mount(box, g, Object.assign({ label: '가명 코드로 표시한 학급 소시오그램 예시', hint: '가명 코드 예시 데이터' }, o));
    const top = Object.entries(deg).sort((a, b) => b[1] - a[1]).slice(0, 4).map(x => x[0]);
    const modes = {
      none: ['그대로', () => null, '노드를 눌러 한 학생의 관계만 보세요.'],
      pop: ['인기', n => top.includes(n.id) ? 'g1' : null, '가장 많이 지명받은 학생 4명이 해바라기색입니다.'],
      clique: ['클릭(무리)', n => ['g1', 'g2', 'g3', 'g4'][n.group], '긍정 지명(친한 친구)만으로 찾은 무리를 색으로 나눴습니다.'],
      bridge: ['다리 학생', n => bridge.has(n.id) ? 'g1' : null, '다른 무리와 이어진 학생입니다.']
    };
    if (ctl) {
      ctl.innerHTML = Object.entries(modes).map(([k, m]) => `<button type="button" class="pill" data-m="${k}">${m[0]}</button>`).join('') + '<p class="small" style="flex-basis:100%;margin:6px 0 0" aria-live="polite"></p>';
      const set = k => { net.setGroups(modes[k][1]); ctl.querySelectorAll('[data-m]').forEach(b => b.setAttribute('aria-pressed', b.dataset.m === k)); ctl.querySelector('p').textContent = modes[k][2]; };
      ctl.addEventListener('click', e => { const b = e.target.closest('[data-m]'); if (b) set(b.dataset.m); });
      set('none');
    }
    return net;
  }

  window.Net = { mount, classroom, classDemo, cover, rng, hash };
})();
