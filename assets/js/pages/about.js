/* About 페이지 그림 */
{
  const { $, $$, esc } = G;

  /* 머리 그림: 예비교사(흰 노드)와 현직교사(네이비 노드)가 이어진 학습공동체 */
  {
    const nodes = [], links = [], r = Net.rng('about-hero');
    for (let i = 0; i < 14; i++) nodes.push({ id: 'p' + i, cls: 'alt', tip: '예비교사', r: 7 });
    for (let i = 0; i < 10; i++) nodes.push({ id: 't' + i, tip: '현직교사', r: 8 });
    nodes.push({ id: 'pi', cls: 'sun', r: 12, label: 'GUTS', big: true, tip: '전문적 학습공동체' });
    nodes.forEach((n, i) => { if (n.id !== 'pi') { links.push([n.id, nodes[Math.floor(r() * 24)].id]); if (i % 3 === 0) links.push([n.id, 'pi']); } });
    Net.mount($('#net-structure'), { nodes, links }, { label: '예비교사와 현직교사가 이어진 관계망', hint: '흰 노드 예비교사 · 네이비 노드 현직교사' });
  }

  /* 구조 그림: 김진구 교수 → GUTS / Internship → 공동 모임 */
  {
    const nodes = [
      { id: 'pi', label: '김진구 교수', r: 14, cls: 'sun', x: 300, y: 50, fixed: true, big: true },
      { id: 'guts', label: 'GUTS · 대학원', r: 16, x: 150, y: 170, ax: 150, ay: 170, big: true },
      { id: 'intern', label: 'GUTS Internship · 학부', r: 16, cls: 'alt', x: 450, y: 170, ax: 450, ay: 170, big: true },
      { id: 'meet', label: 'GUTS Begins / Finale', r: 14, cls: 'sun', x: 300, y: 330, fixed: true, big: true }
    ], links = [['pi', 'guts', 150], ['pi', 'intern', 150], ['guts', 'meet', 150], ['intern', 'meet', 150]];
    for (let i = 0; i < 7; i++) {
      nodes.push({ id: 'g' + i, r: 6, tip: '현직 교사 멤버' }); links.push(['g' + i, 'guts', 45]);
      nodes.push({ id: 'i' + i, r: 6, cls: 'alt', tip: '학부생 인턴' }); links.push(['i' + i, 'intern', 45]);
    }
    const net = Net.mount($('#net-structure2'), { nodes, links }, { h: 380, label: '김진구 교수 아래 GUTS와 GUTS Internship, 공동 모임으로 이어지는 구조도' });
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
