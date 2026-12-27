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

  /* ---------- GUTS 마스코트 ---------- */
  document.querySelectorAll('.guts-buddy').forEach(async btn => {
    let svgText = '';
    try { svgText = await (await fetch('assets/logos/GUTS-icon-mascot.svg')).text(); } catch (e) { return; }
    btn.innerHTML = `<span class="gb-body">${svgText}</span>`;
    const svg = btn.querySelector('svg'), path = svg && svg.querySelector('path'), body = btn.querySelector('.gb-body');
    if (!svg || !path) return;
    svg.setAttribute('aria-hidden', 'true'); svg.setAttribute('focusable', 'false');
    // 1) 보이면 선으로 그려진 뒤 채워짐
    if (!REDUCE) {
      const len = Math.ceil(path.getTotalLength());
      path.style.setProperty('--len', len);
      btn.classList.add('ready');
      seen(btn, () => btn.classList.add('drawn'), { threshold: .6 });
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
})();
