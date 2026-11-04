/* Família Holofote · ajudas comuns aos conceitos 09–11 (usa window.OE2 de round2.js, sem o alterar). */
(function () {
  'use strict';
  var O = window.OE2;

  /* Estado de uma data na época demo: 'gig' | 'ocupado' | 'pre' | 'livre' */
  function dateState(iso) {
    if (!iso) return '';
    if (O.gigs.some(function (g) { return g.date === iso; })) return 'gig';
    return O.holds[iso] || 'livre';
  }
  var STATE_LABEL = { gig: 'Ocupado: há concerto', ocupado: 'Ocupado', pre: 'Pré-reservado', livre: 'Livre (demo)' };

  function iso(y, m, d) { return y + '-' + String(m + 1).padStart(2, '0') + '-' + String(d).padStart(2, '0'); }

  /* Próximos n sábados (a partir de 1 nov 2026, data da época demo) que não estão ocupados */
  function freeSaturdays(n) {
    var out = [], d = new Date(2026, 10, 1);
    while (d.getDay() !== 6) d.setDate(d.getDate() + 1);
    while (out.length < n) {
      var k = iso(d.getFullYear(), d.getMonth(), d.getDate()), s = dateState(k);
      if (s === 'livre' || s === 'pre') out.push({ date: k, state: s });
      d.setDate(d.getDate() + 7);
    }
    return out;
  }

  /* Estado do bilhete + Bilhetes + .ics (o calendário partilhado trata os cliques) */
  function actions(g, compact) {
    var s = O.STATUS[g.status];
    return '<span class="pill s-' + g.status + '">' + s.label + '</span>' +
      (s.cta ? '<a class="act act-sun" href="#" data-ticket="' + g.id + '">Bilhetes</a>' : '') +
      (compact ? '' : '<button type="button" class="act act-ics" data-ics="' + g.id + '" aria-label="Adicionar ' + g.city + ', ' + O.fmt.long(g.date) + ', ao calendário">+ Cal</button>');
  }

  function solidNav(nav, at) {
    if (!nav) return;
    function f() { nav.classList.toggle('is-solid', window.scrollY > (at || 60)); }
    f(); window.addEventListener('scroll', f, { passive: true });
  }

  /* Troca de sessão num leitor com fachada ([data-video]) */
  function sessions(player, buttons, attr) {
    var reduce = O.reduce.matches;
    var img = player.querySelector('img'), t = player.querySelector('.play strong'), m = player.querySelector('.play small');
    buttons.forEach(function (b) {
      b.addEventListener('click', function () {
        buttons.forEach(function (x) { x.setAttribute('aria-pressed', String(x === b)); });
        player.classList.add('is-swapping');
        setTimeout(function () {
          img.src = O.photo(b.getAttribute(attr || 'data-clip'), 2000);
          if (t) t.textContent = b.getAttribute('data-title') || b.querySelector('strong').textContent;
          if (m) m.textContent = (b.getAttribute('data-meta') || b.querySelector('small').textContent) + ' · demo';
          var note = player.querySelector('[data-video-note]'); if (note) note.hidden = true;
          var p = player.querySelector('[data-video-play]'); if (p) p.setAttribute('aria-expanded', 'false');
          player.classList.remove('is-playing', 'is-swapping');
          player.dispatchEvent(new CustomEvent('hf:swap', { detail: b }));
        }, reduce ? 0 : 260);
      });
    });
  }

  /* Revela quando entra no ecrã (uma vez) — para elementos que não usam [data-reveal] */
  function onceVisible(el, cls, threshold) {
    if (!el) return;
    if (O.reduce.matches || !('IntersectionObserver' in window)) { el.classList.add(cls); return; }
    new IntersectionObserver(function (en, io) { if (en[0].isIntersecting) { el.classList.add(cls); io.disconnect(); } }, { threshold: threshold || .25 }).observe(el);
  }

  window.OEH = { dateState: dateState, STATE_LABEL: STATE_LABEL, iso: iso, freeSaturdays: freeSaturdays, actions: actions, solidNav: solidNav, sessions: sessions, onceVisible: onceVisible };
})();
