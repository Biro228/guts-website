/* Ask GUTS 검색 엔진 (서버 없이 브라우저 안에서 동작)
   - 공개 자료만 씀: data/*.js(강연·문헌·사례·소식·연혁·멤버 이야기)와 사이트 각 쪽의 본문(⬜ .todo 제외).
   - 한국어는 글자 두 개씩 끊어(bigram) 비교하고, BM25로 점수를 매김. 영어 낱말도 함께 색인.
   - AskGUTS.search(질문, 개수) → [{t: 제목, x: 본문, u: 링크, s: 점수, snip: 대표 문장}]
   - 사이트 쪽 본문은 처음 질문할 때 한 번만 불러옴(같은 사이트의 HTML을 읽음). */
(function () {
  const G = window.GUTS || {};
  const HANGUL = /[\uac00-\ud7a3]/;
  const PAGES = ['about', 'guts', 'internship', 'research', 'kb', 'cases', 'people', 'news', 'index'];
  const STOP = new Set(['the', 'a', 'an', 'of', 'and', 'or', 'to', 'in', 'on', 'for', 'is', 'are', 'what', 'how', 'do', 'does', 'i', 'my', 'me', 'can', 'with', 'about', 'it', 'be', 'you', 'your', 'gut', 'guts']);
  const KSTOP = new Set(['어떻', '떻게', '하나', '나요', '인가', '가요', '있나', '해요', '해주', '주세', '세요', '은뭐', '뭐예', '예요', '무엇', '알려', '려주', '궁금', '금해']);

  function tokens(s) {
    s = String(s || '').toLowerCase().replace(/[\u2060\u200b]/g, '');
    const out = [];
    s.replace(/[\uac00-\ud7a3]+|[a-z0-9]+/g, w => {
      if (HANGUL.test(w)) {
        if (w.length === 1) { if (!'가는은이를을의에도와과로나요'.includes(w)) out.push(w); return ''; }
        for (let i = 0; i < w.length - 1; i++) { const b = w.slice(i, i + 2); if (!KSTOP.has(b)) out.push(b); }
      } else {
        if (w.length < 2 || STOP.has(w)) return '';
        out.push(w.length > 4 ? w.replace(/(ies|es|s|ing|ed)$/, '') : w);
      }
      return '';
    });
    return out;
  }
  const clip = (s, n) => (s = String(s || '').replace(/\s+/g, ' ').trim()).length > n ? s.slice(0, n - 1) + '…' : s;
  // 영어 화면: 제목은 ' · '로 나눈 조각마다 사전을 찾아 옮김(짧은 낱말도 맞도록)
  const tr = s => (window.I18N && I18N.lang === 'en' ? String(s).split(' · ').map(x => I18N.t(x)).join(' · ') : s);

  // ---------- 자료 → 단락 ----------
  function fromData() {
    const P = [], add = (t, x, u, w) => { if (t || x) P.push({ t: clip(t, 140), x: clip(x, 900), u, w: w || 1 }); };
    (G.talks && G.talks.items || []).forEach(k => add(`${k.t} — ${k.sp} (${k.ev} ${k.yr})`, [k.about, ...(k.pts || []), (k.topics || []).join(', ')].join(' '), 'kb.html#talks'));
    (G.literature || []).forEach(a => a.papers.forEach(p => add(`${p.id} ${p.t}`, `${a.ko}(${a.axis}) · ${p.about || ''} ${p.v || ''}`, 'kb.html#literature')));
    (G.cases || []).filter(c => c.ready !== false).forEach(c => add(`${c.id} · ${c.q}`, [c.ctx, ...(c.notes || []), c.tip, (c.student || []).join(', '), (c.topics || []).join(', '), (c.methods || []).join(', ')].filter(Boolean).join(' '), 'cases.html#' + c.id));
    (G.news || []).forEach(n => add(`${n.date} ${n.title}`, n.desc, 'news.html'));
    if (G.timeline) add('GUTS 연혁', G.timeline.map(t => t.join(' ')).join(' · '), 'about.html');
    if (G.recruit) add(G.recruit.title || 'GUTS Internship 모집 안내', [G.recruit.status, G.recruit.body, G.recruit.email].filter(Boolean).join(' '), 'internship.html', 1.3);
    if (G.collaborators && G.collaborators.length) add('국제 협력 연구자', G.collaborators.join(', '), 'people.html');
    if (G.courses && G.courses.length) add('대학원 교육과정 과목', G.courses.map(c => c[0]).join(', '), 'guts.html');
    (G.stories || []).filter(s => s.show !== false).forEach(s => add(`${s.tier} · ${s.title}`, s.excerpt, 'people.html', .7));
    return P;
  }
  // 쪽 본문: 제목(h2·h3)마다 한 단락. 가까운 id로 바로가기.
  function fromHTML(html, page) {
    const doc = new DOMParser().parseFromString(html, 'text/html'), P = [];
    doc.querySelectorAll('.todo, .title-en, .sr, script, style, nav, header, footer, .site-header, .site-footer, [aria-hidden=true]').forEach(e => e.remove());
    const main = doc.querySelector('main') || doc.body;
    let cur = null;
    const idOf = el => { const s = el.closest('[id]'); return s ? '#' + s.id : ''; };
    const flush = () => { if (cur && cur.x.trim().length > 20) P.push({ t: clip(cur.t, 140), x: clip(cur.x, 900), u: page + '.html' + cur.id, w: 1.1 }); };
    main.querySelectorAll('h1, h2, h3, p, li, dt, dd, summary, td, th, figcaption, blockquote').forEach(el => {
      if (el.closest('li') && el.tagName !== 'LI') return;           // li 안의 p는 li로 한 번만
      const text = el.textContent.replace(/\s+/g, ' ').trim(); if (!text) return;
      if (/^H[123]$/.test(el.tagName)) {
        flush();
        const sec = el.closest('section'), h2 = sec && sec.querySelector('h2');
        cur = { t: el.tagName === 'H3' && h2 && h2 !== el ? h2.textContent.trim() + ' · ' + text : text, x: '', id: idOf(el) };
      } else if (cur) {
        if (cur.x.length > 700) { flush(); cur = { t: cur.t, x: '', id: cur.id }; }
        cur.x += ' ' + text;
      }
    });
    flush();
    return P;
  }

  // ---------- BM25 ----------
  let docs = null, df = null, avg = 0, ready = null;
  function index(list) {
    docs = list.map(p => {
      const en = window.I18N && I18N.lang === 'en' ? ' ' + I18N.t(p.t) + ' ' + I18N.t(p.x) : '';
      const tk = tokens(p.t + ' ' + p.t + ' ' + p.x + en), tf = new Map();
      tk.forEach(w => tf.set(w, (tf.get(w) || 0) + 1));
      return Object.assign(p, { tf, len: tk.length });
    });
    df = new Map(); docs.forEach(d => d.tf.forEach((n, w) => df.set(w, (df.get(w) || 0) + 1)));
    avg = docs.reduce((n, d) => n + d.len, 0) / Math.max(docs.length, 1);
  }
  function load() {
    if (ready) return ready;
    const base = fromData();
    index(base.slice());
    ready = Promise.all(PAGES.map(p => fetch(p + '.html').then(r => r.ok ? r.text() : '').then(h => h ? fromHTML(h, p) : []).catch(() => [])))
      .then(lists => { index(base.concat(...lists)); return docs.length; })
      .catch(() => docs.length);
    return ready;
  }
  function score(q) {
    const qt = [...new Set(tokens(q))], N = docs.length, k1 = 1.2, b = .75;
    if (!qt.length) return [];
    return docs.map(d => {
      let s = 0, hit = 0;
      qt.forEach(w => { const f = d.tf.get(w); if (!f) return; hit++; const idf = Math.log(1 + (N - df.get(w) + .5) / (df.get(w) + .5)); s += idf * f * (k1 + 1) / (f + k1 * (1 - b + b * d.len / avg)); });
      return { d, s: s * d.w * (.5 + .5 * hit / qt.length), hit };
    }).filter(r => r.s > 0).sort((a, b) => b.s - a.s);
  }
  // 질문 낱말이 가장 많이 든 문장을 대표 문장으로
  function snippet(d, q) {
    const qt = new Set(tokens(q)), text = tr(d.x);
    const sents = text.split(/(?<=[.!?。]|다\.|요\.)\s+/).filter(s => s.length > 8);
    let best = sents[0] || text, bs = -1;
    sents.forEach(s => { const n = tokens(s).filter(w => qt.has(w)).length; if (n > bs) { bs = n; best = s; } });
    return clip(best, 180);
  }
  async function search(q, k) {
    await load();
    const r = score(q);
    if (!r.length) return [];
    const top = r[0].s, seen = new Set(), out = [];
    for (const { d, s } of r) {
      if (s < top * .35 || out.length >= (k || 3)) break;
      const key = d.u + '|' + d.t; if (seen.has(key)) continue; seen.add(key);
      out.push({ t: tr(d.t), x: tr(d.x), u: d.u, s: +s.toFixed(2), snip: snippet(d, q) });
    }
    return out;
  }
  window.AskGUTS = { search, load, tokens, _docs: () => docs };
})();
