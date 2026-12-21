/* 사례연구 아카이브 — 필터 선택지는 data/content.js 의 GUTS.cases 에서 자동으로 만들어집니다. */
{
  const { $, esc } = G;
  const S = GUTS.caseStats, C = GUTS.cases, TY = GUTS.caseTypes;

  Net.classDemo($('#net-case'), $('#demo-ctl'), 'bridge-case', { n: 24, groups: 2, cross: 4 });

  /* 학기별 막대 */
  $('#asof').textContent = S.asOf;
  const max = Math.max(...S.groups.concat(S.pending).map(g => g.n));
  $('#bars').innerHTML = S.groups.map(g => [g, '']).concat(S.pending.map(g => [g, 'pending'])).map(([g, c]) =>
    `<div class="bar ${c}"><span>${esc(g.label)}</span><div class="track"><div class="fill" data-w="${g.n / max * 100}"></div></div><b>${g.n}건</b></div>`).join('');
  const fills = [...document.querySelectorAll('.fill')];
  new IntersectionObserver((es, o) => { if (es[0].isIntersecting) { fills.forEach(f => f.style.width = f.dataset.w + '%'); o.disconnect(); } }).observe($('#bars'));

  /* 필터 */
  const F = [
    ['sem', '학기', c => [c.sem]], ['level', '학교급·학년', c => [c.level]], ['type', '유형', c => [TY[c.type]]],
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

  function draw() {
    const q = $('#q').value.trim().toLowerCase();
    const list = C.filter(c => F.every(([k, , get]) => !sel[k] || get(c).includes(sel[k])) &&
      (!q || [c.q, ...c.topics, ...c.methods, c.sem].join(' ').toLowerCase().includes(q)));
    $('#count').textContent = `${list.length}건 표시`;
    $('#case-grid').innerHTML = list.length ? list.map(c => `
      <article class="card case">
        <div class="cover">${Net.cover(c.id)}</div>
        <div class="meta">${esc([c.sem, c.level, TY[c.type]].filter(Boolean).join(' · '))}${c.ready ? '' : '<span class="badge">정리 중</span>'}</div>
        <h3>${esc(c.q)}</h3>
        <div>${c.topics.concat(c.methods).map(t => `<span class="tag">${esc(t)}</span>`).join('')}</div>
      </article>`).join('') : '<div class="empty">조건에 맞는 사례가 없어요. 필터를 바꿔 보세요.</div>';
  }
  draw();

  addEventListener('claude:export', e => e.detail.setRows('#case-grid', C.map(c => ({ 학기: c.sem, 유형: TY[c.type], 연구질문: c.q, 태그: c.topics.concat(c.methods).join(', '), 상태: c.ready ? '공개' : '정리 중' }))));
}
