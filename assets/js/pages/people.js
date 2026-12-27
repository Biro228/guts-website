/* People 페이지 그림 */
{
  const { $, esc } = G;
  const C = GUTS.collaborators;

  /* 머리 그림: 정돈된 동심원 — 가운데 PI, 안쪽 고리 GUTS 멤버(이름 없음), 바깥 고리 국제 협력 연구자(성만 표시)
     노드를 끌어 볼 수 있고, 놓으면 제자리로 돌아갑니다. */
  {
    const W = 600, H = 460, CX = 300, CY = 226;
    const short = n => n.replace(/^(.*?)\s((?:van den |de |van )?\S+)$/i, '$2');
    const nodes = [{ id: 'pi', label: 'Dr. Jingu Kim', r: 15, cls: 'sun', big: true, x: CX, y: CY, ax: CX, ay: CY, tip: 'PI · Dr. Jingu Kim', lo: [0, 36] }], links = [];
    const M = 16;
    for (let i = 0; i < M; i++) {
      const a = -Math.PI / 2 + (i + .5) / M * Math.PI * 2, x = CX + Math.cos(a) * 112, y = CY + Math.sin(a) * 96;
      nodes.push({ id: 'm' + i, r: 6, x, y, ax: x, ay: y, tip: 'GUTS 멤버' });
      links.push(['pi', 'm' + i, 0, 'spoke']);
      links.push(['m' + i, 'm' + ((i + 1) % M), 0, 'ring']);
    }
    C.forEach((n, i) => {
      const a = -Math.PI / 2 + i / C.length * Math.PI * 2, x = CX + Math.cos(a) * 250, y = CY + Math.sin(a) * 168;
      const top = Math.sin(a) < -.35, side = Math.abs(Math.cos(a)) > .8;
      nodes.push({ id: 'c' + i, r: 7.5, cls: 'alt', x, y, ax: x, ay: y, label: short(n), tip: n + ' · 국제 협력 연구자',
        ...(side ? { la: Math.cos(a) > 0 ? 'end' : 'start', lo: [Math.cos(a) > 0 ? -14 : 14, 0] } : top ? { lp: 'top' } : {}) });
      links.push(['pi', 'c' + i, 0, 'tie']);
    });
    // 선 길이는 배치된 거리 그대로(당김 없음)
    links.forEach(l => { const A = nodes.find(n => n.id === l[0]), B = nodes.find(n => n.id === l[1]); l[2] = Math.hypot(A.x - B.x, A.y - B.y); });
    Net.mount($('#net-people'), { nodes, links }, { w: W, h: H, charge: 30, anchor: .14, springBack: true, kMax: 1.45, label: 'Dr. Jingu Kim을 가운데 둔 멤버와 국제 협력 연구자 관계망', hint: '안쪽 고리 = 멤버 · 바깥 고리 = 국제 협력 연구자' });
  }

  /* 협력 연구자 이름표 */
  $('#names').innerHTML = C.map(n => `<span class="tag">${esc(n)}</span>`).join('');

  /* 부산–유럽 연결 지도 (실제 지도가 아닌 위치 개념도) */
  {
    const cities = [
      ['busan', '부산 Busan', 540, 230], ['nijmegen', '나이메헌 Nijmegen', 110, 250], ['utrecht', '위트레흐트 Utrecht', 60, 175],
      ['groningen', '흐로닝언 Groningen', 150, 110], ['turku', '투르쿠 Turku', 300, 60]
    ];
    const tips = { busan: 'GUTS · 부산교육대학교', nijmegen: 'Radboud University — 2024.01 첫 사례연구 발표, Peer Lab', utrecht: 'Utrecht', groningen: 'Groningen', turku: 'University of Turku — INVEST' };
    const items = cities.map(([id, label, x, y]) => id === 'busan'
      ? { id, logo: 'monogram', tone: 'light', size: 'lg', label, tip: tips[id], x: 520, y: 200 }
      : { id, icon: 'pin', size: 'md', label, tip: tips[id], ...{ nijmegen: { x: 180, y: 260 }, utrecht: { x: 70, y: 180 }, groningen: { x: 200, y: 90 }, turku: { x: 360, y: 45 } }[id] });
    items.push({ id: 'fly', icon: 'plane', tone: 'sun', size: 'sm', label: '교류', tip: '2024.01 Radboud 첫 사례연구 발표 이후, 네덜란드·핀란드 연구자들과 공동 연구와 방문을 이어 갑니다.', x: 370, y: 200 });
    Glyph.board($('#net-world'), { w: 600, h: 320, items, links: [['busan', 'fly'], ['fly', 'nijmegen'], ['fly', 'turku'], ['nijmegen', 'utrecht'], ['nijmegen', 'groningen'], ['groningen', 'turku']], label: '부산과 네덜란드·핀란드 협력 도시를 잇는 연결도', hint: '위치는 개념도입니다. 도시를 눌러 보세요.' });
  }

  /* 멤버 카드 (data/content.js 의 GUTS.members 가 채워지면 표시) */
  const M = GUTS.members || [];
  if (M.length) {
    $('#member-tabs').hidden = false;
    const draw = b => { $('#member-grid').innerHTML = M.filter(m => !b || m.branch === b).map(m => `
      <article class="card"><h3>${esc(m.name)}</h3>
      <div class="small">${[m.affil, m.branch, m.role].filter(Boolean).map(esc).join(' · ')}</div>
      <div style="margin-top:8px">${(m.topics || []).map(t => `<span class="tag">${esc(t)}</span>`).join('')}</div></article>`).join(''); };
    $('#member-tabs').addEventListener('click', e => { const b = e.target.closest('[data-branch]'); if (!b) return; $('#member-tabs').querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', x === b)); draw(b.dataset.branch); });
    draw('');
  }
}
