/* GUTS Internship 페이지 그림 */
{
  const { $, $$ } = G;
  const S = ['GUTS Begins', 'Research Seminar', 'Workshop 1·2', '사례연구', 'Internal Workshop', 'Open Workshop', 'GUTS Finale'];

  /* 1년 흐름: 마스코트를 가운데 두고 7단계 아이콘이 원을 따라 이어집니다 */
  const IC = ['sun', 'seminar', 'users', 'clipboard', 'chat', 'megaphone', 'trophy'];
  const TIP = ['학기 초, GUTS와 Internship이 함께 여는 첫 모임', '연구 세미나 — 핵심 문헌과 방법을 함께 읽기', 'Workshop 1·2 — 측정 문항 고르기와 데이터 처리 실습', '사례연구 — 실제 학급에서 측정하고 교사용 리포트 만들기', 'Internal Workshop — 서로의 사례를 발표하고 토론', 'Open Workshop — 교사와 학교에 결과를 공개', '학기 말, 한 해를 돌아보는 GUTS Finale'];
  const items = [{ id: 'c', logo: 'mascot', size: 'lg', label: 'GUTS Internship', tip: 'GUTS Internship 1년 흐름', x: 300, y: 195 }];
  S.forEach((s, i) => { const a = -Math.PI / 2 + i / S.length * Math.PI * 2; items.push({ id: 's' + i, icon: IC[i], label: (i + 1) + '. ' + s, tip: TIP[i], tone: i === 0 || i === 6 ? 'sun' : '', x: 300 + Math.cos(a) * 215, y: 190 + Math.sin(a) * 140 }); });
  const net = Glyph.board($('#net-cycle'), { w: 600, h: 400, items, toggle: false, caption: false, dim: false, label: 'GUTS Internship 1년 흐름 순환도', links: S.map((s, i) => ['s' + i, 's' + ((i + 1) % S.length)]), onPick: id => id && id[0] === 's' && go(+id.slice(1)) });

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
