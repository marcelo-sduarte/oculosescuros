document.addEventListener('DOMContentLoaded', () => {
  // Mostrar mais datas
  const more = document.querySelector('[data-more]');
  more?.addEventListener('click', () => {
    const extra = document.querySelectorAll('[data-extra]');
    const open = more.getAttribute('aria-expanded') === 'true';
    extra.forEach((li) => (li.hidden = open));
    more.setAttribute('aria-expanded', String(!open));
    more.textContent = open ? `Mostrar mais ${extra.length} datas` : 'Mostrar menos';
    if (!open) extra[0].querySelector('button').focus();
  });

  // Cursor de óculos: desligado por defeito, só com rato, nunca com movimento reduzido
  const btn = document.querySelector('[data-cursor-toggle]');
  const shades = document.querySelector('.shades-cursor');
  if (!btn || OE.reducedMotion || !matchMedia('(pointer: fine)').matches) { btn?.remove(); return; }
  const move = (e) => { shades.style.left = e.clientX + 'px'; shades.style.top = e.clientY + 'px'; };
  btn.addEventListener('click', () => {
    const on = btn.getAttribute('aria-pressed') !== 'true';
    btn.setAttribute('aria-pressed', String(on));
    document.body.classList.toggle('has-shades', on);
    shades.hidden = !on;
    on ? addEventListener('pointermove', move) : removeEventListener('pointermove', move);
  });
});
