document.addEventListener('DOMContentLoaded', () => {
  const form = document.querySelector('.wizard');
  const steps = [...form.querySelectorAll('[data-step]')];
  const tabs = [...form.querySelectorAll('[data-step-tab]')];
  const prev = form.querySelector('[data-prev]');
  const next = form.querySelector('[data-next]');
  const submit = form.querySelector('[data-submit]');
  let current = 1;

  function show(n) {
    current = n;
    steps.forEach((s) => (s.hidden = Number(s.dataset.step) !== n));
    tabs.forEach((t) => {
      const i = Number(t.dataset.stepTab);
      t.toggleAttribute('aria-current', i === n);
      if (i === n) t.setAttribute('aria-current', 'step');
      t.classList.toggle('is-done', i < n);
    });
    prev.hidden = n === 1;
    next.hidden = n === steps.length;
    submit.hidden = n !== steps.length;
  }
  function stepValid() {
    const fields = [...steps[current - 1].querySelectorAll('input, select, textarea')];
    const bad = fields.filter((f) => !form._check(f));
    if (bad.length) bad[0].focus();
    return !bad.length;
  }
  next.addEventListener('click', () => {
    if (!stepValid()) return;
    show(current + 1);
    steps[current - 1].querySelector('input, select')?.focus();
  });
  prev.addEventListener('click', () => show(current - 1));
  // Enter num campo antes do último passo avança em vez de submeter (corre antes do handler partilhado)
  form.addEventListener('submit', (e) => {
    if (current < steps.length) { e.preventDefault(); e.stopImmediatePropagation(); next.click(); }
  }, true);

  // Formatos -> pré-preenche o passo 1
  document.querySelectorAll('[data-pick]').forEach((b) => b.addEventListener('click', () => {
    form.querySelector('#c4-formato').value = b.dataset.pick;
    form._check(form.querySelector('#c4-formato'));
    show(1);
    form.scrollIntoView({ behavior: OE.reducedMotion ? 'auto' : 'smooth', block: 'start' });
    form.querySelector('#c4-publico').focus({ preventScroll: true });
  }));

  // Calendário de disponibilidade (dados fictícios gerados de forma determinística)
  const cal = document.querySelector('[data-cal]');
  const label = document.querySelector('[data-month-label]');
  const navs = document.querySelectorAll('[data-month]');
  const today = new Date(new Date().toDateString());
  const first = new Date(today.getFullYear(), today.getMonth(), 1); // começa no mês atual
  const months = 6;
  let offset = 0;
  const dow = ['seg', 'ter', 'qua', 'qui', 'sex', 'sáb', 'dom'];
  const fmt = new Intl.DateTimeFormat('pt-PT', { month: 'long', year: 'numeric' });
  const full = new Intl.DateTimeFormat('pt-PT', { weekday: 'long', day: 'numeric', month: 'long' });

  function state(d) {
    if (d < today) return 'past';
    const h = (d.getDate() * 7 + d.getMonth() * 13) % 10;
    const weekend = d.getDay() === 5 || d.getDay() === 6;
    if (h < 3) return 'busy';
    if (h < 4) return 'held';
    return weekend || h > 6 ? 'free' : 'busy';
  }
  function render() {
    const m = new Date(first.getFullYear(), first.getMonth() + offset, 1);
    label.textContent = fmt.format(m);
    navs[0].disabled = offset === 0; navs[1].disabled = offset === months - 1;
    cal.innerHTML = '';
    dow.forEach((d) => { const s = document.createElement('span'); s.className = 'cal__dow'; s.textContent = d; s.setAttribute('aria-hidden', 'true'); cal.append(s); });
    const lead = (m.getDay() + 6) % 7;
    for (let i = 0; i < lead; i++) cal.append(document.createElement('span'));
    const days = new Date(m.getFullYear(), m.getMonth() + 1, 0).getDate();
    const chosen = form.querySelector('#c4-data').value;
    for (let n = 1; n <= days; n++) {
      const d = new Date(m.getFullYear(), m.getMonth(), n);
      const st = state(d);
      const iso = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(n).padStart(2, '0')}`;
      const el = document.createElement(st === 'free' ? 'button' : 'span');
      el.className = `day day--${st}`;
      el.textContent = n;
      const words = { free: 'livre', held: 'pré-reservado', busy: 'ocupado', past: 'já passou' }[st];
      el.setAttribute('aria-label', `${full.format(d)}, ${words}`);
      if (st === 'free') {
        el.type = 'button';
        el.setAttribute('aria-pressed', String(iso === chosen));
        el.addEventListener('click', () => {
          form.querySelector('#c4-data').value = iso;
          cal.querySelectorAll('[aria-pressed="true"]').forEach((x) => x.setAttribute('aria-pressed', 'false'));
          el.setAttribute('aria-pressed', 'true');
          const st2 = form.querySelector('[data-status]');
          st2.dataset.state = 'info';
          st2.textContent = `Data escolhida: ${full.format(d)}. Fica preenchida no passo 2 do pedido.`;
        });
      } else el.setAttribute('role', 'img');
      cal.append(el);
    }
  }
  navs.forEach((b) => b.addEventListener('click', () => { offset += Number(b.dataset.month); render(); }));
  form.querySelector('#c4-data').addEventListener('change', render);
  render();
  show(1);
});
