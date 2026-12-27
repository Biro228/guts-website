/* About 페이지 그림 */
{
  const { $, $$, esc } = G;

  /* 머리 그림: GUTS 로고를 가운데 두고, 학습공동체가 함께 하는 일들 */
  {
    const R = [['p', 'cap', '예비교사', '학부생 인턴 — 교사가 되기 전에 실제 교실 데이터를 다뤄 봅니다.'], ['t', 'teacher', '현직 교사', '대학원 GUTS — 자기 교실의 또래관계를 연구로 다룹니다.'],
      ['c', 'clipboard', '사례연구', '학급 하나를 측정하고, 그리고, 교사에게 리포트로 돌려줍니다.'], ['d', 'chart', '측정·시각화', '또래지명, 소시오메트리, 관계망 그림.'],
      ['s', 'school', '협력 학교', '학교와 교사의 동의 아래 함께 연구합니다.'], ['b', 'book', '문헌 읽기', '여섯 축의 핵심 문헌과 국제 강연을 함께 읽고 듣습니다.'], ['k', 'chat', '함께 토론', 'Workshop과 세미나에서 사례를 같이 해석합니다.']];
    const items = [{ id: 'g', logo: 'monogram', size: 'lg', tone: 'light', label: 'GUTS', sub: '전문적 학습공동체', tip: 'GUTS — 예비교사와 현직교사가 함께 배우는 전문적 학습공동체.', x: 300, y: 190 }];
    R.forEach(([id, icon, label, tip], i) => { const a = -Math.PI / 2 + i / R.length * Math.PI * 2; items.push({ id, icon, label, tip, size: 'md', tone: i < 2 ? 'sun' : '', x: 300 + Math.cos(a) * 215, y: 195 + Math.sin(a) * 150 }); });
    Glyph.board($('#net-structure'), { w: 600, h: 400, items, links: R.map(r => ['g', r[0]]).concat([['p', 't']]), label: '예비교사와 현직교사가 GUTS 안에서 함께 하는 일들', hint: '아이콘을 누르면 설명이 나옵니다.' });
  }

  /* 구조 그림: Dr. Jingu Kim → GUTS / Internship → 공동 모임 */
  {
    const net = Glyph.board($('#net-structure2'), {
      w: 600, h: 380, label: 'Dr. Jingu Kim 아래 GUTS와 GUTS Internship, 공동 모임으로 이어지는 구조도',
      items: [
        { id: 'pi', icon: 'compass', tone: 'sun', label: 'Dr. Jingu Kim', sub: '지도', tip: 'Dr. Jingu Kim(부산교육대학교)이 두 갈래를 함께 지도합니다.', x: 300, y: 50 },
        { id: 'guts', logo: 'monogram-ivory', tone: 'navy', size: 'lg', label: 'GUTS · 대학원', tip: 'GUTS — 현직 교사 중심의 대학원 과정.', x: 160, y: 185 },
        { id: 'intern', logo: 'mascot', size: 'lg', label: 'GUTS Internship · 학부', tip: 'GUTS Internship — 학부생 인턴.', x: 440, y: 185 },
        { id: 'meet', icon: 'calendar', tone: 'sun', label: 'GUTS Begins / Finale', tip: '학기 초·말, 두 갈래가 모두 모이는 공동 모임.', x: 300, y: 320 },
        { id: 'gm', icon: 'teacher', size: 'sm', label: '현직 교사 멤버', tip: '현직 교사 멤버.', x: 45, y: 300 },
        { id: 'im', icon: 'pen', size: 'sm', label: '학부생 인턴', tip: '학부생 인턴.', x: 555, y: 300 }
      ],
      links: [['pi', 'guts'], ['pi', 'intern'], ['guts', 'meet'], ['intern', 'meet'], ['guts', 'gm'], ['intern', 'im']],
      onPick: id => $$('[data-focus]').forEach(x => x.setAttribute('aria-pressed', x.dataset.focus === id))
    });
    $$('[data-focus]').forEach(b => b.addEventListener('click', () => {
      const on = b.getAttribute('aria-pressed') !== 'true';
      $$('[data-focus]').forEach(x => x.setAttribute('aria-pressed', 'false'));
      b.setAttribute('aria-pressed', on); net.select(on ? b.dataset.focus : null);
    }));
  }

  /* 연혁: 시기마다 관계망이 자라는 그림 */
  {
    const T = GUTS.timeline, r = Net.rng('growth');
    const labels = { 2: 'Radboud', 4: 'Yanagida', 6: 'SchoolFriends', 9: 'ISSBD', 10: '대학원 과정', 11: 'FAIRY' };
    const adds = [2, 4, 1, 10, 1, 3, 1, 3, 5, 2, 5, 4];
    const nodes = [], links = [];
    T.forEach((t, step) => {
      for (let k = 0; k < adds[step]; k++) {
        const id = step + '-' + k, lab = k === 0 && labels[step];
        nodes.push({ id, step, r: lab ? 10 : 6, cls: lab ? 'sun' : step === 11 ? 'alt' : '', label: lab || '', tip: t[0] + ' · ' + t[1] });
        const prev = nodes.filter(n => n.step < step || (n.step === step && n.id !== id));
        if (prev.length) { links.push([id, prev[Math.floor(r() * prev.length)].id]); if (prev.length > 3 && r() < .5) links.push([id, prev[Math.floor(r() * prev.length)].id]); }
      }
    });
    const net = Net.mount($('#net-growth'), { nodes, links }, { h: 420, dist: 50, label: '연혁에 따라 자라는 GUTS 관계망' });
    const ol = $('#tl');
    ol.innerHTML = T.map((t, i) => `<li><button type="button" data-step="${i}"><b>${esc(t[0])}</b><span>${esc(t[1])}</span></button></li>`).join('');
    const btns = $$('button', ol);
    const go = (i, still) => {
      net.showUpTo(i, still);
      btns.forEach((b, j) => { b.classList.toggle('on', j <= i); b.classList.toggle('cur', j === i); });
      $('#tl-cap').textContent = T[i][0] + ' — ' + T[i][1];
    };
    btns.forEach(b => b.addEventListener('click', () => go(+b.dataset.step)));
    // 스크롤로도 진행: 화면 55% 선을 지나는 줄이 현재 시점 (gsap-scrolltrigger)
    if (window.ScrollTrigger) {
      gsap.registerPlugin(ScrollTrigger);
      btns.forEach(b => ScrollTrigger.create({ trigger: b, start: 'top 55%', end: 'bottom 55%', onToggle: st => { if (st.isActive) go(+b.dataset.step, true); } }));
      // 시간이 흐르는 선: 스크롤 위치가 곧 진행도(scrub, 선형). 움직임 줄이기 설정이면 만들지 않는다
      gsap.matchMedia().add('(prefers-reduced-motion: no-preference)', () => {
        gsap.fromTo('.tl-fill', { scaleY: 0 }, { scaleY: 1, ease: 'none', scrollTrigger: { trigger: ol, start: 'top 55%', end: 'bottom 55%', scrub: true } });
      });
      document.fonts && document.fonts.ready.then(() => ScrollTrigger.refresh());
    } else {
      const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) go(+e.target.dataset.step, true); }), { rootMargin: '-45% 0px -50% 0px' });
      btns.forEach(b => io.observe(b));
    }
    go(T.length - 1);
  }
}
