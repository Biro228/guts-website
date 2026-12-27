/* =========================================================
   anim.js — 움직이는 아이콘 (장식용, 화면 읽기 프로그램에는 숨김)
   쓰는 법
     HTML:  <span class="ai" data-anim="talk" aria-hidden="true"></span>
     JS:    Anim.icon('mail')  → SVG 문자열
   아이콘: talk(강연) book(문헌) scan(사례 읽기) megaphone(소식) chart(발표·출판)
           plane(국제 협력) sprout(연혁·성장) link(함께 자람) mail(문의) cap(입학)
           chat(질문) calendar(행사) school(학교) lock(멤버 전용) sun(시작) check(순서)
           bulb(개념) globe(영문) heart(가치) pencil(글쓰기·산출물) gear(도구)
   - 화면에 보일 때만 움직이고, 화면 밖으로 나가면 멈춥니다.
   - prefers-reduced-motion 이면 움직이지 않는 그림으로 보입니다.
   - 색: 선은 글자색(currentColor), 강조는 해바라기(--s-accent).
   ========================================================= */
(function () {
  const REDUCE = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const A = 'class="ac"'; // 해바라기 채움
  const ICONS = {
    talk: `<rect x="5" y="6" width="38" height="26" rx="5"/><path ${A} d="M20 13.5v11l9.5-5.5z"/>
      <g class="eq"><rect x="13" y="36" width="3.5" height="8" rx="1"/><rect x="19.5" y="36" width="3.5" height="8" rx="1"/><rect x="26" y="36" width="3.5" height="8" rx="1"/><rect x="32.5" y="36" width="3.5" height="8" rx="1"/></g>`,
    book: `<path d="M24 13C18 9 10 9 5 11v27c5-2 13-2 19 2z"/><path d="M24 13c6-4 14-4 19-2v27c-5-2-13-2-19 2z"/>
      <path class="ln" d="M9 17c4-1 8-1 11 1M9 23c4-1 8-1 11 1M28 18c3-2 7-2 11-1M28 24c3-2 7-2 11-1"/>
      <path class="flip ac" d="M24 13c6-4 14-4 19-2v27c-5-2-13-2-19 2z"/>`,
    scan: `<path class="ln" d="M11 14 30 10 37 27 19 31 11 14M19 31 9 38M30 10 19 31"/>
      <circle class="n n1" cx="11" cy="14" r="3"/><circle class="n n2" cx="30" cy="10" r="3"/><circle class="n n3" cx="37" cy="27" r="3"/><circle class="n n4" cx="19" cy="31" r="3"/><circle class="n n5" cx="9" cy="38" r="3"/>
      <g class="lens"><circle cx="0" cy="0" r="7" class="glass"/><path d="M5 5l6 6"/></g>`,
    megaphone: `<path d="M7 19h6l17-9v28l-17-9H7z"/><path d="M11 29l3 9h4l-2-9"/><path ${A} d="M7 19h6v10H7z"/>
      <path class="w w1" d="M35 19q3 5 0 10"/><path class="w w2" d="M39 15q6 9 0 18"/><path class="w w3" d="M43 11q8 13 0 26"/>`,
    chart: `<path d="M6 5v37h37"/><rect class="bar b1" x="11" y="26" width="6" height="16" rx="1"/><rect class="bar b2" x="21" y="18" width="6" height="24" rx="1"/><rect class="bar b3" x="31" y="11" width="6" height="31" rx="1"/>
      <path class="trend" d="M10 30 20 22l8 3 12-14"/>`,
    plane: `<path class="arc" d="M9 34Q19 4 40 12"/>
      <path d="M9 41s-5-5-5-8a5 5 0 0 1 10 0c0 3-5 8-5 8z"/><path d="M40 19s-5-5-5-8a5 5 0 0 1 10 0c0 3-5 8-5 8z"/>
      <path class="ac pl" d="M-5-4 6 0-5 4-3 0z"/>`,
    sprout: `<path d="M8 41h32"/><path class="stem" d="M24 41V21"/>
      <path class="ac lf l1" d="M24 30c-7 0-11-4-11-10 6 0 11 4 11 10z"/><path class="ac lf l2" d="M24 25c7 0 11-4 11-10-6 0-11 4-11 10z"/>`,
    link: `<path class="e e1" d="M12 30 36 30"/><path class="e e2" d="M12 30 24 11"/><path class="e e3" d="M36 30 24 11"/>
      <circle class="n a" cx="12" cy="30" r="4.5"/><circle class="n b" cx="36" cy="30" r="4.5"/><circle class="n c ac" cx="24" cy="11" r="5"/>`,
    mail: `<g class="letter"><rect x="12" y="9" width="24" height="20" rx="2" class="paper"/><path class="ln" d="M17 15h14M17 20h10"/></g>
      <path class="env" d="M6 19h36v21a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2z"/><path d="M6 20l18 12 18-12"/>`,
    chat: `<path d="M9 9h30a4 4 0 0 1 4 4v15a4 4 0 0 1-4 4H21l-9 7v-7H9a4 4 0 0 1-4-4V13a4 4 0 0 1 4-4z"/>
      <g class="dots"><circle class="ac" cx="16" cy="20.5" r="2.6"/><circle class="ac" cx="24" cy="20.5" r="2.6"/><circle class="ac" cx="32" cy="20.5" r="2.6"/></g>`,
    calendar: `<rect x="6" y="9" width="36" height="33" rx="4"/><path d="M6 18h36M16 5v8M32 5v8"/>
      <rect class="ac sheet" x="14" y="23" width="20" height="14" rx="2"/><path class="tick" d="M19 30l3 3 7-7"/>`,
    school: `<path d="M8 42V23l16-10 16 10v19M4 42h40"/><path d="M20 42v-9h8v9M13 28h4M31 28h4"/><path d="M24 13V3"/>
      <path class="ac flag" d="M24 3h10l-3 3 3 3H24z"/>`,
    lock: `<path class="shackle" d="M16 22v-6a8 8 0 0 1 16 0v6"/><rect x="11" y="22" width="26" height="20" rx="4"/><rect class="ac" x="22" y="28" width="4" height="8" rx="2"/>`,
    sun: `<g class="rays"><path d="M24 3v6M24 39v6M3 24h6M39 24h6M9 9l4 4M35 35l4 4M39 9l-4 4M13 35l-4 4"/></g><circle class="ac core" cx="24" cy="24" r="9"/>`,
    check: `<rect x="9" y="8" width="30" height="35" rx="3"/><rect x="18" y="4" width="12" height="7" rx="2"/>
      <path class="ck c1" d="M14 19l2.5 2.5L21 17"/><path class="ck c2" d="M14 27l2.5 2.5L21 25"/><path class="ck c3" d="M14 35l2.5 2.5L21 33"/><path class="ln" d="M25 19h9M25 27h9M25 35h9"/>`,
    bulb: `<path class="ac glow" d="M24 7a12 12 0 0 0-7 21.7c1.4 1.1 2 2.4 2 3.8V34h10v-1.5c0-1.4.6-2.7 2-3.8A12 12 0 0 0 24 7z"/>
      <path d="M24 7a12 12 0 0 0-7 21.7c1.4 1.1 2 2.4 2 3.8V34h10v-1.5c0-1.4.6-2.7 2-3.8A12 12 0 0 0 24 7z"/><path d="M19 38h10M21 42h6"/>
      <path class="ray" d="M24 1v2M8 8l1.5 1.5M40 8l-1.5 1.5M3 21h2M43 21h2"/>`,
    globe: `<circle cx="24" cy="24" r="17"/><path d="M7 24h34M10 15h28M10 33h28"/><ellipse class="mer" cx="24" cy="24" rx="7" ry="17"/><ellipse class="mer m2" cx="24" cy="24" rx="7" ry="17"/>`,
    heart: `<g class="beat"><path class="ac" d="M24 40S8 30 8 18a8 8 0 0 1 16-3 8 8 0 0 1 16 3c0 12-16 22-16 22z"/><path d="M24 40S8 30 8 18a8 8 0 0 1 16-3 8 8 0 0 1 16 3c0 12-16 22-16 22z"/></g>
      <path class="ring" d="M24 44S4 32 4 17a11 11 0 0 1 20-6 11 11 0 0 1 20 6c0 15-20 27-20 27z"/>`,
    pencil: `<path class="ac squig" d="M5 40c4-6 8-6 10 0s6 6 10 0 6-6 10 0"/>
      <g class="pen"><path d="M30 6l6 6-17 17-8 2 2-8z"/><path d="M26 10l6 6"/></g>`,
    gear: `<g class="g1"><circle cx="20" cy="22" r="7"/><path d="M20 8v5M20 31v5M6 22h5M29 22h5M10 12l3.5 3.5M26.5 28.5 30 32M30 12l-3.5 3.5M13.5 28.5 10 32"/></g>
      <g class="g2"><circle class="ac" cx="36" cy="36" r="5"/><path d="M36 27v3M36 42v3M27 36h3M42 36h3"/></g>`,
    cap: `<g class="cap"><path ${A} d="M4 18 24 9l20 9-20 9z"/><path d="M4 18 24 9l20 9-20 9z"/><path d="M12 22v9c0 4 24 4 24 0v-9"/></g>
      <g class="tas"><path d="M24 18l14 4v9"/><rect ${A} x="36" y="30" width="4" height="6" rx="1"/></g>`
  };
  // 비행기만 SVG 자체 애니메이션(경로를 따라 날기)
  const SMIL = { plane: `<animateMotion dur="3.6s" repeatCount="indefinite" rotate="auto" keyPoints="0;1;1" keyTimes="0;.8;1" calcMode="linear" path="M9 34Q19 4 40 12"/>` };

  function icon(name) {
    const body = ICONS[name]; if (!body) return '';
    let s = body;
    if (name === 'plane' && !REDUCE) s = s.replace('class="ac pl" d="M-5-4 6 0-5 4-3 0z"/>', `class="ac pl" d="M-5-4 6 0-5 4-3 0z">${SMIL.plane}</path>`);
    else if (name === 'plane') s = s.replace('class="ac pl" d="M-5-4 6 0-5 4-3 0z"/>', 'class="ac pl" d="M-5-4 6 0-5 4-3 0z" transform="translate(22 15) rotate(-20)"/>');
    return `<svg class="ai-svg ai-${name}" viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">${s}</svg>`;
  }

  // 보일 때만 움직이기
  const io = 'IntersectionObserver' in window ? new IntersectionObserver(es => es.forEach(e => {
    e.target.classList.toggle('play', e.isIntersecting);
    const svg = e.target.querySelector('svg');
    if (svg && svg.pauseAnimations) { try { e.isIntersecting ? svg.unpauseAnimations() : svg.pauseAnimations(); } catch (x) {} }
  }), { threshold: .2 }) : null;

  function mountAll(root) {
    (root || document).querySelectorAll('[data-anim]:not([data-anim-on])').forEach(h => {
      h.innerHTML = icon(h.dataset.anim); h.setAttribute('data-anim-on', '');
      h.setAttribute('aria-hidden', 'true');
      if (REDUCE) return;
      io ? io.observe(h) : h.classList.add('play');
    });
  }
  function watch(h) { if (!REDUCE) io ? io.observe(h) : h.classList.add('play'); }

  window.Anim = { icon, mountAll, watch, names: Object.keys(ICONS) };
  mountAll();
})();
