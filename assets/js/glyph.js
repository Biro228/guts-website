/* =========================================================
   glyph.js — 아이콘·로고로 그리는 인터랙티브 그림
   관계망(net.js)만 쓰면 그림이 다 비슷해 보여서, 절반 정도는 이 파일로
   "상황에 맞는 아이콘 + GUTS 로고" 판을 그립니다.

   쓰는 법
     Glyph.icon('school')                          → 줄 아이콘 <svg> 문자열
     const b = Glyph.board(상자요소, {
       w:600, h:400,                               // 좌표계(상자 비율도 이걸로)
       items:[{ id, icon | logo, label, sub, tip, x, y, size:'lg'|'md'|'sm', tone:'sun'|'navy'|'light' }],
       links:[[a, b]],                             // 아이콘 사이 연결선
       label:'그림 설명', hint:'안내 문구', onPick:id => {}, toggle:true
     })
     b.select(id | null)
   항목은 진짜 <button aria-pressed> 라서 키보드·스크린리더로도 고를 수 있고,
   좁은 화면(상자 폭 480px 이하)에서는 겹치지 않게 두 줄 격자로 바뀝니다.
   prefers-reduced-motion 이면 등장 움직임을 생략합니다.
   ========================================================= */
(function () {
  const REDUCE = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const P = {
    school: '<path d="M3 21h18M5 21V10l7-5 7 5v11M10 21v-5h4v5M12 5V2.5h3.5"/>',
    network: '<circle cx="6" cy="6" r="2.5"/><circle cx="18" cy="7" r="2.5"/><circle cx="12" cy="18" r="2.5"/><path d="M8.4 6.3l7.1.5M7.2 8.3l3.7 7.4M16.9 9.3l-3.7 6.5"/>',
    teacher: '<rect x="10" y="3" width="11" height="8" rx="1"/><circle cx="6" cy="8" r="2.5"/><path d="M2 21v-3.5A3.5 3.5 0 0 1 5.5 14H8l4.5-3M13 7h5"/>',
    heart: '<path d="M12 20s-7.5-4.6-7.5-10.2A4.2 4.2 0 0 1 12 7.2a4.2 4.2 0 0 1 7.5 2.6C19.5 15.4 12 20 12 20z"/>',
    shield: '<path d="M12 3l7.5 3v5.2c0 4.6-3.2 8.3-7.5 9.8-4.3-1.5-7.5-5.2-7.5-9.8V6z"/><path d="M9 12l2.2 2.2L15.5 10"/>',
    chart: '<path d="M4 4v16h16"/><path d="M8.5 16v-4M12.5 16V8M16.5 16v-6"/>',
    play: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M10.2 9.2l4.6 2.8-4.6 2.8z"/>',
    mic: '<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5.5 11a6.5 6.5 0 0 0 13 0M12 17.5V21M9 21h6"/>',
    book: '<path d="M3.5 5h6a2.5 2.5 0 0 1 2.5 2.5V20a2 2 0 0 0-2-2H3.5zM20.5 5h-6A2.5 2.5 0 0 0 12 7.5V20a2 2 0 0 1 2-2h6.5z"/>',
    users: '<circle cx="9" cy="8" r="3"/><path d="M3 20v-.5A5 5 0 0 1 8 14.5h2a5 5 0 0 1 5 5v.5"/><path d="M16 5.2a3 3 0 0 1 0 5.6M18.5 14.6A4.5 4.5 0 0 1 21 18.6V20"/>',
    seat: '<rect x="3" y="4" width="7.5" height="5" rx="1"/><rect x="13.5" y="4" width="7.5" height="5" rx="1"/><rect x="3" y="15" width="7.5" height="5" rx="1"/><rect x="13.5" y="15" width="7.5" height="5" rx="1"/>',
    calendar: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/>',
    pen: '<path d="M4 20l4.2-1L19 8.2 15.8 5 5 15.8zM13.8 7l3.2 3.2"/>',
    search: '<circle cx="11" cy="11" r="6.5"/><path d="M20 20l-4.4-4.4"/>',
    chat: '<path d="M4 5h16v11H9.5L4 20z"/><path d="M8 9.5h8M8 12.5h5"/>',
    globe: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3.2 3.6 3.2 14.4 0 18M12 3c-3.2 3.6-3.2 14.4 0 18"/>',
    bulb: '<path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-3.6 10.8c.7.6 1.1 1.3 1.1 2.1V16h5v-.1c0-.8.4-1.5 1.1-2.1A6 6 0 0 0 12 3z"/>',
    clipboard: '<rect x="5" y="4" width="14" height="17" rx="2"/><path d="M9 4V2.8h6V4M8.5 10h7M8.5 13.5h7M8.5 17h4"/>',
    cap: '<path d="M2 9.5L12 4.5l10 5-10 5z"/><path d="M6 11.5v4.8c3.3 2.3 8.7 2.3 12 0v-4.8M22 9.5v5.5"/>',
    bridge: '<path d="M2 16.5h20M2 10c4 0 6-4 10-4s6 4 10 4M4.5 16.5V9.6M19.5 16.5V9.6M8.5 16.5v-3.8M12 16.5V7M15.5 16.5v-3.8"/>',
    sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2.5v2M12 19.5v2M4.6 4.6L6 6M18 18l1.4 1.4M2.5 12h2M19.5 12h2M4.6 19.4L6 18M18 6l1.4-1.4"/>',
    trophy: '<path d="M8 4h8v5.5a4 4 0 0 1-8 0zM8 6H5a3 3 0 0 0 3 4.2M16 6h3a3 3 0 0 1-3 4.2M12 13.5V17M8 21h8M9.5 17h5"/>',
    megaphone: '<path d="M3 10v4h3.5L14 18.5v-13L6.5 10zM17.5 9a4.2 4.2 0 0 1 0 6M6.5 14l1.2 5h2.6l-1-4.5"/>',
    seminar: '<rect x="3" y="4" width="18" height="11" rx="1.5"/><path d="M7 19l2-4M17 19l-2-4M7.5 8.5h9M7.5 11.5h5"/>',
    data: '<ellipse cx="12" cy="6" rx="7" ry="3"/><path d="M5 6v12c0 1.7 3.1 3 7 3s7-1.3 7-3V6M5 12c0 1.7 3.1 3 7 3s7-1.3 7-3"/>',
    pin: '<path d="M12 21s-7-6.2-7-11.2a7 7 0 0 1 14 0C19 14.8 12 21 12 21z"/><circle cx="12" cy="9.8" r="2.5"/>',
    plane: '<path d="M21 4L3 11.2l7 2.4 2.4 7z"/><path d="M10 13.6L21 4"/>',
    layers: '<path d="M12 3l9 5-9 5-9-5z"/><path d="M3 13l9 5 9-5"/>',
    eye: '<path d="M2 12s3.6-6.5 10-6.5S22 12 22 12s-3.6 6.5-10 6.5S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
    hand: '<path d="M7 12V6.5a1.5 1.5 0 0 1 3 0V11M10 10.5V4.5a1.5 1.5 0 0 1 3 0v6M13 10.5V6a1.5 1.5 0 0 1 3 0v5.5M16 11V9a1.5 1.5 0 0 1 3 0v5a7 7 0 0 1-7 7h-.6A6 6 0 0 1 6 17.8L3.8 14a1.5 1.5 0 0 1 2.4-1.8L7 13.2"/>',
    link: '<path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"/>',
    external: '<path d="M14 4h6v6M20 4l-8.5 8.5M18 14v6H4V6h6"/>',
    chevron: '<path d="M6 9l6 6 6-6"/>',
    compass: '<circle cx="12" cy="12" r="9"/><path d="M15.5 8.5l-2 5-5 2 2-5z"/>'
  };
  const LOGO = {
    monogram: 'assets/logos/GUTS-logo-monogram.svg', mascot: 'assets/logos/GUTS-icon-mascot.svg',
    'mascot-navy': 'assets/logos/icon-mascot-navy.svg', 'monogram-ivory': 'assets/logos/logo-monogram-ivory.svg'
  };
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  function icon(name, cls) {
    return `<svg class="gl-ic${cls ? ' ' + cls : ''}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${P[name] || P.network}</svg>`;
  }

  function board(box, opt) {
    opt = Object.assign({ w: 600, h: 400, items: [], links: [], toggle: true }, opt);
    const W = opt.w, H = opt.h, byId = {};
    opt.items.forEach(it => { byId[it.id] = it; it.nb = new Set(); });
    const links = opt.links.filter(([a, b]) => byId[a] && byId[b]);
    links.forEach(([a, b]) => { byId[a].nb.add(b); byId[b].nb.add(a); });

    box.classList.add('net-box', 'glyph');
    box.style.setProperty('--ratio', W + '/' + H);
    box.setAttribute('role', 'group');
    box.setAttribute('aria-label', opt.label || '그림');
    const line = ([a, b], i) => { const s = byId[a], t = byId[b]; return `<line data-i="${i}" x1="${s.x}" y1="${s.y}" x2="${t.x}" y2="${t.y}"/>`; };
    const tile = it => it.logo
      ? `<span class="gl-tile logo"><img src="${LOGO[it.logo] || it.logo}" alt="" width="64" height="64" loading="lazy" decoding="async"></span>`
      : `<span class="gl-tile">${icon(it.icon)}</span>`;
    box.innerHTML = `<div class="gl-stage">
      <svg class="gl-lines" viewBox="0 0 ${W} ${H}" preserveAspectRatio="none" aria-hidden="true">${links.map(line).join('')}</svg>
      ${opt.items.map(it => `<button type="button" class="gl-it ${it.size || 'md'}${it.tone ? ' t-' + it.tone : ''}" data-id="${esc(it.id)}" aria-pressed="false"
        style="left:${(it.x / W * 100).toFixed(2)}%;top:${(it.y / H * 100).toFixed(2)}%">${tile(it)}<span class="gl-lb">${esc(it.label)}${it.sub ? `<small>${esc(it.sub)}</small>` : ''}</span></button>`).join('')}
    </div>${opt.hint || opt.caption !== false ? `<p class="gl-cap" aria-live="polite">${esc(opt.hint || '')}</p>` : ''}`;

    const btns = [...box.querySelectorAll('.gl-it')], ls = [...box.querySelectorAll('.gl-lines line')], cap = box.querySelector('.gl-cap');
    let cur = null;
    function paint(id, cls) {
      ls.forEach((l, i) => { const [a, b] = links[i]; l.classList.toggle(cls, !!id && (a === id || b === id)); });
      if (cls === 'on' && opt.dim !== false) btns.forEach(b => b.classList.toggle('dim', !!id && b.dataset.id !== id && !byId[id].nb.has(b.dataset.id)));
    }
    function select(id) {
      cur = id && byId[id] ? id : null;
      btns.forEach(b => b.setAttribute('aria-pressed', b.dataset.id === cur));
      box.classList.toggle('has-sel', !!cur);
      paint(cur, 'on');
      if (cap) cap.textContent = cur ? (byId[cur].tip || byId[cur].label) : (opt.hint || '');
    }
    box.addEventListener('click', e => {
      const b = e.target.closest('.gl-it'); if (!b) return;
      const id = opt.toggle && cur === b.dataset.id ? null : b.dataset.id;
      select(id); opt.onPick && opt.onPick(id);
    });
    btns.forEach(b => {
      b.addEventListener('pointerenter', () => paint(b.dataset.id, 'hov'));
      b.addEventListener('pointerleave', () => paint(null, 'hov'));
      b.addEventListener('focus', () => paint(b.dataset.id, 'hov'));
      b.addEventListener('blur', () => paint(null, 'hov'));
    });

    /* 등장: 화면에 처음 들어올 때 가운데부터 차례로 */
    if (!REDUCE && 'IntersectionObserver' in window) {
      const io = new IntersectionObserver(es => {
        if (!es.some(e => e.isIntersecting)) return; io.disconnect();
        const cx = W / 2, cy = H / 2;
        btns.forEach(b => {
          const it = byId[b.dataset.id], d = Math.hypot(it.x - cx, it.y - cy) / Math.hypot(cx, cy);
          b.animate([{ opacity: 0, scale: .82 }, { opacity: 1, scale: 1 }], { duration: 420, delay: 60 + d * 380, easing: 'cubic-bezier(.2,.8,.2,1)', fill: 'backwards' });
        });
        box.querySelector('.gl-lines').animate([{ opacity: 0 }, { opacity: 1 }], { duration: 600, delay: 200, easing: 'ease-out', fill: 'backwards' });
      }, { threshold: .25 });
      io.observe(box);
    }
    return { el: box, select, get current() { return cur; } };
  }

  window.Glyph = { icon, board, names: Object.keys(P) };
})();
