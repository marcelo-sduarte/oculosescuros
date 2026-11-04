/* 11 · Plano-Sequência */
(function () {
  'use strict';
  var O = window.OE2, H = window.OEH, F = O.fmt, reduce = O.reduce.matches;

  H.solidNav(document.querySelector('[data-nav]'), 40);

  /* ---------- Abertura: sequência de 4 fotografias com legendas ---------- */
  var seq = document.querySelector('[data-seq]');
  var shots = Array.prototype.slice.call(seq.querySelectorAll('.shot'));
  var scenes = Array.prototype.slice.call(seq.querySelectorAll('.scene'));
  var sub = seq.querySelector('[data-sub]'), credit = seq.querySelector('[data-credit]');
  var tc = seq.querySelector('[data-tc]'), pauseBtn = seq.querySelector('[data-seq-pause]');
  var DUR = 6, idx = 0, userPaused = reduce, visible = true, elapsed = 0, last = 0, raf = 0, subT = 0;
  seq.style.setProperty('--dur', DUR + 's');

  function paused() { return userPaused || !visible; }
  function show(i) {
    idx = (i + shots.length) % shots.length;
    shots.forEach(function (s, k) { s.classList.toggle('is-on', k === idx); });
    scenes.forEach(function (b, k) { b.setAttribute('aria-pressed', String(k === idx)); b.classList.toggle('is-done', k < idx); });
    var s = shots[idx];
    clearTimeout(subT);
    sub.classList.add('is-out');
    subT = setTimeout(function () { sub.textContent = s.getAttribute('data-caption'); sub.classList.remove('is-out'); }, reduce ? 0 : 320);
    credit.textContent = 'Foto ilustrativa · não é a banda · ' + s.getAttribute('data-by');
  }
  function pad(n) { return String(Math.floor(n)).padStart(2, '0'); }
  function tick(now) {
    if (last) elapsed += now - last;
    last = now;
    var s = elapsed / 1000;
    tc.textContent = pad(s / 3600) + ':' + pad(s / 60 % 60) + ':' + pad(s % 60) + ':' + pad(s * 25 % 25);
    raf = requestAnimationFrame(tick);
  }
  function apply() {
    var p = paused();
    seq.classList.toggle('is-paused', p);
    cancelAnimationFrame(raf); last = 0;
    if (!p) raf = requestAnimationFrame(tick);
  }
  scenes.forEach(function (b, k) {
    b.addEventListener('click', function () { show(k); });
    b.querySelector('i').addEventListener('animationend', function () { if (!paused() && k === idx) show(idx + 1); });
  });
  pauseBtn.addEventListener('click', function () {
    userPaused = !userPaused;
    pauseBtn.setAttribute('aria-pressed', String(userPaused));
    pauseBtn.textContent = userPaused ? 'Reproduzir' : 'Pausar';
    apply();
  });
  if (userPaused) { pauseBtn.setAttribute('aria-pressed', 'true'); pauseBtn.textContent = 'Reproduzir'; }
  if ('IntersectionObserver' in window) new IntersectionObserver(function (en) { visible = en[0].isIntersecting; apply(); }, { threshold: .2 }).observe(seq);
  apply();

  /* ---------- Rota da temporada (mapa esquemático, coordenadas em 1000 × 420) ---------- */
  var STOPS = {
    g1: { x: 730, y: 218, side: 'l' }, g2: { x: 760, y: 92, side: 'l' }, g3: { x: 900, y: 168, side: 't' },
    g4: { x: 130, y: 244, side: 'r' }, g5: { x: 780, y: 151, side: 'l' }, g6: { x: 170, y: 143, side: 'r' },
    g7: { x: 150, y: 296, side: 'b' }, g8: { x: 790, y: 300, side: 'r' }
  };
  var map = document.querySelector('[data-map]');
  var pts = O.gigs.map(function (g) { return STOPS[g.id]; });
  var d = 'M' + pts[0].x + ' ' + pts[0].y;
  for (var i = 1; i < pts.length; i++) {
    var a = pts[i - 1], b = pts[i], dist = Math.hypot(b.x - a.x, b.y - a.y);
    d += ' Q' + Math.round((a.x + b.x) / 2) + ' ' + Math.round(Math.min(a.y, b.y) - dist * .3) + ' ' + b.x + ' ' + b.y;
  }
  map.querySelector('[data-path]').setAttribute('d', d);
  map.querySelector('[data-path-bg]').setAttribute('d', d);
  map.querySelector('[data-stops]').innerHTML = O.gigs.map(function (g, k) {
    var s = STOPS[g.id];
    return '<li><button type="button" class="stop" data-stop="' + g.id + '" data-side="' + s.side + '" aria-pressed="false" style="--x:' + (s.x / 10) + '%;--y:' + (s.y / 4.2).toFixed(2) + '%;--k:' + k + '" aria-label="Paragem ' + (k + 1) + ': ' + g.city + ', ' + F.long(g.date) + '">' + (k + 1) +
      '<span class="stop-l" aria-hidden="true">' + g.city + '<small>' + F.day(g.date) + ' ' + F.mon(g.date) + '</small></span></button></li>';
  }).join('');
  H.onceVisible(map, 'is-drawn', .35);

  var wrap = document.querySelector('.map-wrap');
  function scrollable() { if (wrap.scrollWidth > wrap.clientWidth + 2) wrap.setAttribute('tabindex', '0'); else wrap.removeAttribute('tabindex'); }
  scrollable(); window.addEventListener('resize', scrollable);

  var card = document.querySelector('[data-stop-card]'), listEl = document.querySelector('[data-cal-list]');
  function select(id) {
    var g = O.gigs.find(function (x) { return x.id === id; }), k = O.gigs.indexOf(g);
    map.querySelectorAll('[data-stop]').forEach(function (b) { b.setAttribute('aria-pressed', String(b.getAttribute('data-stop') === id)); });
    card.innerHTML = '<img class="sc-img" src="' + O.photo(g.photo) + '" alt="" loading="lazy"><div class="sc-body">' +
      '<span class="sc-leg">Paragem ' + (k + 1) + ' de ' + O.gigs.length + ' · ' + O.TYPES[g.type] + '</span>' +
      '<h3>' + g.city + '</h3><p>' + F.long(g.date) + ' · ' + g.time + '<br>' + g.venue + ' (demo)</p>' +
      '<div class="gig-act">' + H.actions(g) + '</div>' +
      '<button type="button" class="sc-near" data-near="' + g.city + '">Pedir uma data perto de ' + g.city + ' →</button></div>';
    listEl.querySelectorAll('.leg').forEach(function (r) { r.classList.toggle('is-hl', r.getAttribute('data-id') === id); });
  }
  map.addEventListener('click', function (e) { var b = e.target.closest('[data-stop]'); if (b) select(b.getAttribute('data-stop')); });

  /* Agenda partilhada: lista em "etapas" com o número da paragem; o filtro esbate as paragens no mapa */
  O.calendar(document.querySelector('[data-cal]'), {
    item: function (g, i) {
      return '<li class="leg" data-id="' + g.id + '" style="--i:' + i + '"><span class="leg-n">' + (O.gigs.indexOf(g) + 1) + '</span>' +
        '<span class="leg-d">' + F.day(g.date) + ' ' + F.mon(g.date) + '<small>' + F.wd(g.date) + ' · ' + g.time + '</small></span>' +
        '<span class="leg-c">' + g.city + '</span>' +
        '<span class="leg-v"><b>' + g.venue + '</b>' + O.TYPES[g.type] + ' · demo</span>' +
        '<span class="gig-act">' + H.actions(g) + '</span></li>';
    },
    detail: function (g) {
      return '<img class="md-img" src="' + O.photo(g.photo) + '" alt="" loading="lazy"><div class="md-body"><p class="eyebrow">' + F.long(g.date) + ' · ' + g.time + '</p><h4>' + g.city + '</h4><p>' + g.venue + ' · ' + O.TYPES[g.type] + ' (demo)</p><div class="gig-act">' + H.actions(g) + '</div></div>';
    },
    afterList: function (list) {
      var shown = {};
      list.querySelectorAll('.leg').forEach(function (r) { shown[r.getAttribute('data-id')] = true; });
      map.querySelectorAll('[data-stop]').forEach(function (b) { b.classList.toggle('is-dim', !shown[b.getAttribute('data-stop')]); });
      var cur = map.querySelector('[data-stop][aria-pressed="true"]');
      if (cur) list.querySelectorAll('.leg').forEach(function (r) { r.classList.toggle('is-hl', r.getAttribute('data-id') === cur.getAttribute('data-stop')); });
    }
  });
  select('g1');

  /* ---------- Cena final: pedido na página ---------- */
  document.querySelector('[data-booking-mount]').innerHTML = O.bookingMarkup('bk11');
  var form = document.getElementById('bk11');
  O.booking(form);
  var from = document.querySelector('[data-from]');
  card.addEventListener('click', function (e) {
    var b = e.target.closest('[data-near]'); if (!b) return;
    var city = b.getAttribute('data-near');
    form.querySelector('input[name="cidade"]').value = city;
    from.hidden = false;
    from.textContent = 'Cidade preenchida a partir da rota: ' + city + '. Pode alterá-la no passo 2.';
    document.getElementById('contratar').scrollIntoView({ behavior: reduce ? 'auto' : 'smooth' });
    var first = form.querySelector('input[name="tipo"]'); if (first) first.focus({ preventScroll: true });
  });
  form.addEventListener('reset', function () { from.hidden = true; });
  H.onceVisible(document.querySelector('.final-photo'), 'is-in', .3);

  /* ---------- Sessão: três câmaras ---------- */
  O.video();
  var program = document.querySelector('.program');
  H.sessions(program, Array.prototype.slice.call(document.querySelectorAll('.cam')));
  program.addEventListener('hf:swap', function (e) {
    program.querySelector('[data-cam-label]').textContent = e.detail.getAttribute('data-cam');
    program.querySelector('img').alt = e.detail.getAttribute('data-title') + ' (fotografia ilustrativa).';
  });

  O.tracks(document.querySelector('[data-tracks]'));
  O.reveal();

  /* ---------- Créditos finais: fotografias ---------- */
  var keys = ['stage-lights', 'guitarist-blue', 'bongo-hands', 'phone-lights', 'band-stage-violet', 'hands-backlit', 'dusk-leap', 'stadium-sunset', 'hands-daylight', 'samba-rua'];
  document.querySelector('[data-roll-photos]').innerHTML = keys.map(function (k) {
    var c = O.CREDITS[k];
    return '<li data-reveal><span class="r-role">' + k.replace(/-/g, ' ') + '</span><span class="r-name"><a href="' + c.p + '" rel="noopener">' + c.a + '</a> <small>· <a href="' + c.lu + '" rel="noopener license">' + c.l + '</a></small></span></li>';
  }).join('');
  O.reveal('[data-roll-photos] [data-reveal]');
})();
