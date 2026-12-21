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
  const nodes = TOP.map(([id, en, ko], i) => {
    const a = -Math.PI / 2 + i / 5 * Math.PI * 2;
    return { id, label: ko, tip: en, r: 15, cls: 'sun', big: true, x: 300 + Math.cos(a) * 150, y: 200 + Math.sin(a) * 140, ax: 300 + Math.cos(a) * 150, ay: 200 + Math.sin(a) * 140 };
  });
  const links = [];
  TOP.forEach((t, i) => links.push([t[0], TOP[(i + 1) % 5][0], 180]));
  P.forEach(([id, name, ts]) => { nodes.push({ id, r: 9, cls: 'alt', tip: '프로젝트 · ' + name, label: '' }); ts.forEach(t => links.push([id, t, 90])); });
  const net = Net.mount($('#net-topics'), { nodes, links }, { label: '다섯 연구 주제와 프로젝트의 관계망', hint: '해바라기색 = 연구 주제 · 흰 노드 = 프로젝트', lock: true });

  $('#topic-cards').innerHTML = TOP.map(([id, en, ko]) => `<button type="button" class="card topic press" data-t="${id}" aria-pressed="false"><b>${esc(en)}</b><span>${esc(ko)}</span></button>`).join('');
  $('#topic-cards').addEventListener('click', e => {
    const b = e.target.closest('[data-t]'); if (!b) return;
    const on = b.getAttribute('aria-pressed') !== 'true';
    $$('[data-t]').forEach(x => x.setAttribute('aria-pressed', 'false')); b.setAttribute('aria-pressed', on);
    net.select(on ? b.dataset.t : null);
    if (on) $('#net-topics').scrollIntoView({ behavior: 'smooth', block: 'center' });
  });

  $$('[data-cover]').forEach(c => c.innerHTML = Net.cover('proj-' + c.dataset.cover));
  Net.classDemo($('#net-school'), $('#demo-ctl'), 'partner-school', { n: 24, groups: 3, h: 360 });
}
