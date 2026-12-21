/* People 페이지 그림 */
{
  const { $, esc } = G;
  const C = GUTS.collaborators;

  /* 머리 그림: PI를 가운데 둔 사람들의 관계망 (이름은 국제 협력 연구자만 표시) */
  {
    const nodes = [{ id: 'pi', label: '김진구', r: 14, cls: 'sun', big: true, x: 300, y: 200, fixed: true, tip: 'PI · 김진구 Jingu Kim' }], links = [];
    C.forEach((n, i) => { nodes.push({ id: 'c' + i, r: 7, cls: 'alt', tip: n + ' · 국제 협력 연구자' }); links.push(['pi', 'c' + i, 140]); if (i) links.push(['c' + i, 'c' + (i - 1), 90]); });
    for (let i = 0; i < 16; i++) { nodes.push({ id: 'm' + i, r: 6, tip: 'GUTS 멤버' }); links.push(['pi', 'm' + i, 70]); if (i % 2) links.push(['m' + i, 'm' + (i - 1), 40]); }
    Net.mount($('#net-people'), { nodes, links }, { label: '김진구 교수를 가운데 둔 멤버와 협력 연구자 관계망', hint: '흰 노드 국제 협력 연구자 · 네이비 노드 멤버' });
  }

  /* 협력 연구자 이름표 */
  $('#names').innerHTML = C.map(n => `<span class="tag" style="font-size:14px;padding:6px 10px">${esc(n)}</span>`).join('');

  /* 부산–유럽 연결 지도 (실제 지도가 아닌 위치 개념도) */
  {
    const cities = [
      ['busan', '부산 Busan', 540, 230], ['nijmegen', '나이메헌 Nijmegen', 110, 250], ['utrecht', '위트레흐트 Utrecht', 60, 175],
      ['groningen', '흐로닝언 Groningen', 150, 110], ['turku', '투르쿠 Turku', 300, 60]
    ];
    const tips = { busan: 'GUTS · 부산교육대학교', nijmegen: 'Radboud University — 2024.01 첫 사례연구 발표, Peer Lab', utrecht: 'Utrecht', groningen: 'Groningen', turku: 'University of Turku — INVEST' };
    const nodes = cities.map(([id, label, x, y]) => ({ id, label, x, y, ax: x, ay: y, r: id === 'busan' ? 16 : 11, cls: id === 'busan' ? 'sun' : 'alt', big: true, tip: tips[id] }));
    const links = cities.slice(1).map(c => ['busan', c[0], 420]).concat([['nijmegen', 'utrecht', 80], ['nijmegen', 'groningen', 140], ['groningen', 'turku', 160]]);
    Net.mount($('#net-world'), { nodes, links }, { h: 320, charge: 200, label: '부산과 네덜란드·핀란드 협력 도시를 잇는 연결도', hint: '위치는 개념도입니다' }).svg.classList.add('flow');
  }

  /* 멤버 카드 (data/content.js 의 GUTS.members 가 채워지면 표시) */
  const M = GUTS.members || [];
  if (M.length) {
    $('#member-tabs').hidden = false;
    const draw = b => { $('#member-grid').innerHTML = M.filter(m => !b || m.branch === b).map(m => `
      <article class="card"><div class="cover">${Net.cover('m-' + m.name)}</div><h3 style="font-family:var(--sans)">${esc(m.name)}</h3>
      <div class="small">${esc(m.affil || '')} · ${esc(m.branch)}${m.role ? ' · ' + esc(m.role) : ''}</div>
      <div style="margin-top:8px">${(m.topics || []).map(t => `<span class="tag">${esc(t)}</span>`).join('')}</div></article>`).join(''); };
    $('#member-tabs').addEventListener('click', e => { const b = e.target.closest('[data-branch]'); if (!b) return; $('#member-tabs').querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', x === b)); draw(b.dataset.branch); });
    draw('');
  }
}
