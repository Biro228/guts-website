/* People 페이지 그림 */
{
  const { $, esc } = G;
  const C = GUTS.collaborators;

  /* 머리 그림: Dr. Jingu Kim과 국제 협력 연구자 관계망(멤버는 넣지 않음)
     가운데서 가까울수록 함께한 연구가 많음 — 노션 People(Dr.Jingu Kim, GUTS Networks, Collaboration) 기준
       1겹: 공저 논문 또는 추천인   2겹: 머물렀던 연구 그룹(Radboud·Turku)의 동료   3겹: 그 밖의 네트워크
     연구자끼리의 선: 실선 = 공동 연구(공저·NLS), 점선 = 같은 기관 */
  {
    const W = 600, H = 470, CX = 300, CY = 235;
    // 함께 연구한 무리끼리 모아 두고(오른쪽 Radboud, 아래 Caravita·Sijtsema·Rambaran 공저, 왼쪽 Turku, 위 그 밖의 네트워크),
    // 무리 안 노드 사이를 넉넉히 벌려 연구자끼리의 선이 잘 보이게 함. 가운데와의 거리 = 함께한 연구의 정도(겹)
    const P = { // 이름: [겹, x, y, 소속, 관계, 이름표 위치 r|l|t|b]
      'Toon Cillessen': [0, 418, 200, 'Radboud University', '공저 2편 · 추천인', 'b'],
      'Tessa Lansu': [1, 500, 118, 'Radboud University', 'Radboud 또래관계 연구실', 'r'],
      'Yvonne van den Berg': [1, 524, 236, 'Radboud University', 'Radboud 또래관계 연구실', 'b'],
      'Ashwin Rambaran': [1, 488, 352, 'Radboud University', 'Radboud 또래관계 연구실', 'r'],
      'Jelle Sijtsema': [0, 382, 300, 'Tilburg University · University of Groningen', '공저 · 추천인', 'r'],
      'Simona Caravita': [0, 316, 380, 'University of Stavanger', '공저 · 추천인', 'l'],
      'Christina Salmivalli': [0, 196, 300, 'University of Turku', '추천인 · Turku INVEST 펠로십', 'b'],
      'Claire Garandeau': [0, 190, 176, 'University of Turku', '추천인', 't'],
      'Sarah Malamut': [1, 84, 238, 'University of Turku', 'Turku 연구 그룹', 'l'],
      'Theo Klimstra': [2, 92, 70, 'Tufts University', 'GUTS 네트워크', 't'],
      'Dawn DeLay': [2, 226, 38, 'Arizona State University', 'GUTS 네트워크', 'r'],
      'Tim Mainhard': [2, 330, 52, 'Leiden University', 'GUTS 네트워크', 'r'],
      'Chloé Tolmatcheff': [2, 504, 40, '', 'GUTS 네트워크', 'b']
    };
    const E = [ // 연구자끼리
      ['Toon Cillessen', 'Tessa Lansu', 'co'], ['Toon Cillessen', 'Yvonne van den Berg', 'co'], ['Tessa Lansu', 'Yvonne van den Berg', 'co'],
      ['Toon Cillessen', 'Ashwin Rambaran', 'inst'], ['Toon Cillessen', 'Claire Garandeau', 'co'],
      ['Christina Salmivalli', 'Claire Garandeau', 'co'], ['Christina Salmivalli', 'Sarah Malamut', 'inst'], ['Claire Garandeau', 'Sarah Malamut', 'inst'],
      ['Simona Caravita', 'Jelle Sijtsema', 'co'], ['Simona Caravita', 'Ashwin Rambaran', 'co'], ['Jelle Sijtsema', 'Ashwin Rambaran', 'co']
    ];
    const short = n => n.replace(/^\S+\s/, '');
    const nodes = [{ id: 'pi', label: 'Dr. Jingu Kim', r: 16, cls: 'sun', big: true, x: CX, y: CY, ax: CX, ay: CY, tip: 'Dr. Jingu Kim · 부산교육대학교', lo: [0, 36] }], links = [];
    C.forEach(n => {
      const d = P[n]; if (!d) return;
      const [tier, x, y, aff, rel, lp] = d;
      nodes.push({ id: n, label: short(n), r: [10, 8, 6.5][tier], cls: tier ? 'alt' : 'alt talk', x, y, ax: x, ay: y,
        tip: `${n}${aff ? ' · ' + aff : ''} — ${rel}`,
        ...(lp === 'r' ? { la: 'start', lo: [15, 0] } : lp === 'l' ? { la: 'end', lo: [-15, 0] } : lp === 't' ? { lp: 'top' } : {}) });
      links.push(['pi', n, 0, 'k' + (tier + 1)]);
    });
    E.forEach(([a, b, t]) => links.push([a, b, 0, t]));
    const by = Object.fromEntries(nodes.map(n => [n.id, n]));
    links.forEach(l => { if (by[l[0]] && by[l[1]]) l[2] = Math.hypot(by[l[0]].x - by[l[1]].x, by[l[0]].y - by[l[1]].y); });
    Net.mount($('#net-people'), { nodes, links }, { w: W, h: H, charge: 30, anchor: .14, springBack: true, kMax: 1.45,
      label: 'Dr. Jingu Kim과 국제 협력 연구자 13명의 관계망. 가운데에 가까울수록 함께한 연구가 많음',
      hint: '실선 = 공동 연구 · 점선 = 같은 기관 · 가까울수록 함께한 연구 많음' });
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
