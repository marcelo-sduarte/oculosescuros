/* 07 · Lente Azul */
(function () {
  'use strict';
  var O = window.OE2, reduce = O.reduce.matches, F = O.fmt;

  /* Lente: cada foto tira o filtro azul quando passa pelo meio do ecrã */
  var io = 'IntersectionObserver' in window ? new IntersectionObserver(function (en) {
    en.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('is-off'); io.unobserve(e.target); } });
  }, { rootMargin: '-35% 0px -35% 0px' }) : null;
  function watch(scope) {
    (scope || document).querySelectorAll('[data-lens]:not(.lens-hero)').forEach(function (el) { io ? io.observe(el) : el.classList.add('is-off'); });
  }
  watch();
  var hero = document.querySelector('.lens-hero');
  setTimeout(function () { hero.classList.add('is-off'); }, reduce ? 0 : 1100);

  /* Interruptor global */
  var tg = document.querySelector('[data-lens-toggle]'), tl = tg.querySelector('[data-lens-label]');
  tg.addEventListener('click', function () {
    var on = tg.getAttribute('aria-pressed') !== 'true';
    tg.setAttribute('aria-pressed', String(on));
    document.documentElement.classList.toggle('lens-off', on);
    if (!on) document.querySelectorAll('.lens.is-off').forEach(function (l) { l.classList.remove('is-off'); io && io.observe(l); });
    tl.textContent = on ? 'Voltar a pôr a lente azul' : 'Tirar os óculos a todas as fotos';
  });

  /* Navegação: secção atual */
  var links = document.querySelectorAll('[data-spy]');
  if ('IntersectionObserver' in window) {
    var spy = new IntersectionObserver(function (en) {
      en.forEach(function (e) {
        if (!e.isIntersecting) return;
        links.forEach(function (a) { if (a.getAttribute('data-spy') === e.target.id) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current'); });
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    ['topo', 'agenda', 'ao-vivo', 'musica', 'contratar'].forEach(function (id) { spy.observe(document.getElementById(id)); });
  }

  /* Agenda: mês por defeito, lista como alternativa */
  function act(g) {
    var s = O.STATUS[g.status];
    return '<span class="pill s-' + g.status + '">' + s.label + '</span>' +
      (s.cta ? '<a class="act" href="#" data-ticket="' + g.id + '">Bilhetes</a>' : '') +
      '<button type="button" class="act ghost" data-ics="' + g.id + '" aria-label="Adicionar ' + g.city + ' ao calendário">Adicionar ao calendário</button>';
  }
  O.calendar(document.querySelector('[data-cal]'), {
    view: 'month',
    item: function (g, i) {
      return '<li class="row" style="--i:' + i + '"><div class="row-date">' + F.day(g.date) + '<small>' + F.mon(g.date) + ' · ' + F.wd(g.date) + '</small></div>' +
        '<div class="row-main"><b>' + g.city + '</b><span>' + g.venue + ' · ' + O.TYPES[g.type] + ' · ' + g.time + '</span></div>' +
        '<div class="row-act">' + act(g) + '</div></li>';
    },
    detail: function (g) {
      setTimeout(function () { var l = document.querySelector('.det .lens'); if (l) l.classList.add('is-off'); }, reduce ? 0 : 120);
      return '<div class="det"><figure class="lens"><img src="' + O.photo(g.photo) + '" alt="" loading="lazy"></figure>' +
        '<div><p class="mono">' + F.long(g.date) + ' · ' + g.time + ' · demo</p><h4>' + g.city + '</h4><p>' + g.venue + ' · ' + O.TYPES[g.type] + '</p><div class="det-act">' + act(g) + '</div></div></div>';
    }
  });

  /* Sessões em separadores */
  O.tabs(document.querySelector('.tabs'));
  O.video();

  /* Pedido inline */
  document.querySelector('[data-booking-mount]').innerHTML = O.bookingMarkup('bk07');
  O.booking(document.getElementById('bk07'));

  O.tracks(document.querySelector('[data-tracks]'));
  O.credits(document.querySelector('[data-credits]'), ['band-festival-evening', 'guitarist-blue', 'hand-drumming', 'phone-lights', 'conga-hand', 'samba-rua', 'conga-sand', 'stage-lights', 'hands-daylight', 'band-stage-violet', 'stadium-sunset', 'hands-backlit']);
})();
