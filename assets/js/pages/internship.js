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

  const steps = $$('#steps li'); let cur = 0, auto = !matchMedia('(prefers-reduced-motion: reduce)').matches, timer;
  const go = i => {
    cur = i; net.select('s' + i);
    steps.forEach((li, j) => li.classList.toggle('on', j === i));
    $('#cycle-cap').textContent = (i + 1) + '. ' + S[i];
  };
  steps.forEach((li, i) => { li.style.cursor = 'pointer'; li.tabIndex = 0;
    const f = () => { auto = false; clearInterval(timer); go(i); };
    li.addEventListener('click', f); li.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); f(); } }); });
  go(0);
  if (auto) timer = setInterval(() => go((cur + 1) % S.length), 2600);

  /* Workshop 맛보기 */
  Net.classDemo($('#net-clique'), $('#demo-ctl'), 'workshop-2026-9', { n: 22, groups: 4 });
}
