/* GUTS Internship 페이지 그림 */
{
  const { $, $$ } = G;
  const S = ['GUTS Begins', 'Research Seminar', 'Workshop 1·2', '사례연구', 'Internal Workshop', 'Open Workshop', 'GUTS Finale'];

  /* 1년 흐름: 단계 노드가 원으로 이어지고, 인턴(흰 노드)들이 그 사이를 오갑니다 */
  const cx = 300, cy = 200, R = 150, nodes = [], links = [];
  S.forEach((s, i) => {
    const a = -Math.PI / 2 + i / S.length * Math.PI * 2;
    nodes.push({ id: 's' + i, label: s, r: 11, cls: i === 0 || i === 6 ? 'sun' : '', big: true, x: cx + Math.cos(a) * R, y: cy + Math.sin(a) * R * .85, fixed: true, nodrag: true });
    links.push(['s' + i, 's' + ((i + 1) % S.length), 1]);
  });
  for (let i = 0; i < 10; i++) { nodes.push({ id: 'm' + i, r: 6, cls: 'alt', tip: '인턴', ax: cx, ay: cy }); links.push(['m' + i, 's' + (i % S.length), 70]); }
  const net = Net.mount($('#net-cycle'), { nodes, links }, { label: 'GUTS Internship 1년 흐름 순환도', charge: 500 });

  const steps = $$('#steps li'); let cur = 0;
  const go = i => {
    cur = i; net.select('s' + i);
    steps.forEach((li, j) => { li.classList.toggle('on', j === i); li.firstChild.setAttribute('aria-pressed', j === i); });
    $('#cycle-cap').textContent = (i + 1) + '. ' + S[i];
  };
  // 단계마다 진짜 버튼(키보드·스크린리더 기본 동작) — li 안의 글자를 버튼으로 감싼다
  steps.forEach((li, i) => {
    const b = document.createElement('button'); b.type = 'button'; b.className = 'step-btn';
    b.append(...li.childNodes); li.append(b);
    b.addEventListener('click', () => go(i));
  });
  go(0);

  /* Workshop 맛보기 */
  Net.classDemo($('#net-clique'), $('#demo-ctl'), 'workshop-2026-9', { n: 22, groups: 4 });
}
