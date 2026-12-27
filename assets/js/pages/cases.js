/* 사례연구 아카이브 — 데이터는 data/library.js 의 GUTS.cases / caseStats (필터 선택지도 여기서 자동으로 만들어짐) */
{
  const { $, esc } = G;
  const S = GUTS.caseStats, C = GUTS.cases, TY = GUTS.caseTypes, T = GUTS.talks.items, L = GUTS.literature;

  Net.classDemo($('#net-case'), $('#demo-ctl'), 'bridge-case', { n: 24, groups: 2, cross: 4 });

  /* 학기별 막대 */
  $('#asof').textContent = S.asOf;
  const max = Math.max(...S.groups.concat(S.pending).map(g => g.n));
  $('#bars').innerHTML = S.groups.map(g => [g, '']).concat(S.pending.map(g => [g, 'pending'])).map(([g, c]) =>
    `<div class="stat-bar ${c}"><span>${esc(g.label)}</span><div class="track"><div class="fill" style="width:${(g.n / max * 100).toFixed(1)}%"></div></div><b>${g.n}건</b></div>`).join('');

  /* 주제 → 아이콘, 관련 문헌 축, 관련 강연 주제 */
  const TOPIC = {
    '친구관계 네트워크': ['network', 'Networks & Methods', '친구관계 네트워크'],
    '인기·사회적 선호': ['users', 'Peer Dynamics', '인기·사회적 선호'],
    '공격성·괴롭힘': ['shield', 'Bullying', '공격성·괴롭힘'],
    '교사의 역할·SDM': ['teacher', 'Teacher & SDM', '교사의 역할·사회적 역동 관리'],
    '자리배치': ['seat', 'Teacher & SDM', '교사의 역할·사회적 역동 관리'],
    '학급 풍토·또래공동체의식': ['school', 'Peer Context', '학급 풍토·규범'],
    '교사-학생 관계(QTI)': ['teacher', 'Teacher & SDM', '교사의 역할·사회적 역동 관리'],
    'EBD 학생': ['heart', 'EBD', '']
  };
  const iconOf = c => (TOPIC[c.topics[0]] || ['clipboard'])[0];
  function related(c) {
    const ax = [...new Set(c.topics.map(t => (TOPIC[t] || [])[1]).filter(Boolean))];
    const papers = ax.slice(0, 2).flatMap(a => (L.find(x => x.axis === a)?.papers || []).filter(p => p.about).slice(0, 2));
    const tt = new Set(c.topics.map(t => (TOPIC[t] || [])[2]).filter(Boolean));
    const talks = T.map((t, i) => [t, i]).filter(([t]) => t.topics.some(x => tt.has(x))).sort((a, b) => b[0].topics.filter(x => tt.has(x)).length - a[0].topics.filter(x => tt.has(x)).length || b[0].yr - a[0].yr).slice(0, 2);
    const same = C.filter(o => o !== c && o.ready !== false && o.topics.some(t => c.topics.includes(t))).slice(0, 3);
    return { papers, talks, same };
  }

  /* 필터 */
  const F = [
    ['sem', '학기', c => [c.sem]], ['level', '학년', c => [c.level]], ['type', '유형', c => [TY[c.type]]],
    ['topic', '주제', c => c.topics], ['method', '방법', c => c.methods]
  ];
  const sel = {};
  $('#filter-rows').innerHTML = F.map(([k, label, get]) => {
    const opts = [...new Set(C.flatMap(get).filter(Boolean))].sort();
    if (opts.length < 2) return '';
    return `<div class="row" data-f="${k}"><span>${label}</span><button type="button" class="pill" data-v="" aria-pressed="true">전체</button>${opts.map(o => `<button type="button" class="pill" data-v="${esc(o)}" aria-pressed="false">${esc(o)}</button>`).join('')}</div>`;
  }).join('');
  $('#filter-rows').addEventListener('click', e => {
    const b = e.target.closest('[data-v]'); if (!b) return;
    const row = b.closest('[data-f]'); sel[row.dataset.f] = b.dataset.v;
    row.querySelectorAll('[data-v]').forEach(x => x.setAttribute('aria-pressed', x === b)); draw();
  });
  $('#q').addEventListener('input', draw);

  const meta = c => [c.sem === '별도' ? '별도 사례' : c.sem + '학기', c.level, c.size, c.school].filter(Boolean).join(' · ');
  function draw() {
    const q = $('#q').value.trim().toLowerCase();
    const list = C.filter(c => F.every(([k, , get]) => !sel[k] || get(c).includes(sel[k])) &&
      (!q || [c.q, c.ctx, c.level, ...(c.notes || []), ...(c.student || []), ...c.topics, ...c.methods, c.sem].map(x => x + ' ' + I18N.t(x || '')).join(' ').toLowerCase().includes(q)));
    $('#count').textContent = `${list.length}건 표시`;
    $('#case-grid').innerHTML = list.length ? list.map(c => `
      <article class="card case${c.ready === false ? ' pending' : ''}" id="${c.id}">
        <div class="case-top"><span class="ic-badge${c.type === 'int' ? ' sun' : ''}">${Glyph.icon(iconOf(c))}</span>
          <div class="meta">${esc(meta(c) || c.sem + '학기')}<br><span>${esc(TY[c.type])}</span>${c.ready === false ? '<span class="badge">정리 중</span>' : ''}</div></div>
        <h3>${esc(c.q)}</h3>
        ${c.ctx ? `<p class="ctx">${esc(c.ctx)}</p>` : '<p class="ctx muted">2026-1 Internal Workshop 발표. 학급 정보와 발견은 정리 중입니다.</p>'}
        <div class="tags">${c.topics.concat(c.methods).map(t => `<span class="tag">${esc(t)}</span>`).join('')}</div>
        ${c.ready === false ? '' : `<button type="button" class="btn sm" data-case="${c.id}" aria-haspopup="dialog">사례 자세히 보기</button>`}
      </article>`).join('') : '<div class="empty">조건에 맞는 사례가 없어요. 필터를 바꿔 보세요.</div>';
  }
  draw();

  /* 상세 보기 (dialog.sheet) */
  const dlg = document.createElement('dialog'); dlg.className = 'sheet case-dlg'; dlg.setAttribute('aria-labelledby', 'dlg-t'); document.body.appendChild(dlg);
  const sec = (title, html) => html ? `<h4>${title}</h4>${html}` : '';
  const ul = a => a && a.length ? `<ul class="dot-list">${a.map(x => `<li>${esc(x)}</li>`).join('')}</ul>` : '';
  function openCase(id, push) {
    const c = C.find(x => x.id === id); if (!c || c.ready === false) return;
    const r = related(c);
    dlg.innerHTML = `<div class="head"><div><span class="small muted">${esc(c.id)} · ${esc(TY[c.type])}</span><h3 id="dlg-t">${esc(c.q)}</h3></div><button type="button" data-close aria-label="닫기">×</button></div>
      <div class="body">
        <p class="case-meta">${Glyph.icon(iconOf(c))}<span>${esc(meta(c))}</span></p>
        ${sec('학급 맥락 <small>익명</small>', `<p>${esc(c.ctx)}</p>`)}
        ${sec('측정 설계', (c.student?.length ? `<p class="sub">학생 응답</p>${ul(c.student)}` : '') + (c.teacher?.length ? `<p class="sub">교사 응답</p>${ul(c.teacher)}` : ''))}
        ${sec('수집 방법', c.how ? `<p>${esc(c.how)}</p>` : '')}
        ${sec('분석·시각화', c.tools?.length ? `<div>${c.tools.map(t => `<span class="tag">${esc(t)}</span>`).join('')}</div>` : '')}
        ${sec('관찰·발견', c.notes?.length ? `<ol class="find">${c.notes.map(n => `<li>${esc(n)}</li>`).join('')}</ol>` : '<p class="muted">발견 요약은 정리 중입니다.</p>')}
        ${c.tip ? `<div class="tipbox"><b>교실 시사점</b><p>${esc(c.tip)}</p></div>` : ''}
        ${sec('함께 읽고 들을 것', `<ul class="rel">
          ${r.papers.map(p => `<li>${Glyph.icon('book')}<span><a href="kb.html#literature">${esc(p.id)}</a> ${esc(p.about)}${p.doi ? ` <a href="https://doi.org/${esc(p.doi)}" target="_blank" rel="noopener">논문</a>` : ''}</span></li>`).join('')}
          ${r.talks.map(([t, i]) => `<li>${Glyph.icon('play')}<span><a href="kb.html#talk-${i}">${esc(t.sp.split(/[,(]/)[0])} · ${esc(t.t)}</a> <a href="${esc(t.url)}" target="_blank" rel="noopener">유튜브</a></span></li>`).join('')}
        </ul>`)}
        ${r.same.length ? sec('같은 주제의 다른 사례', `<ul class="rel">${r.same.map(o => `<li>${Glyph.icon(iconOf(o))}<span><a href="#${o.id}" data-case="${o.id}">${esc(o.level)} · ${esc(o.q)}</a></span></li>`).join('')}</ul>`) : ''}
        <p class="small muted" style="margin-top:28px">학교는 기호로만 표기했고, 학생 이름·진단 정보·원자료는 공개하지 않습니다.</p>
      </div>`;
    if (!dlg.open) dlg.showModal();
    dlg.querySelector('.body').scrollTop = 0; dlg.scrollTop = 0;
    if (push !== false) history.replaceState(null, '', '#' + id);
  }
  document.addEventListener('click', e => {
    const b = e.target.closest('[data-case]'); if (!b) return;
    e.preventDefault(); openCase(b.dataset.case);
  });
  dlg.addEventListener('click', e => { if (e.target.closest('[data-close]') || e.target === dlg) dlg.close(); });
  dlg.addEventListener('close', () => history.replaceState(null, '', location.pathname + location.search));
  if (/^#GC-/.test(location.hash)) openCase(location.hash.slice(1), false);

  addEventListener('claude:export', e => e.detail.setRows('#case-grid', C.map(c => ({ 사례: c.id, 학기: c.sem, 학년: c.level, 유형: TY[c.type], 연구질문: c.q, 학급맥락: c.ctx || '', 교실시사점: c.tip || '', 태그: c.topics.concat(c.methods).join(', '), 상태: c.ready === false ? '정리 중' : '공개' }))));
}
