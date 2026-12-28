/* =========================================================
   site.js — 모든 페이지 공통 동작
   · 헤더/푸터 자동 삽입 (data/site-config.js 기준)
   · 모바일 메뉴, 접기/펼치기, 탭
   · Ask GUTS 챗봇 (구색: endpoint 비어 있으면 준비 중 안내)
   · 주소 끝에 ?todo 를 붙이면 숨겨진 ⬜ 자리표시를 노란 상자로 보여 줌(검토용)
   ========================================================= */
(function () {
  const S = GUTS.site, C = GUTS.chat;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const page = document.body.dataset.page || '';

  if (/[?&]todo\b/.test(location.search)) document.documentElement.classList.add('show-todo');

  /* ---------- 방문자 유형 (Home에서 고르면 모든 페이지 챗봇이 기억) ---------- */
  const store = { get: () => { try { return localStorage.getItem('guts.visitor'); } catch (e) { return null; } },
                  set: v => { try { v ? localStorage.setItem('guts.visitor', v) : localStorage.removeItem('guts.visitor'); } catch (e) {} } };
  const visitor = () => GUTS.visitors.find(v => v.id === store.get()) || null;

  /* ---------- 헤더 ---------- */
  const EN = document.documentElement.lang === 'en';
  const navLinks = S.nav.map(n => `<a href="${n.href}"${n.page === page ? ' aria-current="page"' : ''}>${esc(EN && n.labelEn ? n.labelEn : n.label)}</a>`).join('');
  const LG = S.lang || { ko: { label: 'KO', name: '한국어', href: 'index.html' }, en: { label: 'EN', name: 'English', href: 'en.html' } };
  // 같은 쪽을 다른 언어로 다시 엶. en.html(영문 개요)에서 KO는 홈으로.
  const here = location.pathname.split('/').pop() || 'index.html';
  const langHref = k => (here === 'en.html' && k === 'ko' ? 'index.html' : here) + '?lang=' + k + location.hash;
  const langSw = `<div class="lang-sw" role="group" aria-label="${EN ? 'Language' : '언어 선택'}">${['ko', 'en'].map(k =>
    `<a href="${langHref(k)}" lang="${k}" hreflang="${k}"${(k === 'en') === EN ? ' aria-current="true"' : ''} title="${LG[k].name}" data-no-i18n><span aria-hidden="true">${LG[k].label}</span><span class="sr">${LG[k].name}</span></a>`).join('')}</div>`;
  const header = document.createElement('header');
  header.className = 'site-header';
  header.innerHTML = `
    <div class="wrap bar">
      <a class="logo" href="index.html" aria-label="${EN ? 'GUTS home' : 'GUTS 홈'}"><img src="assets/logos/logo-horizontal-ivory.svg" alt="GUTS Growing Up Together in School"></a>
      <nav class="main" aria-label="${EN ? 'Main menu' : '주 메뉴'}">${navLinks}</nav>
      <div class="tools">
        ${langSw}
        <a class="btn-members" href="${S.members.href}"${page === 'members' ? ' aria-current="page"' : ''}>${S.members.label}</a>
        <button class="menu-btn" aria-label="${EN ? 'Open menu' : '메뉴 열기'}" aria-expanded="false" aria-controls="mnav">
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke-width="2" stroke-linecap="round" aria-hidden="true"><line x1="4" y1="7" x2="20" y2="7"/><line x1="4" y1="12" x2="20" y2="12"/><line x1="4" y1="17" x2="20" y2="17"/></svg>
        </button>
      </div>
    </div>
    <nav class="mobile" id="mnav" aria-label="${EN ? 'Mobile menu' : '모바일 메뉴'}"><div>${navLinks}<a class="btn-members" href="${S.members.href}"${page === 'members' ? ' aria-current="page"' : ''}>${S.members.label}</a></div></nav>`;
  document.body.prepend(header);
  const mb = $('.menu-btn', header), mn = $('#mnav');
  const setMenu = o => { mn.classList.toggle('open', o); mb.setAttribute('aria-expanded', o); mb.setAttribute('aria-label', EN ? (o ? 'Close menu' : 'Open menu') : (o ? '메뉴 닫기' : '메뉴 열기')); };
  mb.addEventListener('click', () => setMenu(!mn.classList.contains('open')));
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && mn.classList.contains('open')) { setMenu(false); mb.focus(); } });
  matchMedia('(min-width: 901px)').addEventListener('change', e => { if (e.matches) setMenu(false); });

  /* ---------- 인턴십 모집 안내 팝업: [data-recruit] 를 누르면 열림 ---------- */
  let recDlg = null;
  const openRecruit = from => {
    const R = GUTS.recruit; if (!R) return;
    if (!recDlg) {
      recDlg = document.createElement('dialog');
      recDlg.className = 'sheet rec-dlg'; recDlg.setAttribute('aria-labelledby', 'rec-t');
      const mail = `mailto:${R.email}?subject=${encodeURIComponent(R.subject || '')}`;
      recDlg.innerHTML = `
        <div class="head"><div><div class="small rec-st"><span class="dot" aria-hidden="true"></span>${esc(R.status)}</div><h3 id="rec-t">${esc(R.title)}</h3></div><button type="button" aria-label="닫기" data-close>×</button></div>
        <div class="body">
          <div class="rec-ic play" aria-hidden="true">${window.Anim ? Anim.icon('mail') : '<img src="assets/logos/GUTS-icon-mascot.svg" alt="" width="56" height="56">'}</div>
          <p>${esc(R.body)}</p>
          <p class="rec-mail"><a href="${mail}">${esc(R.email)}</a></p>
          <div class="btn-row"><a class="btn primary" href="${mail}">메일 보내기</a><button type="button" class="btn" data-copy>주소 복사</button></div>
          <p class="small muted" aria-live="polite" data-msg></p>
        </div>`;
      document.body.appendChild(recDlg);
      recDlg.addEventListener('click', e => {
        if (e.target === recDlg || e.target.closest('[data-close]')) recDlg.close();
        const c = e.target.closest('[data-copy]');
        if (c) {
          const done = ok => { $('[data-msg]', recDlg).textContent = ok ? '메일 주소를 복사했어요.' : '복사하지 못했어요. 주소를 길게 눌러 복사해 주세요.'; };
          navigator.clipboard ? navigator.clipboard.writeText(R.email).then(() => done(true), () => done(false)) : done(false);
        }
      });
      recDlg.addEventListener('close', () => { $('[data-msg]', recDlg).textContent = ''; recDlg._from && recDlg._from.focus(); });
    }
    recDlg._from = from || null;
    recDlg.showModal();
  };
  document.addEventListener('click', e => { const t = e.target.closest('[data-recruit]'); if (t) { e.preventDefault(); openRecruit(t); } });

  /* ---------- 푸터 ---------- */
  const f = S.footer;
  const footer = document.createElement('footer');
  footer.className = 'site-footer';
  footer.innerHTML = `
    <div class="wrap bar">
      <img src="assets/logos/logo-horizontal-ivory.svg" alt="GUTS">
      <nav aria-label="바닥 메뉴">${S.nav.map(n => `<a href="${n.href}">${esc(n.label)}</a>`).join('')}<a href="en.html">English</a></nav>
      <div class="foot-end">${[f.org && esc(f.org), f.email && `<a href="mailto:${esc(f.email)}">${esc(f.email)}</a>`].filter(Boolean).join(' · ')}<button type="button" class="guts-buddy" aria-label="${EN ? 'GUTS mascot — press to say hi' : 'GUTS 마스코트 — 눌러서 인사하기'}"></button></div>
    </div>`;
  document.body.append(footer);

  /* ---------- 접기/펼치기: <button data-toggle="#대상" data-open-text="접기"> ---------- */
  $$('[data-toggle]').forEach(b => {
    const t = $(b.dataset.toggle); if (!t) return;
    const closed = b.textContent, opened = b.dataset.openText || closed;
    b.setAttribute('aria-expanded', 'false');
    b.addEventListener('click', () => { if (!b.style.minWidth) b.style.minWidth = b.offsetWidth + 'px'; /* 글자가 바뀌어도 버튼 폭 유지 */ const o = t.classList.toggle('open'); b.setAttribute('aria-expanded', o); b.textContent = o ? opened : closed; });
  });

  /* ---------- 탭: <div data-tabs> 안의 button[data-tab=x] ↔ .tab-panel[data-panel=x] ---------- */
  $$('[data-tabs]').forEach(box => {
    const btns = $$('[data-tab]', box), panels = $$('[data-panel]', box);
    const show = k => { btns.forEach(b => b.setAttribute('aria-pressed', b.dataset.tab === k)); panels.forEach(p => p.hidden = p.dataset.panel !== k); };
    btns.forEach(b => b.addEventListener('click', () => show(b.dataset.tab)));
    show(btns[0] && btns[0].dataset.tab);
  });

  /* ---------- Ask GUTS ---------- */
  const ask = document.createElement('div');
  ask.className = 'ask';
  ask.innerHTML = `
    <div class="ask-panel" role="dialog" aria-label="Ask GUTS" hidden>
      <div class="ask-head"><b><span class="ico"><img src="assets/logos/icon-mascot-navy.svg" alt=""></span><span>Ask GUTS<span class="who"></span></span></b>
        <button type="button" class="x" aria-label="챗봇 닫기"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg></button></div>
      <div class="ask-log" aria-live="polite"></div>
      <form class="ask-form"><label class="sr" for="ask-in">질문 입력</label>
        <input id="ask-in" autocomplete="off" placeholder="또래관계에 대해 물어보세요"><button type="submit">보내기</button></form>
      <div class="ask-note">공개된 GUTS 자료로만 답합니다. 개인정보는 입력하지 마세요.</div>
    </div>
    <button class="ask-fab press" type="button" aria-expanded="false" aria-label="Ask GUTS 챗봇 열기"><span class="ico"><img src="assets/logos/icon-mascot-navy.svg" alt=""></span><span class="lbl">Ask GUTS</span></button>`;
  document.body.append(ask);
  /* 떠 있는 버튼이 핵심 조작(예: 방문자 선택기)을 가리지 않도록, 좁은 화면에서 [data-fab-avoid]가 보이는 동안 버튼을 비킨다 */
  const avoid = $$('[data-fab-avoid]');
  if (avoid.length && 'IntersectionObserver' in window) {
    const seen = new Set(), narrow = matchMedia('(max-width: 760px)');
    const io = new IntersectionObserver(es => { es.forEach(e => e.isIntersecting ? seen.add(e.target) : seen.delete(e.target)); ask.classList.toggle('away', seen.size > 0 && $('.ask-panel', ask).hidden); });
    const arm = () => { io.disconnect(); seen.clear(); ask.classList.remove('away'); if (narrow.matches) avoid.forEach(el => io.observe(el)); };
    narrow.addEventListener('change', arm); arm();
  }
  const panel = $('.ask-panel', ask), log = $('.ask-log', ask), fab = $('.ask-fab', ask), input = $('#ask-in');

  function say(html, me) { const d = document.createElement('div'); d.className = 'msg' + (me ? ' me' : ''); d.innerHTML = html; log.append(d); log.scrollTop = log.scrollHeight; return d; }
  function reset() {
    const v = visitor();
    log.innerHTML = '';
    $('.who', ask).textContent = v ? v.title + ' 맞춤' : '';
    say(esc(v ? C.greetingFor.replace('{유형}', v.title) : C.greeting));
    const chips = document.createElement('div'); chips.className = 'chips';
    chips.innerHTML = (v ? v.questions : C.defaultQuestions).map(q => `<button type="button" class="chip">${esc(q)}</button>`).join('');
    chips.addEventListener('click', e => { if (e.target.classList.contains('chip')) send(e.target.textContent); });
    log.append(chips);
  }
  // 화면 언어에 맞는 문구
  const L = (ko, en) => (document.documentElement.lang === 'en' ? en : ko);
  const srcList = (hits, snip) => `<ol class="ask-src">${hits.map(h => `<li><a href="${esc(h.u)}">${esc(h.t)}</a>${snip && h.snip ? `<span>${esc(h.snip)}</span>` : ''}</li>`).join('')}</ol>`;
  // 중계 서버(Cloudflare Worker): POST { q, lang, visitor, page, passages:[{t,x,u}] } → { answer }
  async function askServer(q, hits) {
    const ctl = new AbortController(), timer = setTimeout(() => ctl.abort(), 20000);
    try {
      const r = await fetch(C.endpoint, { method: 'POST', headers: { 'Content-Type': 'application/json' }, signal: ctl.signal,
        body: JSON.stringify({ q, lang: document.documentElement.lang, visitor: store.get(), page, passages: hits.map(h => ({ t: h.t, x: h.x, u: h.u })) }) });
      if (!r.ok) return null;
      const j = await r.json();
      return j && j.answer ? String(j.answer) : null;
    } catch (e) { return null; } finally { clearTimeout(timer); }
  }
  async function send(q) {
    q = q.trim().slice(0, 300); if (!q) return;
    say(esc(q), true).setAttribute('data-no-i18n', '');
    const wait = say('<span></span><span></span><span></span>'); wait.classList.add('typing');
    let hits = [];
    try { hits = window.AskGUTS ? await AskGUTS.search(q, 5) : []; } catch (e) {}
    let html;
    const ai = C.endpoint && hits.length ? await askServer(q, hits) : null;
    if (ai) {
      // [1]처럼 붙은 근거 번호를 그 자료로 가는 링크로
      const body = esc(ai).replace(/\n/g, '<br>').replace(/\[(\d)\]/g, (m, n) => hits[n - 1] ? `<a href="${esc(hits[n - 1].u)}" class="cite">[${n}]</a>` : m);
      html = `${body}<p class="ask-sub">${L('근거 자료', 'Sources')} <small>${L('AI 요약 · 틀릴 수 있어요', 'AI summary · may contain mistakes')}</small></p>${srcList(hits.slice(0, 5), false)}`;
    } else if (hits.length) {
      await new Promise(r => setTimeout(r, 350));
      html = `${L('공개 자료에서 가까운 내용을 찾았어요.', 'Here is what we found in the public GUTS materials.')}${srcList(hits.slice(0, 3), true)}`;
    } else {
      const hit = C.routes.find(([re]) => re.test(q));
      const [, t, u] = hit || [0, 'GUTS 소개', 'about.html'];
      html = `${L('딱 맞는 자료를 찾지 못했어요. 이 쪽에서 찾아보세요.', "We couldn't find a close match. Try this page.")}<br>→ <a href="${u}">${esc(L(t, window.I18N ? I18N.t(t) : t))}</a>`;
    }
    wait.remove(); say(html).setAttribute('data-no-i18n', '');
  }
  function open(q) {
    if (panel.hidden) reset();
    ask.classList.remove('away');
    panel.hidden = false; fab.setAttribute('aria-expanded', 'true'); fab.setAttribute('aria-label', 'Ask GUTS 챗봇 닫기');
    if (q) send(q); else setTimeout(() => input.focus({ preventScroll: true }), 50);
  }
  function close() { panel.hidden = true; fab.setAttribute('aria-expanded', 'false'); fab.setAttribute('aria-label', 'Ask GUTS 챗봇 열기'); fab.focus(); }
  fab.addEventListener('click', () => panel.hidden ? open() : close());
  $('.x', ask).addEventListener('click', close);
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && !panel.hidden) close(); });
  $('.ask-form', ask).addEventListener('submit', e => { e.preventDefault(); send(input.value); input.value = ''; });

  /* 한글 줄바꿈 보정: "Schools)는"처럼 닫는 괄호·따옴표 뒤 조사가 다음 줄 첫머리로 떨어지지 않게
     그 사이에 단어 결합 문자(U+2060, 보이지 않음)를 넣는다. 페이지 스크립트가 나중에 그린 글에도 적용. */
  const GLUE = /([)\]’”"'»])(?=[가-힣])/g;
  const glue = root => {
    const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, { acceptNode: n => n.parentElement && n.parentElement.closest('script,style,textarea,input,code,pre') ? 2 : 1 });
    for (let n; (n = w.nextNode());) if (GLUE.test(n.data)) { GLUE.lastIndex = 0; n.data = n.data.replace(GLUE, '$1\u2060'); }
  };
  addEventListener('DOMContentLoaded', () => {
    glue(document.body);
    new MutationObserver(ms => ms.forEach(m => m.addedNodes.forEach(n => n.nodeType === 1 ? glue(n) : n.nodeType === 3 && n.parentNode && glue(n.parentNode)))).observe(document.body, { childList: true, subtree: true });
  });

  /* 페이지 스크립트에서 쓰는 공용 도구 */
  window.G = { $, $$, esc, openChat: open, resetChat: reset, visitor, setVisitor: v => { store.set(v); }, page };
})();
