/* 멤버 스토리 카드 + 읽기 창 (People·Internship 공용)
   필요한 HTML: #story-q(질문 버튼 자리) #story-grid(카드 자리) dialog#story-dlg */
{
  const { $, esc } = G;
  const list = (GUTS.stories || []).filter(s => s.show !== false);
  const QS = ['나에게 GUTS란?', '꽈당 모먼트', '아이씨 나갈까', 'My Ambition'];
  let q = '';
  const sec = (s, key) => s.sections.find(x => x.label.includes(key));
  function draw() {
    $('#story-grid').innerHTML = list.map((s, i) => {
      const part = q && sec(s, q);
      if (q && !part) return '';
      return `<button type="button" class="card story press" data-i="${i}">
        <div class="cover">${Net.cover('story-' + s.id)}</div>
        <span class="tier">${esc(s.tier)}</span><h3>${esc(s.title)}</h3>
        <p>${esc(part ? part.text : s.excerpt)}</p></button>`;
    }).join('');
  }
  $('#story-q').innerHTML = ['', ...QS].map(k => `<button type="button" class="pill" data-q="${esc(k)}" aria-pressed="${k === ''}">${k || '전체'}</button>`).join('');
  $('#story-q').addEventListener('click', e => {
    const b = e.target.closest('[data-q]'); if (!b) return;
    q = b.dataset.q; $('#story-q').querySelectorAll('[data-q]').forEach(x => x.setAttribute('aria-pressed', x === b)); draw();
  });
  $('#story-grid').addEventListener('click', e => {
    const b = e.target.closest('[data-i]'); if (!b) return;
    const s = list[+b.dataset.i], d = $('#story-dlg');
    $('#dlg-tier').textContent = s.tier; $('#dlg-title').textContent = s.title;
    $('#dlg-body').innerHTML = s.sections.map(x => `<h4>${esc(x.label)}</h4><p>${esc(x.text)}</p>`).join('');
    d.showModal(); d.scrollTop = 0;
  });
  $('#story-dlg').addEventListener('click', e => { if (e.target.id === 'story-dlg') e.target.close(); });
  draw();
}
