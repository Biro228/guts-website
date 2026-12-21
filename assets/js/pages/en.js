/* English overview — 협력 연구자 명단은 data/content.js 의 GUTS.collaborators */
{
  const { $, esc } = G;
  $('#collab').innerHTML = GUTS.collaborators.map(n => `<li>${esc(n)}</li>`).join('');
}
