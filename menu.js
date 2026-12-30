// El menú funciona como el de la tele: eliges una portada y abajo se ve ese juego.
// Sin JavaScript, la página enseña los cinco juegos seguidos.
(() => {
  const menu = document.querySelector('.menu');
  const tabs = [...menu.querySelectorAll('a')];
  const fichas = tabs.map(t => document.querySelector(t.getAttribute('href')));
  const movil = matchMedia('(max-width:760px)');
  const calma = matchMedia('(prefers-reduced-motion:reduce)');
  let quieto = calma.matches, actual = -1;

  menu.setAttribute('role', 'tablist');
  const boton = i => fichas[i].querySelector('.pausa');
  const video = i => fichas[i].querySelector('video');

  function fuente(v) {
    const m = movil.matches, base = 'video/' + v.dataset.id + (m ? '-movil' : '');
    if (v.getAttribute('src') === base + '.mp4') return;
    v.width = m ? 672 : v.dataset.w; v.height = m ? v.dataset.mh : v.dataset.h;
    v.poster = base + '.webp'; v.src = base + '.mp4';
  }
  function elegir(i, foco) {
    if (i !== actual) {
      tabs.forEach((t, k) => {
        t.setAttribute('aria-selected', k === i); t.tabIndex = k === i ? 0 : -1;
        fichas[k].hidden = k !== i; if (k !== i) video(k).pause();
      });
      actual = i; fuente(video(i)); video(i).currentTime = 0;
      if (!quieto) video(i).play().catch(() => {});
      const t = tabs[i];
      menu.scrollTo({ left: t.offsetLeft - menu.offsetLeft - 20, behavior: calma.matches ? 'auto' : 'smooth' });
    }
    if (foco) tabs[i].focus({ preventScroll: true });
  }
  tabs.forEach((t, i) => {
    const f = fichas[i], v = video(i), b = boton(i);
    t.setAttribute('role', 'tab'); t.setAttribute('aria-controls', f.id); f.setAttribute('role', 'tabpanel');
    v.controls = false; b.hidden = false; b.textContent = 'Ver la partida';
    v.onplay = () => b.textContent = 'Pausar'; v.onpause = () => b.textContent = 'Ver la partida';
    b.onclick = () => { quieto = !v.paused; quieto ? v.pause() : v.play(); };
    t.onclick = e => { e.preventDefault(); elegir(i); history.replaceState(null, '', '#' + f.id); };
    t.onkeydown = e => {
      const n = { ArrowRight: i + 1, ArrowLeft: i - 1, Home: 0, End: tabs.length - 1 }[e.key];
      if (e.key === ' ') { e.preventDefault(); t.click(); }
      if (n === undefined) return;
      e.preventDefault(); elegir((n + tabs.length) % tabs.length, true);
    };
  });
  movil.onchange = () => { fuente(video(actual)); if (!quieto) video(actual).play().catch(() => {}); };
  const desde = () => fichas.findIndex(f => '#' + f.id === location.hash);
  addEventListener('hashchange', () => { if (desde() >= 0) elegir(desde()); });
  elegir(Math.max(0, desde()));
})();
