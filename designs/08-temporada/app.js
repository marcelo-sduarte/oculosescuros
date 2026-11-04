/* 08 · Temporada */
(function () {
  'use strict';
  var O = window.OE2, reduce = O.reduce.matches, F = O.fmt;

  /* "Eu vou": guardado só neste navegador */
  var KEY = 'oe08-vou', mine = {};
  try { mine = JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) {}
  document.querySelectorAll('[data-go]').forEach(function (b) {
    function paint() { var on = !!mine[b.getAttribute('data-go')]; b.setAttribute('aria-pressed', String(on)); b.textContent = on ? 'Vou ✓' : 'Eu vou'; }
    paint();
    b.addEventListener('click', function () {
      var id = b.getAttribute('data-go'); mine[id] = !mine[id];
      try { localStorage.setItem(KEY, JSON.stringify(mine)); } catch (e) {}
      paint();
      if (mine[id]) O.toast(b, 'Guardado neste navegador. No site final, pode lembrar por email (demo).');
    });
  });

  /* Rolo de fotos: anda para o lado enquanto se desce a página */
  var reel = document.querySelector('[data-reel]'), track = reel.querySelector('[data-reel-track]'), frames = track.querySelectorAll('figure');
  var driven = !reduce && window.matchMedia('(hover: hover)').matches;
  function reelTick() {
    var b = reel.getBoundingClientRect(), vh = window.innerHeight, vw = document.documentElement.clientWidth;
    if (b.bottom < 0 || b.top > vh) return;
    if (driven) {
      var p = Math.min(1, Math.max(0, (vh - b.top) / (vh + b.height)));
      var max = Math.max(0, track.scrollWidth - vw);
      track.style.transform = 'translate3d(' + (-p * max).toFixed(1) + 'px,0,0)';
    }
    var best = null, bd = 1e9;
    frames.forEach(function (f) { var r = f.getBoundingClientRect(), d = Math.abs(r.left + r.width / 2 - vw / 2); if (d < bd) { bd = d; best = f; } });
    frames.forEach(function (f) { f.classList.toggle('is-center', f === best); });
  }
  var tk = false;
  function onScroll() { if (!tk) { tk = true; requestAnimationFrame(function () { reelTick(); tk = false; }); } }
  window.addEventListener('scroll', onScroll, { passive: true });
  reel.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll);
  reelTick();

  /* Agenda */
  function acts(g) {
    var s = O.STATUS[g.status];
    return '<div class="acts"><span class="st s-' + g.status + '">' + s.label + '</span>' +
      (s.cta ? '<a class="a-btn" href="#" data-ticket="' + g.id + '">Bilhetes</a>' : '') +
      '<button type="button" class="a-btn ghost" data-ics="' + g.id + '" aria-label="Adicionar ' + g.city + ' ao calendário">+ Calendário</button></div>';
  }
  O.calendar(document.querySelector('[data-cal]'), {
    view: 'month',
    item: function (g, i) {
      return '<li class="trow" style="--i:' + i + '"><span class="tr-d">' + F.day(g.date) + '.' + g.date.slice(5, 7) + '<small>' + F.wd(g.date) + ' · ' + g.time + '</small></span>' +
        '<img src="' + O.photo(g.photo) + '" alt="" loading="lazy">' +
        '<span class="tr-c"><b>' + g.city + '</b><span>' + g.venue + ' · ' + O.TYPES[g.type] + '</span></span>' + acts(g) + '</li>';
    },
    detail: function (g) {
      return '<img class="det-img" src="' + O.photo(g.photo, 2000) + '" alt="" loading="lazy">' +
        '<div class="det-body"><p class="eyebrow">' + F.long(g.date) + ' · ' + g.time + ' · demo</p><h4>' + g.city + '</h4><p>' + g.venue + ' · ' + O.TYPES[g.type] + '</p>' + acts(g) + '</div>';
    }
  });

  /* Pedido */
  document.querySelector('[data-booking-mount]').innerHTML = O.bookingMarkup('bk08');
  O.booking(document.getElementById('bk08'));

  O.video();

  /* Forma de onda (decorativa) e faixas demo */
  var wave = document.querySelector('[data-wave]'), music = document.querySelector('.music');
  var bars = '', seed = 7;
  for (var i = 0; i < 64; i++) { seed = (seed * 9301 + 49297) % 233280; var h = 18 + Math.round((seed / 233280) * 70 * (0.55 + 0.45 * Math.sin(i / 5))); bars += '<i style="--h:' + Math.max(8, h) + '%"></i>'; }
  wave.innerHTML = bars;
  var bi = wave.querySelectorAll('i'), timer = 0, pos = 0;
  var tracks = document.querySelector('[data-tracks]');
  O.tracks(tracks);
  tracks.addEventListener('click', function () {
    var playing = !!tracks.querySelector('[aria-pressed="true"]');
    clearInterval(timer); pos = 0; bi.forEach(function (b) { b.classList.remove('on'); });
    music.classList.toggle('is-playing', playing);
    if (playing) timer = setInterval(function () { if (pos < bi.length) bi[pos++].classList.add('on'); else clearInterval(timer); }, reduce ? 30 : 350);
  });

  /* Barra do próximo concerto */
  var dock = document.querySelector('[data-dock]'), hero = document.querySelector('.hero'), closed = false;
  function dockTick() { dock.classList.toggle('is-on', !closed && hero.getBoundingClientRect().bottom < 0); }
  window.addEventListener('scroll', dockTick, { passive: true }); dockTick();
  dock.querySelector('[data-dock-close]').addEventListener('click', function () { closed = true; dockTick(); });
  dock.querySelector('[data-ticket-dock]').addEventListener('click', function (e) { e.preventDefault(); O.toast(dock, 'Protótipo: aqui abre a bilheteira do promotor.'); });

  O.reveal();
  O.credits(document.querySelector('[data-credits]'), ['stadium-sunset', 'band-stage-violet', 'hands-backlit', 'bongo-hands', 'samba-rua', 'band-festival-evening', 'conga-hand', 'stage-lights', 'dusk-leap', 'hand-drumming', 'hands-daylight', 'conga-sand', 'guitarist-blue', 'phone-lights']);
})();
