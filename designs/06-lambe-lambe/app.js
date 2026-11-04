/* 06 · Lambe-Lambe */
(function () {
  'use strict';
  var O = window.OE2, reduce = O.reduce.matches, F = O.fmt;

  /* Título que estica até encher a largura (eixo wdth da Anybody) */
  var mega = document.querySelector('.mega');
  var lines = Array.prototype.slice.call(mega.querySelectorAll('[data-stretch]'));
  function fitOne(el, max) {
    el.style.fontSize = '';
    var lo = 50, hi = 150;
    el.style.setProperty('--w', 50);
    if (el.offsetWidth > max) { el.style.fontSize = (parseFloat(getComputedStyle(el).fontSize) * max / el.offsetWidth * .99) + 'px'; return 50; }
    for (var i = 0; i < 9; i++) { var mid = (lo + hi) / 2; el.style.setProperty('--w', mid); if (el.offsetWidth > max) hi = mid; else lo = mid; }
    return Math.floor(lo);
  }
  function fit(animate) {
    mega.classList.remove('is-fitted');
    var max = mega.clientWidth;
    var targets = lines.map(function (el) { return fitOne(el, max); });
    if (animate && !reduce) {
      lines.forEach(function (el) { el.style.setProperty('--w', 50); });
      void mega.offsetWidth;
      mega.classList.add('is-fitted');
    }
    lines.forEach(function (el, i) { el.style.setProperty('--w', targets[i]); });
  }
  var ready = document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve();
  ready.then(function () { fit(true); document.body.classList.add('is-ready'); });
  setTimeout(function () { document.body.classList.add('is-ready'); }, 1200); // sem rede/fontes
  var rt; window.addEventListener('resize', function () { clearTimeout(rt); rt = setTimeout(function () { fit(false); }, 150); });

  /* Títulos de secção esticam ao entrar no ecrã */
  var stretchy = Array.prototype.slice.call(document.querySelectorAll('[data-stretch-scroll]'));
  function onScroll() {
    var vh = window.innerHeight;
    stretchy.forEach(function (el) {
      var b = el.getBoundingClientRect();
      var p = Math.min(1, Math.max(0, (vh - b.top) / (vh * .7)));
      el.style.fontStretch = (50 + p * 60).toFixed(1) + '%';
    });
  }
  if (reduce) stretchy.forEach(function (el) { el.style.fontStretch = '90%'; });
  else {
    var ticking = false;
    window.addEventListener('scroll', function () { if (!ticking) { ticking = true; requestAnimationFrame(function () { onScroll(); ticking = false; }); } }, { passive: true });
    onScroll();
  }

  /* Faixas */
  var rib = document.querySelector('[data-ribbons]');
  rib.querySelector('[data-rb-pause]').addEventListener('click', function () {
    var on = this.getAttribute('aria-pressed') !== 'true';
    this.setAttribute('aria-pressed', String(on)); this.textContent = on ? 'Retomar faixas' : 'Parar faixas';
    rib.classList.toggle('is-paused', on);
  });

  /* Agenda em cartazes */
  var DUO = { clube: 'duo-rose', festival: 'duo-ink', rua: 'duo-leaf' };
  function poster(g, i, tag) {
    var s = O.STATUS[g.status];
    return '<' + (tag || 'li') + ' class="poster pending" style="--i:' + (i || 0) + '">' +
      '<figure class="duo ' + DUO[g.type] + '"><img src="' + O.photo(g.photo) + '" alt="" loading="lazy"></figure>' +
      (g.status === 'esgotado' ? '<span class="stamp">Esgotado</span>' : '') +
      '<div class="po-date"><span class="po-day">' + F.day(g.date) + '</span><span class="po-mon">' + F.mon(g.date) + '</span><span class="po-wd">' + F.wd(g.date) + '<br>' + g.time + '</span></div>' +
      '<p class="po-city">' + g.city + '</p>' +
      '<p class="po-venue">' + g.venue + ' · ' + O.TYPES[g.type] + '</p>' +
      '<div class="po-act"><span class="tag">' + s.label + '</span>' +
      (s.cta ? '<a class="po-btn" href="#" data-ticket="' + g.id + '">Bilhetes</a>' : '') +
      '<button type="button" class="po-btn ghost" data-ics="' + g.id + '" aria-label="Adicionar ' + g.city + ' ao calendário">+ Cal</button></div>' +
      '</' + (tag || 'li') + '>';
  }
  function pasteIn(scope) {
    var ps = scope.querySelectorAll('.poster.pending');
    if (reduce || !('IntersectionObserver' in window)) { ps.forEach(function (p) { p.classList.remove('pending'); }); return; }
    var io = new IntersectionObserver(function (en) {
      en.forEach(function (e) { if (e.isIntersecting) { e.target.classList.remove('pending'); e.target.classList.add('is-in'); io.unobserve(e.target); } });
    }, { threshold: .15 });
    ps.forEach(function (p) { io.observe(p); });
  }
  O.calendar(document.querySelector('[data-cal]'), {
    item: function (g, i) { return poster(g, i); },
    afterList: pasteIn,
    detail: function (g) { return poster(g, 0, 'div').replace('poster pending', 'poster'); }
  });

  /* Sábados livres: escolher um preenche a data do pedido */
  var wk = document.querySelector('[data-weekends]');
  var html = '', d = new Date(2026, 10, 7);
  for (var i = 0; i < 8; i++, d.setDate(d.getDate() + 7)) {
    var key = d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
    var busy = O.gigs.some(function (g) { return g.date === key; }) || O.holds[key] === 'ocupado';
    var pre = O.holds[key] === 'pre';
    var label = F.day(key) + ' ' + F.mon(key);
    if (busy) html += '<div class="wk is-busy"><b>' + F.day(key) + '</b><span>' + F.mon(key) + ' · ocupado</span></div>';
    else html += '<button type="button" class="wk' + (pre ? ' is-pre' : '') + '" data-book-open data-book-date="' + key + '" aria-label="Pedir ' + label + (pre ? ' (pré-reservado)' : ' (livre)') + '"><b>' + F.day(key) + '</b><span>' + F.mon(key) + ' · ' + (pre ? 'pré-reserva' : 'livre') + '</span></button>';
  }
  wk.innerHTML = html;

  /* Pedido */
  document.querySelector('[data-booking-mount]').innerHTML = O.bookingMarkup('bk06');
  O.booking(document.getElementById('bk06'));

  /* Vídeos */
  O.video();
  var vlist = document.querySelector('.vid-list');
  O.tabs(vlist);
  var vid = document.querySelector('.vid'), vImg = vid.querySelector('img'), vBtn = vid.querySelector('.vid-play');
  vlist.addEventListener('click', function (e) {
    var b = e.target.closest('[data-vid]'); if (!b) return;
    vImg.src = O.photo(b.getAttribute('data-vid'), 2000);
    vBtn.innerHTML = '<span aria-hidden="true">▶</span> Ver “' + b.getAttribute('data-title') + '”';
    vid.classList.remove('is-playing'); vid.querySelector('[data-video-note]').hidden = true;
    vid.querySelector('.vid-credit').textContent = 'Foto ilustrativa · ' + O.CREDITS[b.getAttribute('data-vid')].a + ' · ' + O.CREDITS[b.getAttribute('data-vid')].l;
  });

  O.tracks(document.querySelector('[data-tracks]'));
  O.reveal();
  O.credits(document.querySelector('[data-credits]'), ['band-festival-evening', 'hands-daylight', 'bongo-hands', 'samba-rua', 'band-stage-violet', 'conga-sand', 'stage-lights', 'dusk-leap', 'stadium-sunset', 'guitarist-blue', 'hands-backlit', 'phone-lights']);
})();
