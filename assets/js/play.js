/* =========================================================
   play.js — 사용자의 움직임에 반응하는 작은 애니메이션 모음
   (빌드 도구 없음, site.js 다음에 불러옴)
   - GUTS 로고: 헤더 로고는 처음 들어올 때 한 번 펼쳐지고, 올리면 인사하듯 흔들림
   - GUTS 마스코트(.guts-buddy, 하단): 보이면 선으로 그려지고, 포인터 쪽으로 고개를 돌리며,
     누르면 깡총 뛰면서 작은 관계망(노드와 선)이 퍼져 나감
   - 카드(.card): 포인터를 따라 은은한 빛이 움직이고, 누를 수 있는 카드는 살짝 기울기까지 함
   - 숫자([data-count]): 화면에 보일 때 0부터 세어 올라감
   - 움직이는 아이콘(.ai): 올리거나 누르면 통통 튐
   - 주요 버튼(.btn.primary): 포인터를 살짝 따라옴
   - 스크롤: 위쪽 진행 막대, 헤더(내릴 때 숨고 올릴 때 나타남), 내용이 들어오며 나타남, 목차의 현재 위치 강조, 맨 위로 버튼
   - 포인터: 네이비 영역에 은은한 빛, 관계망은 포인터 근처 노드가 밝아짐(노드는 움직이지 않음)
   - 방문자: 다시 온 사람에게 시간대 인사 + 지난번 보던 쪽 '이어 보기', 고른 방문자 유형에 맞는 메뉴에 추천 점,
     한동안 아무 동작이 없으면 Ask GUTS 버튼이 한 번 손짓
   prefers-reduced-motion 이면 모두 멈춘 상태로 둠(숫자는 바로 최종값, 마스코트는 그려진 채)
   ========================================================= */
(function () {
  const REDUCE = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const FINE = matchMedia('(hover: hover) and (pointer: fine)').matches;
  const NS = 'http://www.w3.org/2000/svg';
  const seen = (el, fn, opt) => { const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { fn(e.target); io.unobserve(e.target); } }), opt || { threshold: .35 }); io.observe(el); };

  /* ---------- 헤더 로고 ---------- */
  const logo = document.querySelector('.site-header .logo');
  if (logo && !REDUCE) {
    if (!sessionStorage.getItem('guts-logo-intro')) { logo.classList.add('intro'); sessionStorage.setItem('guts-logo-intro', '1'); }
    const hi = () => { logo.classList.remove('hi'); void logo.offsetWidth; logo.classList.add('hi'); };
    logo.addEventListener('pointerenter', hi); logo.addEventListener('focus', hi);
  }


  /* ---------- GUTS 마스코트 공용: 눈을 따로 떼어 내 가끔 깜빡이게 ----------
     원본 SVG는 경로 하나라서, 하위 경로 중 작은 점 두 개(눈)를 찾아 따로 그림 */
  const Mascot = window.GutsMascot = {
    p: null,
    load() {
      return this.p || (this.p = fetch('assets/logos/GUTS-icon-mascot.svg').then(r => r.text()).then(t => {
        const vb = (t.match(/viewBox="([^"]+)"/) || [])[1] || '0 0 293.7 276.3', d = (t.match(/ d="([^"]+)"/) || [])[1];
        if (!d) throw new Error('no path');
        const parts = d.split(/(?=M)/), tmp = document.createElementNS(NS, 'svg');
        tmp.setAttribute('viewBox', vb); tmp.style.cssText = 'position:absolute;width:0;height:0;overflow:hidden'; document.body.appendChild(tmp);
        const box = parts.map(q => { const e = document.createElementNS(NS, 'path'); e.setAttribute('d', q); tmp.appendChild(e); const r = e.getBBox(); return r; });
        tmp.remove();
        const eye = box.map(r => r.width > 6 && r.width < 24 && r.height > 6 && r.height < 26 && Math.abs(r.width - r.height) < 6);
        return { vb, body: parts.filter((q, i) => !eye[i]).join(''), eyes: parts.filter((q, i) => eye[i]) };
      }));
    },
    paths(m) { return `<path class="m-body" fill-rule="evenodd" d="${m.body}"/>` + m.eyes.map(e => `<path class="m-eye" d="${e}"/>`).join(''); },
    svg(m, cls) { return `<svg viewBox="${m.vb}" class="${cls || ''}" fill="currentColor" aria-hidden="true" focusable="false">${this.paths(m)}</svg>`; },
    // el 안의 .m-eye 를 2.5~7초마다 깜빡임(가끔 두 번)
    blink(el) {
      if (REDUCE || !el || el.dataset.blink) return; el.dataset.blink = '1';
      const once = () => { el.classList.remove('blink'); void el.getBoundingClientRect(); el.classList.add('blink'); setTimeout(() => el.classList.remove('blink'), 200); };
      const next = () => setTimeout(() => { if (!document.hidden && el.isConnected) { once(); if (Math.random() < .25) setTimeout(once, 280); } if (el.isConnected) next(); }, 2500 + Math.random() * 4500);
      next();
    }
  };
  // Ask GUTS 버튼·창의 마스코트 그림도 깜빡이는 그림으로 바꿈
  Mascot.load().then(m => {
    document.querySelectorAll('.ask .ico img').forEach(img => { const w = img.getAttribute('width') || ''; const sp = document.createElement('span'); sp.className = 'm-ico'; sp.innerHTML = Mascot.svg(m); img.replaceWith(sp); Mascot.blink(sp); });
  }).catch(() => {});

  /* ---------- GUTS 마스코트 ---------- */
  document.querySelectorAll('.guts-buddy').forEach(async btn => {
    let m; try { m = await Mascot.load(); } catch (e) { return; }
    btn.innerHTML = `<span class="gb-body">${Mascot.svg(m)}</span>`;
    const svg = btn.querySelector('svg'), path = svg && svg.querySelector('.m-body'), body = btn.querySelector('.gb-body');
    if (!svg || !path) return;
    Mascot.blink(btn);
    svg.setAttribute('aria-hidden', 'true'); svg.setAttribute('focusable', 'false');
    // 1) 보이면 선으로 그려진 뒤 채워짐
    if (!REDUCE) {
      svg.querySelectorAll('path').forEach(q => q.style.setProperty('--len', Math.ceil(q.getTotalLength())));
      btn.classList.add('ready');
      seen(btn, () => btn.classList.add('drawn'), { threshold: .6 });
      // 다 그려지면 그리기용 스타일을 걷어 냄(그래야 깜빡임 애니메이션이 채움을 덮지 않음)
      path.addEventListener('animationend', e => { if (e.animationName === 'gb-draw') btn.classList.remove('ready', 'drawn'); });
    }
    // 2) 포인터 쪽으로 고개 돌리기
    if (!REDUCE && FINE) {
      let raf = 0, tx = 0, ty = 0;
      addEventListener('pointermove', e => {
        const r = btn.getBoundingClientRect(); if (r.bottom < 0 || r.top > innerHeight) return;
        const dx = e.clientX - (r.left + r.width / 2), dy = e.clientY - (r.top + r.height / 2), d = Math.hypot(dx, dy) || 1;
        const f = Math.min(1, 420 / d);
        tx = Math.max(-14, Math.min(14, dx / d * 14 * f)); ty = Math.max(-10, Math.min(10, dy / d * 10 * f));
        if (!raf) raf = requestAnimationFrame(() => { raf = 0; body.style.setProperty('--tilt', (tx * .9).toFixed(1) + 'deg'); body.style.setProperty('--lx', (tx * .25).toFixed(1) + 'px'); body.style.setProperty('--ly', (ty * .25).toFixed(1) + 'px'); });
      }, { passive: true });
    }
    // 3) 누르면 깡총 + 작은 관계망이 퍼짐
    btn.addEventListener('click', () => {
      if (REDUCE) return;
      btn.classList.remove('hop'); void btn.offsetWidth; btn.classList.add('hop');
      burst(btn);
    });
  });
  function burst(host) {
    const s = document.createElementNS(NS, 'svg'); s.setAttribute('class', 'gb-burst'); s.setAttribute('viewBox', '-100 -100 200 200'); s.setAttribute('aria-hidden', 'true');
    const n = 6, off = Math.random() * Math.PI, pts = [];
    for (let i = 0; i < n; i++) { const a = off + i / n * Math.PI * 2, r = 62 + Math.random() * 26; pts.push([Math.cos(a) * r, Math.sin(a) * r]); }
    let html = '';
    pts.forEach(([x, y], i) => {
      const [x2, y2] = pts[(i + 1) % n];
      html += `<line x1="0" y1="0" x2="${x.toFixed(1)}" y2="${y.toFixed(1)}" style="--d:${i * 30}ms"/>`;
      if (i % 2 === 0) html += `<line class="tie" x1="${x.toFixed(1)}" y1="${y.toFixed(1)}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}" style="--d:${200 + i * 30}ms"/>`;
    });
    pts.forEach(([x, y], i) => { html += `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${i % 3 ? 5 : 7}" class="${i % 3 ? '' : 'sun'}" style="--d:${i * 30}ms"/>`; });
    s.innerHTML = html; host.appendChild(s);
    setTimeout(() => s.remove(), 1400);
  }

  /* ---------- 카드: 기울기 + 따라오는 빛 ---------- */
  if (FINE && !REDUCE) {
    document.addEventListener('pointermove', e => {
      const c = e.target.closest && e.target.closest('.card'); if (!c) return; const act = c.matches('a, button');
      const r = c.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
      c.classList.add('tilt');
      c.style.setProperty('--mx', (x * 100).toFixed(1) + '%'); c.style.setProperty('--my', (y * 100).toFixed(1) + '%');
      if (act) { c.style.setProperty('--ry', ((x - .5) * 6).toFixed(2) + 'deg'); c.style.setProperty('--rx', ((.5 - y) * 6).toFixed(2) + 'deg'); }
    }, { passive: true });
    document.addEventListener('pointerout', e => {
      const c = e.target.closest && e.target.closest('.card.tilt'); if (!c || c.contains(e.relatedTarget)) return;
      c.classList.remove('tilt'); c.style.removeProperty('--rx'); c.style.removeProperty('--ry');
    });
  }

  /* ---------- 숫자 세어 올리기 ---------- */
  document.querySelectorAll('[data-count]').forEach(el => {
    const to = +el.dataset.count; if (!isFinite(to) || REDUCE) return;
    el.textContent = '0';
    seen(el, () => {
      const t0 = performance.now(), dur = 1100;
      const step = t => { const p = Math.min(1, (t - t0) / dur), e = 1 - Math.pow(1 - p, 3); el.textContent = Math.round(to * e); if (p < 1) requestAnimationFrame(step); };
      requestAnimationFrame(step);
    }, { threshold: .6 });
  });

  /* ---------- 아이콘 톡 치기 ---------- */
  const poke = ai => { if (REDUCE || !ai) return; ai.classList.remove('poke'); void ai.offsetWidth; ai.classList.add('poke'); };
  document.addEventListener('pointerover', e => {
    const h = e.target.closest && e.target.closest('h1, h2, h3, .card'); if (!h || h.contains(e.relatedTarget)) return;
    poke(h.querySelector('.ai'));
  });
  document.addEventListener('click', e => { const ai = e.target.closest && e.target.closest('.ai'); if (ai) poke(ai); });
  document.addEventListener('animationend', e => { if (e.animationName === 'ai-poke') e.target.closest('.ai').classList.remove('poke'); });

  /* ---------- 주요 버튼: 포인터를 살짝 따라옴 ---------- */
  if (FINE && !REDUCE) {
    document.querySelectorAll('.btn.primary').forEach(b => {
      b.classList.add('magnet');
      b.addEventListener('pointermove', e => { const r = b.getBoundingClientRect(); b.style.setProperty('--bx', ((e.clientX - r.left - r.width / 2) * .18).toFixed(1) + 'px'); b.style.setProperty('--by', ((e.clientY - r.top - r.height / 2) * .28).toFixed(1) + 'px'); });
      b.addEventListener('pointerleave', () => { b.style.setProperty('--bx', '0px'); b.style.setProperty('--by', '0px'); });
    });
  }

  /* =================== 스크롤에 반응 =================== */
  const header = document.querySelector('.site-header');
  const bar = document.createElement('div'); bar.className = 'scroll-bar'; bar.setAttribute('aria-hidden', 'true'); document.body.appendChild(bar);
  const top = document.createElement('button'); top.type = 'button'; top.className = 'to-top'; top.setAttribute('aria-label', document.documentElement.lang === 'en' ? 'Back to top' : '맨 위로');
  top.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 14l6-6 6 6"/></svg>'; document.body.appendChild(top);
  top.addEventListener('click', () => { scrollTo({ top: 0, behavior: REDUCE ? 'auto' : 'smooth' }); (header && header.querySelector('a, button') || document.body).focus({ preventScroll: true }); });
  let lastY = scrollY, ticking = false;
  const onScroll = () => {
    ticking = false;
    const y = scrollY, max = document.documentElement.scrollHeight - innerHeight;
    bar.style.transform = `scaleX(${max > 0 ? Math.min(1, y / max) : 0})`;
    if (header) {
      header.classList.toggle('scrolled', y > 8);
      const open = header.querySelector('[aria-expanded="true"]');
      if (!open && !REDUCE) header.classList.toggle('tuck', y > 320 && y > lastY + 4 ? true : y < lastY - 4 ? false : header.classList.contains('tuck'));
      if (y < 320) header.classList.remove('tuck');
    }
    top.classList.toggle('show', y > innerHeight * 1.4);
    lastY = y;
  };
  addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });
  if (header) header.addEventListener('focusin', () => header.classList.remove('tuck'));
  onScroll();

  // 내용이 화면에 들어올 때 살짝 떠오르며 나타남(같은 줄의 형제는 차례로)
  if (!REDUCE && 'IntersectionObserver' in window) {
    const targets = document.querySelectorAll('main .section-head, main .card, main .stat, main .grid > *, main .steps > li, main .lit, main .net-box:not(.page-hero .net-box)');
    const io = new IntersectionObserver(es => es.forEach(e => { if (!e.isIntersecting) return; e.target.classList.add('in'); io.unobserve(e.target); }), { rootMargin: '0px 0px -8% 0px' });
    const done = new Set();
    targets.forEach(el => {
      if (done.has(el) || el.closest('.page-hero, dialog, .ask')) return; done.add(el);
      const r = el.getBoundingClientRect(); if (r.top < innerHeight * .9) return; // 처음 화면에 이미 보이는 것은 건드리지 않음
      const sib = [...el.parentElement.children].filter(c => done.has(c)).indexOf(el);
      el.classList.add('rv'); el.style.setProperty('--rv-d', Math.min(sib, 6) * 70 + 'ms'); io.observe(el);
    });
  }

  // 쪽 안 목차(.toc): 지금 보고 있는 부분을 강조
  document.querySelectorAll('.toc').forEach(toc => {
    const links = [...toc.querySelectorAll('a[href^="#"]')], secs = links.map(a => document.querySelector(a.getAttribute('href'))).filter(Boolean);
    if (!secs.length) return;
    const io = new IntersectionObserver(() => {
      let cur = secs[0]; secs.forEach(s => { if (s.getBoundingClientRect().top < innerHeight * .35) cur = s; });
      links.forEach(a => a.toggleAttribute('aria-current', a.getAttribute('href') === '#' + cur.id));
    }, { threshold: [0, .25, .5, 1] });
    secs.forEach(s => io.observe(s));
  });

  /* =================== 포인터에 반응 =================== */
  if (FINE && !REDUCE) {
    // 네이비 영역: 포인터를 따라 은은한 빛
    document.addEventListener('pointermove', e => {
      const b = e.target.closest && e.target.closest('.band.navy, .site-footer'); if (!b) return;
      const r = b.getBoundingClientRect(); b.classList.add('glow');
      b.style.setProperty('--gx', (e.clientX - r.left) + 'px'); b.style.setProperty('--gy', (e.clientY - r.top) + 'px');
    }, { passive: true });
    document.addEventListener('pointerout', e => { const b = e.target.closest && e.target.closest('.band.navy.glow, .site-footer.glow'); if (b && !b.contains(e.relatedTarget)) b.classList.remove('glow'); });
    // 관계망: 포인터 근처 노드가 밝아짐
    let netRaf = 0;
    document.addEventListener('pointermove', e => {
      const svg = e.target.closest && e.target.closest('svg.net'); 
      if (!svg) { document.querySelectorAll('svg.net circle.near').forEach(c => c.classList.remove('near')); return; }
      if (netRaf) return;
      netRaf = requestAnimationFrame(() => {
        netRaf = 0; const m = svg.getScreenCTM(); if (!m) return;
        const pt = new DOMPoint(e.clientX, e.clientY).matrixTransform(m.inverse());
        svg.querySelectorAll('circle.n').forEach(c => { const d = Math.hypot(c.cx.baseVal.value - pt.x, c.cy.baseVal.value - pt.y); c.classList.toggle('near', d < 70); });
      });
    }, { passive: true });
  }

  /* =================== 방문자에 반응 =================== */
  const EN = document.documentElement.lang === 'en', here = location.pathname.split('/').pop() || 'index.html';
  const titleOf = () => { const n = document.querySelector('.site-header nav a[aria-current]'); return n ? n.textContent : (document.querySelector('main h1') || {}).textContent || document.title; };
  // 지난번 보던 쪽을 기억했다가 홈에서 '이어 보기'
  let last = null; try { last = JSON.parse(localStorage.getItem('guts.last') || 'null'); } catch (e) {}
  const remember = () => { try { if (here !== 'index.html' && here !== 'en.html') localStorage.setItem('guts.last', JSON.stringify({ href: here, title: titleOf().trim().slice(0, 40), t: Date.now() })); } catch (e) {} };
  addEventListener('pagehide', remember); document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden') remember(); });
  if (here === 'index.html' && !EN) {
    let shown = false; try { shown = sessionStorage.getItem('guts.welcome') === '1'; sessionStorage.setItem('guts.welcome', '1'); } catch (e) {}
    if (!shown && last && Date.now() - last.t < 30 * 864e5) {
      const h = new Date().getHours(), hi = h < 5 ? '늦은 밤이에요' : h < 11 ? '좋은 아침이에요' : h < 17 ? '좋은 오후예요' : '좋은 저녁이에요';
      const t = document.createElement('div'); t.className = 'welcome'; t.setAttribute('role', 'status');
      t.innerHTML = `<span><b>${hi}.</b> 지난번엔 <b>${last.title.replace(/[<>&]/g, '')}</b> 쪽을 보셨어요.</span><a href="${encodeURI(last.href)}">이어 보기</a><button type="button" aria-label="닫기">×</button>`;
      document.body.appendChild(t); requestAnimationFrame(() => t.classList.add('show'));
      const close = () => { t.classList.remove('show'); setTimeout(() => t.remove(), 400); };
      t.querySelector('button').addEventListener('click', close); setTimeout(close, 12000);
    }
  }
  // 고른 방문자 유형에 맞는 메뉴에 추천 점
  const markNav = () => {
    const v = window.G && G.visitor && G.visitor(); document.querySelectorAll('.site-header nav a.rec').forEach(a => { a.classList.remove('rec'); a.removeAttribute('title'); });
    if (!v) return;
    const pages = new Set(v.links.map(l => l[1].split('#')[0]).filter(h => !/^https?:/.test(h)));
    document.querySelectorAll('.site-header nav a').forEach(a => { if (pages.has(a.getAttribute('href'))) { a.classList.add('rec'); a.title = `${v.title}에게 추천`; } });
  };
  markNav(); addEventListener('storage', markNav); document.addEventListener('click', () => setTimeout(markNav, 50));
  // 한동안 동작이 없으면 Ask GUTS가 한 번 손짓
  if (!REDUCE) {
    let idle = 0, waved = false; const reset = () => { clearTimeout(idle); if (!waved) idle = setTimeout(wave, 45000); };
    const wave = () => { const f = document.querySelector('.ask-fab'); if (!f || document.hidden || f.getAttribute('aria-expanded') === 'true') return reset(); waved = true; f.classList.add('wave'); setTimeout(() => f.classList.remove('wave'), 1600); };
    ['pointermove', 'keydown', 'scroll', 'touchstart'].forEach(ev => addEventListener(ev, reset, { passive: true })); reset();
  }
})();
