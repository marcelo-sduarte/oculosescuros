/* 10 · Bastidores */
(function () {
  'use strict';
  var O = window.OE2, H = window.OEH, F = O.fmt, reduce = O.reduce.matches;
  var MONTHS = ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'];

  H.solidNav(document.querySelector('[data-nav]'));

  /* Pedido na própria página */
  document.querySelector('[data-booking-mount]').innerHTML = O.bookingMarkup('bk10');
  var form = document.getElementById('bk10');
  O.booking(form);
  var dateIn = form.querySelector('input[name="data"]');
  var card = document.querySelector('.db-book');
  var pickedBox = document.querySelector('[data-picked]');
  var picked = '';

  function renderPicked(bump) {
    var d = dateIn.value, s = H.dateState(d);
    if (!d) {
      pickedBox.innerHTML = '<span class="pk-cal is-empty"><small>dia</small><b>—</b></span><span class="pk-txt"><strong>Nenhum dia escolhido</strong>Toque num dia livre do calendário ou escreva a data no pedido.</span>';
    } else {
      pickedBox.innerHTML = '<span class="pk-cal"><small>' + F.wd(d) + ' · ' + F.mon(d) + '</small><b>' + F.day(d) + '</b></span>' +
        '<span class="pk-txt"><strong>' + F.long(d) + '</strong><span class="is-' + s + '">' + H.STATE_LABEL[s] + '</span></span>';
    }
    if (bump && !reduce) { pickedBox.classList.remove('is-bump'); void pickedBox.offsetWidth; pickedBox.classList.add('is-bump'); }
  }
  function syncMarks() {
    picked = dateIn.value;
    document.querySelectorAll('[data-pick]').forEach(function (b) {
      var on = b.getAttribute('data-pick') === picked;
      b.setAttribute('aria-pressed', String(on));
      b.classList.toggle('is-picked', on && b.classList.contains('cal-day'));
    });
  }
  dateIn.addEventListener('change', function () { renderPicked(true); syncMarks(); });
  dateIn.addEventListener('input', function () { renderPicked(false); syncMarks(); });
  form.addEventListener('reset', function () { setTimeout(function () { renderPicked(false); syncMarks(); }, 0); });
  renderPicked(false);

  /* Agenda: mês por defeito; os dias sem concerto passam a botões que preenchem o pedido */
  var root = document.querySelector('[data-cal]');
  var grid = root.querySelector('[data-cal-grid]'), title = root.querySelector('[data-cal-title]'), detail = root.querySelector('[data-cal-detail]');
  var cal = O.calendar(root, {
    view: 'month',
    item: function (g, i) {
      return '<li class="li-gig" style="--i:' + i + '"><img src="' + O.photo(g.photo) + '" alt="" loading="lazy">' +
        '<div class="li-d">' + F.day(g.date) + ' ' + F.mon(g.date) + '<small>' + F.wd(g.date) + ' · ' + g.time + '</small></div>' +
        '<div class="li-c"><strong>' + g.city + '</strong><span>' + g.venue + ' · ' + O.TYPES[g.type] + ' · demo</span></div>' +
        '<div class="gig-act">' + H.actions(g) + '</div></li>';
    },
    detail: function (g) {
      return '<div class="dd"><img src="' + O.photo(g.photo) + '" alt="" loading="lazy"><div><p class="eyebrow">' + F.long(g.date) + ' · ' + g.time + '</p><h4>' + g.city + '</h4><p>' + g.venue + ' · ' + O.TYPES[g.type] + ' (demo)</p><div class="gig-act">' + H.actions(g) + '</div></div></div>';
    }
  });

  function current() { var p = (title.textContent || '').split(' '); return { m: MONTHS.indexOf(p[0]), y: parseInt(p[1], 10) }; }
  function enhance() {
    var c = current(); if (c.m < 0) return;
    grid.querySelectorAll('.cal-day').forEach(function (el) {
      var n = parseInt(el.querySelector('.cal-n').textContent, 10), k = H.iso(c.y, c.m, n);
      var dow = new Date(c.y, c.m, n).getDay();
      if (dow === 5 || dow === 6) el.classList.add('is-we');
      if (el.tagName === 'BUTTON') {
        var g = O.gigs.find(function (x) { return x.id === el.getAttribute('data-gig'); });
        if (g) el.style.setProperty('--ph', 'url(' + O.photo(g.photo) + ')');
        return;
      }
      var s = H.dateState(k);
      if (s !== 'livre' && s !== 'pre') return;
      var b = document.createElement('button');
      b.type = 'button';
      b.className = el.className + ' is-free';
      b.setAttribute('data-pick', k);
      b.setAttribute('aria-pressed', String(k === picked));
      if (k === picked) b.classList.add('is-picked');
      b.setAttribute('aria-label', F.long(k) + ': ' + (s === 'pre' ? 'pré-reservado, pedir em lista de espera' : 'livre, pedir este dia'));
      b.innerHTML = '<span class="cal-n">' + n + '</span><span class="cal-tag">' + (s === 'pre' ? 'pré-reserva' : 'pedir') + '</span>';
      b.removeAttribute('title');
      el.replaceWith(b);
    });
  }
  new MutationObserver(enhance).observe(grid, { childList: true });
  enhance();

  function freeDetail(k) {
    var s = H.dateState(k);
    detail.innerHTML = '<div class="dd dd-free' + (s === 'pre' ? ' is-pre' : '') + '"><span class="dd-n">' + F.day(k) + '</span><div><p class="eyebrow">' + (s === 'pre' ? 'Pré-reservado · lista de espera' : 'Livre · demo') + '</p>' +
      '<h4>' + F.long(k) + '</h4><button type="button" class="dd-go" data-continue>Continuar o pedido →</button></div></div>';
  }
  function pick(k) {
    dateIn.value = k;
    dateIn.dispatchEvent(new Event('change', { bubbles: true }));
    freeDetail(k);
    if (!reduce) { card.classList.remove('is-flash'); void card.offsetWidth; card.classList.add('is-flash'); }
  }
  function goMonth(k) {
    cal.setView('month');
    var p = k.split('-'), want = +p[0] * 12 + (+p[1] - 1), c = current(), have = c.y * 12 + c.m, guard = 12;
    while (have !== want && guard--) { root.querySelector(have < want ? '[data-cal-next]' : '[data-cal-prev]').click(); c = current(); have = c.y * 12 + c.m; }
  }
  root.addEventListener('click', function (e) {
    var b = e.target.closest('[data-pick]');
    if (b && root.contains(b)) { pick(b.getAttribute('data-pick')); return; }
    if (e.target.closest('[data-continue]')) {
      var first = form.querySelector('input[name="tipo"]');
      card.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'nearest' });
      if (first) first.focus({ preventScroll: true });
    }
  });

  /* Sábados livres no herói: escolhem o dia e levam à agenda */
  var satList = document.querySelector('[data-sat]');
  satList.innerHTML = H.freeSaturdays(4).map(function (s) {
    return '<li><button type="button" class="sat-btn' + (s.state === 'pre' ? ' is-pre' : '') + '" data-pick="' + s.date + '" aria-pressed="false" aria-label="' + F.long(s.date) + ', ' + (s.state === 'pre' ? 'pré-reservado' : 'livre') + ': escolher este dia"><b>' + parseInt(F.day(s.date), 10) + ' ' + F.mon(s.date) + '</b><small>' + (s.state === 'pre' ? 'pré-reserva' : 'livre') + '</small></button></li>';
  }).join('');
  satList.addEventListener('click', function (e) {
    var b = e.target.closest('[data-pick]'); if (!b) return;
    var k = b.getAttribute('data-pick');
    goMonth(k); pick(k);
    document.getElementById('agenda').scrollIntoView({ behavior: reduce ? 'auto' : 'smooth' });
  });

  /* Ao vivo */
  O.video();
  H.sessions(document.querySelector('.live [data-video]'), Array.prototype.slice.call(document.querySelectorAll('.take')));
  document.querySelector('.live [data-video]').addEventListener('hf:swap', function (e) {
    this.querySelector('img').alt = e.detail.getAttribute('data-title') + ' (fotografia ilustrativa).';
  });

  O.tracks(document.querySelector('[data-tracks]'));
  O.reveal();
  O.credits(document.querySelector('[data-credits]'), ['band-stage-violet', 'bongo-hands', 'guitarist-blue', 'band-festival-evening', 'conga-hand', 'hands-backlit', 'samba-rua', 'phone-lights', 'conga-sand', 'stage-lights', 'hands-daylight', 'stadium-sunset']);
})();
