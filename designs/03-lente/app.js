document.addEventListener('DOMContentLoaded', () => {
  const root = document.documentElement;
  const btn = document.querySelector('[data-theme-toggle]');
  const label = document.querySelector('[data-theme-label]');
  const glasses = document.querySelector('.glasses');

  function render() {
    const on = root.dataset.theme === 'oculos';
    btn.setAttribute('aria-pressed', String(on));
    label.textContent = on ? 'Tirar os óculos' : 'Pôr os óculos';
  }
  render();

  btn.addEventListener('click', () => {
    root.dataset.theme = root.dataset.theme === 'oculos' ? 'sol' : 'oculos';
    try { localStorage.setItem('oe-tema', root.dataset.theme); } catch (e) {}
    render();
    if (!OE.reducedMotion) {
      glasses.classList.remove('is-swapping'); void glasses.offsetWidth; glasses.classList.add('is-swapping');
    }
  });
});
