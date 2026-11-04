/* 05 · Holofote */
(function () {
  'use strict';
  var O = window.OE2, reduce = O.reduce.matches;

  /* Navegação sólida depois do herói */
  var nav = document.querySelector('[data-nav]');
  function onScroll() { nav.classList.toggle('is-solid', window.scrollY > 60); }
  onScroll(); window.addEventListener('scroll', onScroll, { passive: true });

  /* Holofote: varre o palco ao carregar e depois segue o ponteiro */
  var hero = document.querySelector('[data-spot]');
  var lit = hero.querySelector('.hero-lit');
  var pos = { x: 62, y: 38 }, target = { x: 62, y: 38 }, r = 0, rTarget = 0, raf = 0, visible = true, t0 = performance.now(), pointer = false;
  function radius() { return Math.max(170, Math.min(340, hero.clientWidth * .2)); }
  function paint() { lit.style.setProperty('--x', pos.x + '%'); lit.style.setProperty('--y', pos.y + '%'); lit.style.setProperty('--r', r + 'px'); }
  function loop(now) {
    var t = (now - t0) / 1000;
    if (!pointer) { // percurso do seguidor de luz: entra pela esquerda e fica a passear devagar
      var intro = Math.min(1, t / 2.4), e = 1 - Math.pow(1 - intro, 3);
      target.x = 8 + e * 54 + Math.sin(t * .45) * 10 * e;
      target.y = 30 + Math.cos(t * .6) * 9;
      rTarget = radius();
    }
    pos.x += (target.x - pos.x) * .08; pos.y += (target.y - pos.y) * .08; r += (rTarget - r) * .06;
    paint();
    if (visible) raf = requestAnimationFrame(loop);
  }
  if (reduce) { r = radius(); paint(); }
  else {
    raf = requestAnimationFrame(loop);
    if (window.matchMedia('(pointer: fine)').matches) {
      hero.addEventListener('pointermove', function (e) {
        var b = hero.getBoundingClientRect(); pointer = true;
        target.x = (e.clientX - b.left) / b.width * 100; target.y = (e.clientY - b.top) / b.height * 100; rTarget = radius() * 1.05;
      });
      hero.addEventListener('pointerleave', function () { pointer = false; t0 = performance.now() - 2400; });
    }
    new IntersectionObserver(function (en) {
      visible = en[0].isIntersecting;
      if (visible) { cancelAnimationFrame(raf); raf = requestAnimationFrame(loop); }
    }).observe(hero);
  }

  /* Letreiro com pausa */
  var ticker = document.querySelector('[data-ticker]');
  ticker.querySelector('[data-ticker-pause]').addEventListener('click', function () {
    var on = this.getAttribute('aria-pressed') !== 'true';
    this.setAttribute('aria-pressed', String(on)); this.textContent = on ? 'Retomar' : 'Pausar';
    ticker.classList.toggle('is-paused', on);
  });

  /* Agenda */
  var F = O.fmt;
  function actions(g) {
    var s = O.STATUS[g.status];
    return '<span class="pill s-' + g.status + '">' + s.label + '</span>' +
      (s.cta ? '<a class="act act-sun" href="#" data-ticket="' + g.id + '">Bilhetes</a>' : '') +
      '<button type="button" class="act act-ics" data-ics="' + g.id + '" aria-label="Adicionar ' + g.city + ' ao calendário">+ Cal</button>';
  }
  var cal = O.calendar(document.querySelector('[data-cal]'), {
    item: function (g, i) {
      return '<li class="gig" data-photo="' + g.photo + '" style="--i:' + i + '">' +
        '<div class="gig-date">' + F.day(g.date) + ' ' + F.mon(g.date) + '<small>' + F.wd(g.date) + ' · ' + g.time + '</small></div>' +
        '<div class="gig-city">' + g.city + '</div>' +
        '<div class="gig-venue"><b>' + g.venue + '</b>' + O.TYPES[g.type] + ' · demo</div>' +
        '<div class="gig-act">' + actions(g) + '</div></li>';
    },
    detail: function (g) {
      return '<img class="md-img" src="' + O.photo(g.photo) + '" alt="" loading="lazy">' +
        '<div class="md-body"><p class="eyebrow">' + F.long(g.date) + ' · ' + g.time + '</p><h4>' + g.city + '</h4><p>' + g.venue + ' · ' + O.TYPES[g.type] + ' (demo)</p><div class="gig-act" style="justify-content:flex-start">' + actions(g) + '</div></div>';
    }
  });

  /* Foto que segue o cursor sobre cada data */
  var peek = document.querySelector('[data-peek]');
  var list = document.querySelector('[data-cal-list]');
  if (!reduce && window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
    var last = '';
    list.addEventListener('pointermove', function (e) {
      var row = e.target.closest('.gig');
      if (!row) { peek.classList.remove('is-on'); return; }
      var p = row.getAttribute('data-photo');
      if (p !== last) { peek.src = O.photo(p); last = p; }
      peek.style.setProperty('--px', (e.clientX + 28) + 'px');
      peek.style.setProperty('--py', (e.clientY - 120) + 'px');
      peek.style.setProperty('--pr', ((e.movementX || 0) * .4).toFixed(1) + 'deg');
      peek.classList.add('is-on');
    });
    list.addEventListener('pointerleave', function () { peek.classList.remove('is-on'); });
  }

  /* Pedido */
  document.querySelector('[data-booking-mount]').innerHTML = O.bookingMarkup('bk05');
  O.booking(document.getElementById('bk05'));

  /* Vídeo: fachada + troca de sessão */
  O.video();
  var player = document.querySelector('.player');
  var pImg = player.querySelector('img'), pTitle = player.querySelector('.play strong'), pMeta = player.querySelector('.play small');
  document.querySelectorAll('[data-clip]').forEach(function (b) {
    b.addEventListener('click', function () {
      document.querySelectorAll('[data-clip]').forEach(function (x) { x.removeAttribute('aria-current'); });
      b.setAttribute('aria-current', 'true');
      player.classList.add('is-swapping');
      setTimeout(function () {
        pImg.src = O.photo(b.getAttribute('data-clip'), 2000);
        pTitle.textContent = b.querySelector('strong').textContent;
        pMeta.textContent = b.querySelector('small').textContent + ' · demo';
        player.classList.remove('is-playing'); var n = player.querySelector('[data-video-note]'); n.hidden = true;
        player.classList.remove('is-swapping');
      }, reduce ? 0 : 250);
    });
  });

  O.tracks(document.querySelector('[data-tracks]'));
  O.reveal();

  var book = document.querySelector('.book');
  if (reduce || !('IntersectionObserver' in window)) book.classList.add('is-in');
  else new IntersectionObserver(function (en, io) { if (en[0].isIntersecting) { book.classList.add('is-in'); io.disconnect(); } }, { threshold: .25 }).observe(book);

  O.credits(document.querySelector('[data-credits]'), ['stage-lights', 'band-stage-violet', 'phone-lights', 'hands-backlit', 'samba-rua', 'guitarist-blue', 'conga-hand', 'hands-daylight', 'stadium-sunset']);
})();
