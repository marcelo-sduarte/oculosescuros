document.addEventListener('DOMContentLoaded', () => {
  // Letreiro LED: pausa pedida pelo utilizador (WCAG 2.2.2)
  const track = document.querySelector('[data-marquee]');
  const toggle = document.querySelector('[data-marquee-toggle]');
  toggle?.addEventListener('click', () => {
    const paused = track.classList.toggle('is-paused');
    toggle.setAttribute('aria-pressed', String(paused));
    toggle.textContent = paused ? 'Retomar letreiro' : 'Parar letreiro';
  });

  // Percurso: setas fazem deslizar uma paragem de cada vez
  const rail = document.querySelector('.stops');
  document.querySelectorAll('[data-rail]').forEach((b) =>
    b.addEventListener('click', () => {
      const step = rail.querySelector('.stop')?.getBoundingClientRect().width + 16 || 260;
      rail.scrollBy({ left: step * Number(b.dataset.rail), behavior: OE.reducedMotion ? 'auto' : 'smooth' });
    }));

  OE.filter(document.querySelector('.filters'), document.querySelectorAll('.stop[data-tipo]'));
});
