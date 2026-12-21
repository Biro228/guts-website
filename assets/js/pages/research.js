/* Research 페이지 그림 */
{
  const { $, $$, esc } = G;
  // 연구 주제 (문헌 지도 5개 축과 동일) — 프로젝트 연결은 아래 P 의 topics 로 정합니다.
  const TOP = [
    ['context', 'Peer Context', '또래맥락'], ['dynamics', 'Peer Dynamics', '또래역동'],
    ['teacher', 'Teacher as Socializing Agent & Social Dynamics Management', '교사의 역할'],
    ['ebd', 'Peer Relationships of Students with EBD', '정서·행동 어려움'], ['bully', 'Bullying Prevention & Intervention', '괴롭힘 예방·개입']
  ];
  const P = [
    ['p-ebd', 'EBD & Peer Relationships', ['ebd', 'context']], ['p-qti', 'QTI', ['teacher']], ['p-pti', 'Professional Teacher Identity', ['teacher']],
    ['p-school', 'GUTS School Project', ['context', 'dynamics', 'bully']], ['p-sf', 'SchoolFriends', ['context', 'dynamics']]
  ];
  const TI = { context: 'school', dynamics: 'network', teacher: 'teacher', ebd: 'heart', bully: 'shield' };
  const items = TOP.map(([id, en, ko], i) => { const a = -Math.PI / 2 + i / 5 * Math.PI * 2; return { id, icon: TI[id], tone: 'navy', label: ko, tip: en, x: 300 + Math.cos(a) * 200, y: 200 + Math.sin(a) * 165 }; });
  const PP = { 'p-ebd': ['heart', 215, 228], 'p-qti': ['chat', 300, 330], 'p-pti': ['pen', 515, 265], 'p-school': ['monogram', 300, 175], 'p-sf': ['data', 410, 80] };
  P.forEach(([id, name, ts]) => { const [ic, x, y] = PP[id]; items.push({ id, [ic === 'monogram' ? 'logo' : 'icon']: ic, tone: 'light', size: ic === 'monogram' ? 'md' : 'sm', label: name, tip: '프로젝트 · ' + name + ' — ' + ts.map(t => TOP.find(x => x[0] === t)[2]).join(', '), x, y }); });
  const links = [];
  P.forEach(([id, , ts]) => ts.forEach(t => links.push([id, t])));
  const net = Glyph.board($('#net-topics'), { w: 600, h: 400, items, links, label: '다섯 연구 주제와 프로젝트를 잇는 그림', hint: '네이비 = 연구 주제 · 밝은 칸 = 프로젝트', onPick: id => $$('[data-t]').forEach(x => x.setAttribute('aria-pressed', x.dataset.t === id)) });

  $('#topic-cards').innerHTML = TOP.map(([id, en, ko]) => `<button type="button" class="card topic press" data-t="${id}" aria-pressed="false"><b>${esc(en)}</b><span>${esc(ko)}</span></button>`).join('');
  $('#topic-cards').addEventListener('click', e => {
    const b = e.target.closest('[data-t]'); if (!b) return;
    const on = b.getAttribute('aria-pressed') !== 'true';
    $$('[data-t]').forEach(x => x.setAttribute('aria-pressed', 'false')); b.setAttribute('aria-pressed', on);
    net.select(on ? b.dataset.t : null);
    if (on) $('#net-topics').scrollIntoView({ behavior: 'smooth', block: 'center' });
  });

  Net.classDemo($('#net-school'), $('#demo-ctl'), 'partner-school', { n: 24, groups: 3, h: 360 });
}
