/* News 페이지 — 목록은 data/content.js 의 GUTS.news */
{
  const { $, esc } = G;
  const N = GUTS.news, cats = [...new Set(N.map(n => n.cat).filter(Boolean))];
  let cur = '';
  const f = $('#news-filter');
  if (cats.length > 1) {
    f.innerHTML = ['', ...cats].map(c => `<button type="button" class="pill" data-cat="${esc(c)}" aria-pressed="${c === cur}">${esc(c || '전체')}</button>`).join('');
    f.addEventListener('click', e => { const b = e.target.closest('[data-cat]'); if (!b) return; cur = b.dataset.cat; render(); });
  } else f.remove();
  function render() {
    const list = N.filter(n => !cur || n.cat === cur);
    f.querySelectorAll('[data-cat]').forEach(b => b.setAttribute('aria-pressed', b.dataset.cat === cur));
    $('#news-count').textContent = `${list.length}건`;
    $('#news-all').innerHTML = list.map(n => `
      <li><div class="meta">${n.date ? `<time>${esc(n.date)}</time>` : ''}${n.cat ? `<span class="cat">${esc(n.cat)}</span>` : ''}</div>
      <div><h3>${esc(n.title)}</h3>${n.desc ? `<p class="muted">${esc(n.desc)}</p>` : ''}</div></li>`).join('');
  }
  render();
}
