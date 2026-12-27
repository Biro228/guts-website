/* GUTS 언어 전환 (KO 기본 / EN)
   - 언어: ?lang=en|ko 로 바꾸고 localStorage 'guts.lang'에 기억. en.html은 늘 영어.
   - EN이면 사전(data/i18n-en.js)을 불러, 화면의 글자·접근성 라벨·메타를 영어로 바꿈.
     나중에 그려지는 글(팝업, 챗봇, 관계망 이름표)도 MutationObserver로 바꿈.
   - 데이터 객체는 건드리지 않음(필터·비교 코드가 한국어 값을 그대로 씀). */
(function () {
  const html = document.documentElement, KEY = 'guts.lang';
  const page = (location.pathname.split('/').pop() || 'index.html');
  let lang = 'ko';
  try {
    const q = new URLSearchParams(location.search).get('lang');
    if (q === 'en' || q === 'ko') localStorage.setItem(KEY, q);
    lang = localStorage.getItem(KEY) === 'en' ? 'en' : 'ko';
  } catch (e) {}
  if (page === 'en.html') lang = 'en';
  const I18N = window.I18N = { lang, t: s => s, apply() {} };
  html.lang = lang;
  if (lang !== 'en') return;

  html.classList.add('i18n-wait');
  // 사전은 파서를 멈추고 바로 불러 옴(한국어가 잠깐 보이는 깜빡임 방지)
  document.write('<script src="data/i18n-en.js"><\/script>');

  const HANGUL = /[\uac00-\ud7a3]/;
  const norm = s => s.replace(/[\u2060\u200b]/g, '').replace(/\s+/g, ' ').trim();
  let D = null, partial = null;
  const dict = () => {
    if (D) return D;
    D = new Map();
    const src = window.GUTS_I18N_EN || {};
    for (const k in src) D.set(norm(k), src[k]);
    // 문장 속 일부만 맞을 때 쓰는 긴 것부터의 목록(세 글자 이상)
    partial = [...D.keys()].filter(k => k.length >= 3 && HANGUL.test(k) && D.get(k)).sort((a, b) => b.length - a.length);
    return D;
  };
  // 숫자가 섞여 만들어지는 문구
  const P = [
    [/^(\d+)건 표시$/, '$1 shown'],
    [/^(.+) 맞춤$/, (m, a) => `For ${t(a)}`],
    [/^(.+?)(?:으로|로) 오셨군요\. 이런 질문부터 시작해 보세요\.$/, (m, a) => `So you're here as: ${t(a)}. Try starting with these questions.`],
    [/^전체 (\d+)편 중 (\d+)편$/, 'Showing $2 of $1'],
    [/^(\d+)\s*(건|편|명|곳|개)$/, '$1'],
    [/^(.+) \(가명 코드\) · 지명 (\d+)회$/, '$1 (pseudonym code) · $2 nominations'],
    [/^(.+) — 눌러서 이 축의 문헌 (\d+)편 보기$/, '$1 — tap to see the $2 papers on this axis'],
    [/^(.+) 축의 문헌 (\d+)편 관계망$/, (m, a, n) => `Network of the ${n} papers on the ${t(a)} axis`],
    [/^(.+) (\d+)$/, (m, a, n) => HANGUL.test(a) && dict().has(norm(a)) ? `${dict().get(norm(a))} ${n}` : m],
  ];
  const UNIT = { '편': ' papers', '건': ' cases', '명': '', '곳': ' schools', '회': '×', '분': ' min', '학기': ' semester', '학년': '' };
  function t(s) {
    if (!s || !HANGUL.test(s)) return s;
    const n = norm(s), d = dict();
    if (d.has(n)) return d.get(n);
    for (const [re, to] of P) if (re.test(n)) { const r = n.replace(re, to); if (r !== n) return r; }
    // 부분 바꾸기: 아는 구절을 영어로, 숫자+단위도 정리
    let r = n;
    for (const k of partial) if (r.includes(k)) { r = r.split(k).join(d.get(k)); if (!HANGUL.test(r)) break; }
    r = r.replace(/(\d+)\s*(편|건|명|곳|회|분)(?![\uac00-\ud7a3])/g, (m, x, u) => x + UNIT[u]);
    return r;
  }
  I18N.t = t;

  const ATTR = ['aria-label', 'title', 'placeholder', 'alt'];
  const SKIP = /^(SCRIPT|STYLE|TEXTAREA|CODE|PRE)$/;
  // 한 번 바꾼 결과에 한국어가 남아도 다시 손대지 않음(무한 반복 방지)
  const seen = new WeakMap();
  function textNode(n) {
    const v = n.nodeValue;
    if (!HANGUL.test(v) || seen.get(n) === v) return;
    const p = n.parentNode;
    if (!p || SKIP.test(p.nodeName) || (p.closest && p.closest('[data-no-i18n]'))) return;
    const r = t(v);
    if (r !== v) {
      const lead = v.match(/^\s*/)[0], tail = v.match(/\s*$/)[0];
      n.nodeValue = lead + r + (r.length ? tail : '');
    }
    seen.set(n, n.nodeValue);
  }
  function el(e) {
    if (e.closest && e.closest('[data-no-i18n]')) return;
    const set = (a, v) => { const r = t(v); if (r !== v) e.setAttribute(a, r); };
    for (const a of ATTR) { const v = e.getAttribute(a); if (v && HANGUL.test(v)) set(a, v); }
    if (e.nodeName === 'META') { const v = e.getAttribute('content'); if (v && HANGUL.test(v)) set('content', v); }
    if (e.nodeName === 'INPUT' && /^(button|submit)$/.test(e.type) && HANGUL.test(e.value)) e.value = t(e.value);
  }
  function walk(root) {
    if (root.nodeType === 3) return textNode(root);
    if (root.nodeType !== 1 && root.nodeType !== 9) return;
    if (root.nodeType === 1) { if (SKIP.test(root.nodeName)) return; el(root); }
    const it = document.createTreeWalker(root, NodeFilter.SHOW_ELEMENT | NodeFilter.SHOW_TEXT);
    let n; while ((n = it.nextNode())) n.nodeType === 3 ? textNode(n) : (SKIP.test(n.nodeName) ? null : el(n));
  }
  I18N.apply = walk;

  let titleDone = '';
  const fixTitle = () => { const v = document.title; if (v === titleDone || !HANGUL.test(v)) return; titleDone = t(v); if (titleDone !== v) document.title = titleDone; };
  const mo = new MutationObserver(list => {
    for (const m of list) {
      if (m.type === 'childList') m.addedNodes.forEach(walk);
      else if (m.type === 'characterData') textNode(m.target);
      else if (m.type === 'attributes') el(m.target);
    }
    fixTitle();
  });
  mo.observe(html, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ATTR.concat('content') });

  const done = () => { walk(document.documentElement); fixTitle(); html.classList.remove('i18n-wait'); };
  document.addEventListener('DOMContentLoaded', done);
  setTimeout(() => html.classList.remove('i18n-wait'), 2500);
})();
