/* 09 · Ribalta */
(function () {
  'use strict';
  var O = window.OE2, H = window.OEH, F = O.fmt, reduce = O.reduce.matches;

  H.solidNav(document.querySelector('[data-nav]'));

  /* Focos: o feixe central segue o ponteiro na horizontal; botão para parar as luzes */
  var stage = document.querySelector('[data-stage]');
  var media = stage.querySelector('.stage-media');
  if (!reduce && window.matchMedia('(pointer: fine)').matches) {
    var aim = 0, want = 0, raf = 0;
    function step() { aim += (want - aim) * .08; media.style.setProperty('--aim', aim.toFixed(2) + 'deg'); if (Math.abs(want - aim) > .05) raf = requestAnimationFrame(step); else raf = 0; }
    stage.addEventListener('pointermove', function (e) {
      if (stage.classList.contains('is-still')) return;
      var b = stage.getBoundingClientRect();
      want = -((e.clientX - b.left) / b.width - .5) * 50; // à direita do centro → ângulo negativo
      if (!raf) raf = requestAnimationFrame(step);
    });
    stage.addEventListener('pointerleave', function () { want = 0; if (!raf) raf = requestAnimationFrame(step); });
  }
  stage.querySelector('[data-beam-pause]').addEventListener('click', function () {
    var on = this.getAttribute('aria-pressed') !== 'true';
    this.setAttribute('aria-pressed', String(on));
    this.textContent = on ? 'Mover luzes' : 'Parar luzes';
    stage.classList.toggle('is-still', on);
  });

  /* Coluna lateral: próximas 3 datas */
  document.querySelector('[data-rail]').innerHTML = O.gigs.slice(0, 3).map(function (g) {
    return '<li><a class="rail-gig" href="#agenda"><b>' + F.day(g.date) + '<small>' + F.mon(g.date) + ' · ' + F.wd(g.date) + '</small></b><strong>' + g.city + '</strong><span>' + g.venue + ' · ' + O.STATUS[g.status].label + '</span></a></li>';
  }).join('');

  /* Agenda: linhas agrupadas por mês; a foto do concerto entra como um feixe ao passar */
  var lastMo = '';
  O.calendar(document.querySelector('[data-cal]'), {
    item: function (g, i) {
      if (i === 0) lastMo = '';
      var mo = F.month(g.date) + ' ' + F.year(g.date), head = '';
      if (mo !== lastMo) { head = '<li class="mo" aria-hidden="true">' + mo + '</li>'; lastMo = mo; }
      return head + '<li class="row" style="--i:' + i + '">' +
        '<img class="row-ph" src="' + O.photo(g.photo) + '" alt="" loading="lazy">' +
        '<div class="row-date">' + F.day(g.date) + '<small>' + F.mon(g.date) + ' · ' + F.wd(g.date) + ' · ' + g.time + '</small></div>' +
        '<div class="row-city">' + g.city + '</div>' +
        '<div class="row-venue"><b>' + g.venue + '</b>' + O.TYPES[g.type] + ' · demo</div>' +
        '<div class="gig-act">' + H.actions(g) + '</div></li>';
    },
    detail: function (g) {
      return '<img class="md-img" src="' + O.photo(g.photo) + '" alt="" loading="lazy">' +
        '<div class="md-body"><p class="eyebrow">' + F.long(g.date) + ' · ' + g.time + '</p><h4>' + g.city + '</h4><p>' + g.venue + ' · ' + O.TYPES[g.type] + ' (demo)</p><div class="gig-act">' + H.actions(g) + '</div></div>';
    }
  });

  /* Pedido em modal */
  document.querySelector('[data-booking-mount]').innerHTML = O.bookingMarkup('bk09');
  O.booking(document.getElementById('bk09'));

  /* Verificador de data: mostra o estado e prepara o botão para abrir o pedido com o dia */
  var check = document.querySelector('[data-check]');
  var input = check.querySelector('input'), out = check.querySelector('[data-check-out]'), go = check.querySelector('[data-check-go]');
  var MSG = {
    livre: function (d) { return 'Livre (demo): ' + F.long(d) + '.'; },
    pre: function (d) { return 'Pré-reservado: ' + F.long(d) + '. Pode pedir e ficar em lista de espera.'; },
    gig: function (d) { var g = O.gigs.find(function (x) { return x.date === d; }); return 'Ocupado: concerto em ' + g.city + ' (' + g.venue + '). Escolha outro dia.'; },
    ocupado: function (d) { return 'Ocupado: ' + F.long(d) + '. Escolha outro dia.'; }
  };
  function update() {
    var d = input.value, s = H.dateState(d);
    out.className = 'check-out' + (s ? ' is-' + s : '');
    if (!s) { out.textContent = 'Escolha um dia entre novembro de 2026 e dezembro de 2027.'; go.removeAttribute('data-book-date'); go.textContent = 'Pedir uma data'; return; }
    out.textContent = MSG[s](d);
    var busy = s === 'gig' || s === 'ocupado';
    if (busy) { go.removeAttribute('data-book-date'); go.textContent = 'Pedir outro dia'; }
    else { go.setAttribute('data-book-date', d); go.textContent = 'Pedir ' + parseInt(F.day(d), 10) + ' ' + F.mon(d); }
  }
  input.addEventListener('input', update); input.addEventListener('change', update);
  check.addEventListener('submit', function (e) { e.preventDefault(); go.click(); });
  update();

  /* Ao vivo: troca de sessão; o brilho ambiente acompanha a imagem */
  O.video();
  var screen = document.querySelector('.screen'), glow = document.querySelector('[data-glow]');
  var player = screen.querySelector('[data-video]');
  var sess = Array.prototype.slice.call(document.querySelectorAll('.sess'));
  sess.forEach(function (b) { b.addEventListener('click', function () { screen.classList.add('is-swapping'); }); });
  H.sessions(player, sess);
  player.addEventListener('hf:swap', function (e) {
    var k = e.detail.getAttribute('data-clip');
    glow.src = O.photo(k);
    player.querySelector('img').alt = e.detail.querySelector('strong').textContent + ' (fotografia ilustrativa).';
    var c = O.CREDITS[k]; player.querySelector('.photo-tag').textContent = 'Foto ilustrativa · ' + c.a + ', ' + c.l;
    screen.classList.remove('is-swapping');
  });

  O.tracks(document.querySelector('[data-tracks]'));
  O.reveal();
  O.credits(document.querySelector('[data-credits]'), ['stage-lights', 'band-festival-evening', 'guitarist-blue', 'bongo-hands', 'conga-hand', 'hands-daylight', 'band-stage-violet', 'stadium-sunset', 'samba-rua', 'hands-backlit', 'phone-lights']);
})();
