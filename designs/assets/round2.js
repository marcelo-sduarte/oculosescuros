/* Ronda 2 · lógica partilhada pelos conceitos 05–08.
   Dados de demonstração, agenda (lista/mês/filtros), pedido de contratação (modal ou inline),
   fachada de vídeo, revelações ao fazer scroll. Nada é enviado para lado nenhum. */
(function () {
  'use strict';

  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)');

  /* ---------- Dados demo (fictícios) ---------- */
  var gigs = [
    { id: 'g1', date: '2026-11-14', time: '22:30', city: 'Lisboa', venue: 'Cais do Som', type: 'clube', status: 'bilhetes', photo: 'stage-lights' },
    { id: 'g2', date: '2026-11-22', time: '17:00', city: 'Porto', venue: 'Jardim do Rio', type: 'rua', status: 'livre', photo: 'hands-daylight' },
    { id: 'g3', date: '2026-12-05', time: '23:00', city: 'Madrid', venue: 'Sala Trópico', type: 'clube', status: 'poucos', photo: 'band-stage-violet' },
    { id: 'g4', date: '2026-12-31', time: '23:30', city: 'Salvador', venue: 'Réveillon no Farol', type: 'festival', status: 'bilhetes', photo: 'stadium-sunset' },
    { id: 'g5', date: '2027-01-16', time: '21:30', city: 'Coimbra', venue: 'Teatro do Largo', type: 'clube', status: 'esgotado', photo: 'guitarist-blue' },
    { id: 'g6', date: '2027-02-06', time: '16:00', city: 'Recife', venue: 'Bloco na Rua da Aurora', type: 'rua', status: 'livre', photo: 'samba-rua' },
    { id: 'g7', date: '2027-02-13', time: '18:00', city: 'Salvador', venue: 'Circuito da Orla', type: 'festival', status: 'bilhetes', photo: 'hands-backlit' },
    { id: 'g8', date: '2027-03-20', time: '22:00', city: 'Faro', venue: 'Festival Maré Alta', type: 'festival', status: 'breve', photo: 'phone-lights' }
  ];
  var holds = { '2026-11-28': 'pre', '2026-12-12': 'pre', '2027-01-30': 'pre', '2027-04-10': 'ocupado' };

  var TYPES = { clube: 'Sala', festival: 'Festival', rua: 'Rua', privado: 'Privado' };
  var STATUS = {
    bilhetes: { label: 'Bilhetes', cta: true },
    poucos: { label: 'Últimos bilhetes', cta: true },
    esgotado: { label: 'Esgotado', cta: false },
    livre: { label: 'Entrada livre', cta: false },
    breve: { label: 'Em breve', cta: false }
  };

  /* ---------- Datas ---------- */
  var MON = ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez'];
  var MONTH = ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'];
  var WD = ['dom', 'seg', 'ter', 'qua', 'qui', 'sex', 'sáb'];
  function parse(iso) { var p = iso.split('-'); return new Date(+p[0], +p[1] - 1, +p[2]); }
  function iso(d) { return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); }
  var fmt = {
    day: function (s) { return String(parse(s).getDate()).padStart(2, '0'); },
    mon: function (s) { return MON[parse(s).getMonth()]; },
    month: function (s) { return MONTH[parse(s).getMonth()]; },
    year: function (s) { return parse(s).getFullYear(); },
    wd: function (s) { return WD[parse(s).getDay()]; },
    long: function (s) { var d = parse(s); return WD[d.getDay()] + ', ' + d.getDate() + ' de ' + MONTH[d.getMonth()] + ' de ' + d.getFullYear(); }
  };

  function photo(name, w) { return '../assets/photos/' + name + '-' + (w || 1000) + '.webp'; }

  /* ---------- Revelar ao entrar no ecrã ---------- */
  function reveal(sel, root) {
    var els = (root || document).querySelectorAll(sel || '[data-reveal]');
    if (!('IntersectionObserver' in window) || reduce.matches) { els.forEach(function (e) { e.classList.add('is-in'); }); return; }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add('is-in'); io.unobserve(en.target); } });
    }, { rootMargin: '0px 0px -10% 0px', threshold: 0.12 });
    els.forEach(function (e) { io.observe(e); });
  }

  /* ---------- .ics para "adicionar ao calendário" ---------- */
  function ics(g) {
    var d = g.date.replace(/-/g, ''), t = g.time.replace(':', '') + '00';
    var body = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Oculos Escuros//prototipo//PT', 'BEGIN:VEVENT',
      'UID:' + g.id + '@oculosescuros.demo', 'DTSTAMP:20261029T120000Z', 'DTSTART:' + d + 'T' + t,
      'SUMMARY:Óculos Escuros · ' + g.venue + ' (DEMO)', 'LOCATION:' + g.venue + ', ' + g.city,
      'DESCRIPTION:Data de demonstração — não é um concerto real.', 'END:VEVENT', 'END:VCALENDAR'].join('\r\n');
    var a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([body], { type: 'text/calendar' }));
    a.download = 'oculos-escuros-' + g.date + '.ics';
    document.body.appendChild(a); a.click(); a.remove();
  }

  /* ---------- Agenda: lista / mês / filtros ----------
     Marcação esperada dentro de root:
     [data-cal-view="list|month"]  [data-cal-filter="todos|clube|festival|rua"]
     [data-cal-list]  [data-cal-month] com [data-cal-title] [data-cal-prev] [data-cal-next] [data-cal-grid]
     [data-cal-detail] (opcional)  [data-cal-count] (opcional) */
  function calendar(root, opt) {
    opt = opt || {};
    var state = { view: opt.view || 'list', filter: 'todos', y: 2026, m: 10 };
    var list = root.querySelector('[data-cal-list]');
    var month = root.querySelector('[data-cal-month]');
    var grid = root.querySelector('[data-cal-grid]');
    var title = root.querySelector('[data-cal-title]');
    var detail = root.querySelector('[data-cal-detail]');
    var count = root.querySelector('[data-cal-count]');

    function visible() { return gigs.filter(function (g) { return state.filter === 'todos' || g.type === state.filter; }); }

    function renderList() {
      if (!list) return;
      var v = visible();
      list.innerHTML = v.length ? v.map(opt.item).join('') : '<li class="cal-empty">Sem datas deste tipo por agora. Experimente “Todos”.</li>';
      if (count) count.textContent = v.length + (v.length === 1 ? ' data' : ' datas');
      if (opt.afterList) opt.afterList(list);
    }

    function renderMonth() {
      if (!grid) return;
      var first = new Date(state.y, state.m, 1);
      var lead = (first.getDay() + 6) % 7; // segunda primeiro
      var days = new Date(state.y, state.m + 1, 0).getDate();
      var byDate = {};
      visible().forEach(function (g) { byDate[g.date] = g; });
      var html = ['seg', 'ter', 'qua', 'qui', 'sex', 'sáb', 'dom'].map(function (w) { return '<span class="cal-wd" aria-hidden="true">' + w + '</span>'; }).join('');
      for (var i = 0; i < lead; i++) html += '<span class="cal-pad"></span>';
      for (var d = 1; d <= days; d++) {
        var key = iso(new Date(state.y, state.m, d)), g = byDate[key], hold = holds[key];
        if (g) {
          html += '<button type="button" class="cal-day has-gig t-' + g.type + '" data-gig="' + g.id + '" aria-label="' + fmt.long(key) + ': ' + g.venue + ', ' + g.city + '"><span class="cal-n">' + d + '</span><span class="cal-tag">' + g.city + '</span></button>';
        } else {
          html += '<span class="cal-day' + (hold ? ' is-hold' : '') + '"' + (hold ? ' title="Data reservada"' : '') + '><span class="cal-n">' + d + '</span>' + (hold ? '<span class="cal-tag">reservado</span>' : '') + '</span>';
        }
      }
      grid.innerHTML = html;
      if (title) title.textContent = MONTH[state.m] + ' ' + state.y;
      var firstGig = grid.querySelector('[data-gig]');
      if (detail) showDetail(firstGig ? firstGig.getAttribute('data-gig') : null);
    }

    function showDetail(id) {
      if (!detail) return;
      grid && grid.querySelectorAll('[data-gig]').forEach(function (b) { b.setAttribute('aria-pressed', String(b.getAttribute('data-gig') === id)); });
      var g = gigs.find(function (x) { return x.id === id; });
      detail.innerHTML = g ? opt.detail(g) : '<p class="cal-empty">Sem concertos públicos neste mês. As datas marcadas “reservado” são eventos privados ou pré-reservas.</p>';
    }

    function setView(v) {
      state.view = v;
      root.querySelectorAll('[data-cal-view]').forEach(function (b) { b.setAttribute('aria-pressed', String(b.getAttribute('data-cal-view') === v)); });
      if (list) list.closest('[data-cal-listwrap]') ? (list.closest('[data-cal-listwrap]').hidden = v !== 'list') : (list.hidden = v !== 'list');
      if (month) month.hidden = v !== 'month';
      if (v === 'month') renderMonth();
      root.setAttribute('data-view', v);
    }

    root.addEventListener('click', function (e) {
      var t = e.target.closest('button, a');
      if (!t || !root.contains(t)) return;
      if (t.hasAttribute('data-cal-view')) setView(t.getAttribute('data-cal-view'));
      else if (t.hasAttribute('data-cal-filter')) {
        state.filter = t.getAttribute('data-cal-filter');
        root.querySelectorAll('[data-cal-filter]').forEach(function (b) { b.setAttribute('aria-pressed', String(b === t)); });
        renderList(); if (state.view === 'month') renderMonth();
      }
      else if (t.hasAttribute('data-cal-prev') || t.hasAttribute('data-cal-next')) {
        state.m += t.hasAttribute('data-cal-next') ? 1 : -1;
        if (state.m < 0) { state.m = 11; state.y--; } if (state.m > 11) { state.m = 0; state.y++; }
        // limite da época demo: nov 2026 → abr 2027
        var k = state.y * 12 + state.m; if (k < 2026 * 12 + 10) { state.y = 2026; state.m = 10; } if (k > 2027 * 12 + 3) { state.y = 2027; state.m = 3; }
        renderMonth();
      }
      else if (t.hasAttribute('data-gig')) showDetail(t.getAttribute('data-gig'));
      else if (t.hasAttribute('data-ics')) { e.preventDefault(); ics(gigs.find(function (x) { return x.id === t.getAttribute('data-ics'); })); }
      else if (t.hasAttribute('data-ticket')) { e.preventDefault(); toast(root, 'Protótipo: aqui abre a bilheteira do promotor.'); }
    });

    renderList(); setView(state.view);
    return { setView: setView, show: showDetail };
  }

  function toast(near, msg) {
    var t = document.querySelector('.oe-toast');
    if (!t) { t = document.createElement('div'); t.className = 'oe-toast'; t.setAttribute('role', 'status'); document.body.appendChild(t); }
    t.textContent = msg; t.classList.add('is-on');
    clearTimeout(t._h); t._h = setTimeout(function () { t.classList.remove('is-on'); }, 2800);
  }

  /* ---------- Pedido de contratação ----------
     form[data-booking] com fieldsets [data-step] (1..n), botões [data-next] [data-back],
     [data-progress] (opcional), [data-date-hint], [data-success], [data-summary].
     Se o form estiver num <dialog>, [data-book-open] abre-o e [data-book-close] fecha-o. */
  function booking(form, opt) {
    opt = opt || {};
    var dlg = form.closest('dialog');
    var steps = Array.prototype.slice.call(form.querySelectorAll('[data-step]'));
    var success = form.parentElement.querySelector('[data-success]');
    var summary = form.parentElement.querySelector('[data-summary]');
    var progress = form.parentElement.querySelector('[data-progress]');
    var hint = form.querySelector('[data-date-hint]');
    var dateIn = form.querySelector('input[name="data"]');
    var cur = 0, lastOpener = null;

    function go(i) {
      cur = Math.max(0, Math.min(steps.length - 1, i));
      steps.forEach(function (s, k) { s.hidden = k !== cur; s.classList.toggle('is-current', k === cur); });
      if (progress) progress.querySelectorAll('li').forEach(function (li, k) {
        li.classList.toggle('is-done', k < cur); li.classList.toggle('is-current', k === cur);
        if (k === cur) li.setAttribute('aria-current', 'step'); else li.removeAttribute('aria-current');
      });
      form.setAttribute('data-cur', cur + 1);
    }

    function err(input, msg) {
      var id = input.name + '-err-' + (form.id || 'f');
      var box = form.querySelector('#' + CSS.escape(id));
      if (!box) { box = document.createElement('p'); box.className = 'field-error'; box.id = id; (input.closest('.fld') || input.parentElement).appendChild(box); }
      box.textContent = msg || '';
      if (msg) { input.setAttribute('aria-invalid', 'true'); input.setAttribute('aria-describedby', id); }
      else { input.removeAttribute('aria-invalid'); }
    }

    function validate(step) {
      var ok = true, firstBad = null;
      step.querySelectorAll('input, select, textarea').forEach(function (inp) {
        var msg = '';
        if (inp.type === 'radio') {
          var group = step.querySelectorAll('input[name="' + inp.name + '"]');
          if (inp.required && !step.querySelector('input[name="' + inp.name + '"]:checked') && inp === group[0]) msg = 'Escolha uma opção.';
          else if (inp !== group[0]) return;
        } else if (inp.required && !inp.value.trim()) msg = inp.dataset.msg || 'Preencha este campo.';
        else if (inp.type === 'email' && inp.value && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(inp.value)) msg = 'Escreva um email válido, por exemplo nome@dominio.pt.';
        else if (inp.type === 'checkbox' && inp.required && !inp.checked) msg = 'Precisamos da sua autorização para responder.';
        else if (inp.name === 'data' && inp.value && holds[inp.value] === 'ocupado' || inp.name === 'data' && gigs.some(function (g) { return g.date === inp.value; })) msg = 'Esta data já está ocupada. Escolha outra ou indique alternativas na mensagem.';
        err(inp, msg);
        if (msg) { ok = false; firstBad = firstBad || inp; }
      });
      if (firstBad) firstBad.focus();
      return ok;
    }

    function dateFeedback() {
      if (!dateIn || !hint) return;
      var v = dateIn.value;
      hint.className = 'date-hint';
      if (!v) { hint.textContent = 'Disponibilidade demo: datas com concerto aparecem ocupadas.'; return; }
      var busy = gigs.some(function (g) { return g.date === v; }) || holds[v] === 'ocupado';
      if (busy) { hint.textContent = 'Ocupado: já há concerto a ' + fmt.long(v) + '.'; hint.classList.add('is-busy'); }
      else if (holds[v] === 'pre') { hint.textContent = 'Pré-reservado: pode ficar em lista de espera.'; hint.classList.add('is-pre'); }
      else { hint.textContent = 'Livre (demo): ' + fmt.long(v) + '.'; hint.classList.add('is-free'); }
      err(dateIn, '');
    }
    if (dateIn) { dateIn.min = '2026-11-01'; dateIn.max = '2027-12-31'; dateIn.addEventListener('change', dateFeedback); dateIn.addEventListener('input', dateFeedback); dateFeedback(); }

    form.addEventListener('click', function (e) {
      var b = e.target.closest('[data-next],[data-back]');
      if (!b) return;
      if (b.hasAttribute('data-back')) go(cur - 1);
      else if (validate(steps[cur])) go(cur + 1);
    });

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      if (!validate(steps[cur])) return;
      var btn = form.querySelector('[type="submit"]');
      form.classList.add('is-sending'); btn.disabled = true;
      var label = btn.textContent; btn.textContent = 'A preparar…';
      setTimeout(function () {
        form.classList.remove('is-sending'); btn.disabled = false; btn.textContent = label;
        var fd = new FormData(form);
        if (summary) {
          var rows = [['Evento', fd.get('tipo')], ['Data', fd.get('data') ? fmt.long(fd.get('data')) : '—'], ['Local', [fd.get('local'), fd.get('cidade')].filter(Boolean).join(', ')], ['Público', fd.get('publico')], ['Contacto', [fd.get('nome'), fd.get('email')].filter(Boolean).join(' · ')]];
          summary.innerHTML = rows.filter(function (r) { return r[1]; }).map(function (r) { return '<div><dt>' + r[0] + '</dt><dd>' + String(r[1]).replace(/[<>&]/g, '') + '</dd></div>'; }).join('');
        }
        form.hidden = true; if (progress) progress.hidden = true;
        if (success) { success.hidden = false; var h = success.querySelector('h2,h3,[tabindex]'); if (h) { h.setAttribute('tabindex', '-1'); h.focus(); } }
      }, reduce.matches ? 200 : 1100);
    });

    function reset() {
      form.reset(); form.hidden = false; if (progress) progress.hidden = false; if (success) success.hidden = true;
      form.querySelectorAll('[aria-invalid]').forEach(function (i) { i.removeAttribute('aria-invalid'); });
      form.querySelectorAll('.field-error').forEach(function (p) { p.textContent = ''; });
      go(0); dateFeedback();
    }
    if (success) success.addEventListener('click', function (e) { if (e.target.closest('[data-book-again]')) { reset(); var f = form.querySelector('input,select,textarea'); f && f.focus(); } });

    function open(prefill, opener) {
      lastOpener = opener || document.activeElement;
      if (success && !success.hidden) reset();
      if (prefill) {
        if (prefill.date && dateIn) { dateIn.value = prefill.date; dateFeedback(); }
        if (prefill.tipo) { var r = form.querySelector('[name="tipo"][value="' + prefill.tipo + '"]'); if (r) r.checked = true; }
      }
      if (dlg) {
        if (typeof dlg.showModal === 'function') dlg.showModal(); else dlg.setAttribute('open', '');
        document.documentElement.classList.add('has-modal');
        var f = dlg.querySelector('[autofocus]') || form.querySelector('input,select,textarea'); f && f.focus();
      }
    }
    function close() {
      if (!dlg) return;
      dlg.classList.add('is-closing');
      setTimeout(function () { dlg.classList.remove('is-closing'); dlg.close ? dlg.close() : dlg.removeAttribute('open'); }, reduce.matches ? 0 : 220);
    }
    if (dlg) {
      dlg.addEventListener('close', function () { document.documentElement.classList.remove('has-modal'); if (lastOpener && lastOpener.focus) lastOpener.focus(); });
      dlg.addEventListener('click', function (e) { if (e.target === dlg || e.target.closest('[data-book-close]')) close(); });
      dlg.addEventListener('cancel', function (e) { e.preventDefault(); close(); });
      document.addEventListener('click', function (e) {
        var o = e.target.closest('[data-book-open]');
        if (!o) return;
        e.preventDefault();
        open({ date: o.getAttribute('data-book-date'), tipo: o.getAttribute('data-book-tipo') }, o);
      });
    }
    go(0);
    return { open: open, close: close, reset: reset };
  }


  /* ---------- Marcação do pedido (uma só fonte para os 4 conceitos) ---------- */
  function bookingMarkup(id, o) {
    o = o || {};
    var types = ['Festival', 'Sala ou clube', 'Casamento', 'Empresa', 'Festa popular', 'Outro'];
    var chips = types.map(function (t, i) { return '<label class="chip"><input type="radio" name="tipo" value="' + t + '"' + (i === 0 ? ' required' : '') + '><span>' + t + '</span></label>'; }).join('');
    return '' +
    '<ol class="bk-progress" data-progress aria-label="Passos do pedido"><li><span>Evento</span></li><li><span>Local</span></li><li><span>Contacto</span></li></ol>' +
    '<form class="bk-form" id="' + id + '" data-booking novalidate>' +
      '<fieldset data-step><legend class="bk-legend">Que festa é?</legend>' +
        '<div class="fld fld-chips" role="radiogroup" aria-label="Tipo de evento">' + chips + '</div>' +
        '<div class="bk-row">' +
          '<div class="fld"><label for="' + id + '-data">Data</label><input id="' + id + '-data" name="data" type="date" required data-msg="Escolha uma data."><p class="date-hint" data-date-hint aria-live="polite"></p></div>' +
          '<div class="fld"><label for="' + id + '-pub">Público previsto</label><select id="' + id + '-pub" name="publico" required data-msg="Escolha um intervalo."><option value="">Escolher…</option><option>Até 150 pessoas</option><option>150–500</option><option>500–2000</option><option>Mais de 2000</option></select></div>' +
        '</div>' +
        '<div class="bk-actions"><button type="button" class="bk-btn" data-next>Continuar</button></div>' +
      '</fieldset>' +
      '<fieldset data-step hidden><legend class="bk-legend">Onde vai ser?</legend>' +
        '<div class="bk-row">' +
          '<div class="fld"><label for="' + id + '-local">Espaço ou recinto</label><input id="' + id + '-local" name="local" autocomplete="off" required placeholder="ex.: Praça Central" data-msg="Diga-nos o nome do espaço."></div>' +
          '<div class="fld"><label for="' + id + '-cidade">Cidade</label><input id="' + id + '-cidade" name="cidade" autocomplete="address-level2" required data-msg="Indique a cidade."></div>' +
        '</div>' +
        '<div class="bk-row">' +
          '<div class="fld"><label for="' + id + '-hora">Hora prevista</label><input id="' + id + '-hora" name="hora" type="time" value="22:00"></div>' +
          '<div class="fld"><label for="' + id + '-esp">Espaço</label><select id="' + id + '-esp" name="espaco"><option>Exterior</option><option>Interior</option><option>Ainda não sei</option></select></div>' +
        '</div>' +
        '<div class="bk-actions"><button type="button" class="bk-btn bk-ghost" data-back>Voltar</button><button type="button" class="bk-btn" data-next>Continuar</button></div>' +
      '</fieldset>' +
      '<fieldset data-step hidden><legend class="bk-legend">Como falamos consigo?</legend>' +
        '<div class="bk-row">' +
          '<div class="fld"><label for="' + id + '-nome">Nome</label><input id="' + id + '-nome" name="nome" autocomplete="name" required data-msg="Escreva o seu nome."></div>' +
          '<div class="fld"><label for="' + id + '-email">Email</label><input id="' + id + '-email" name="email" type="email" autocomplete="email" required data-msg="Escreva o seu email."></div>' +
        '</div>' +
        '<div class="fld"><label for="' + id + '-msg">Mensagem <span class="opt">(opcional)</span></label><textarea id="' + id + '-msg" name="mensagem" rows="3" placeholder="Duração, horário de montagem, se há palco e som…"></textarea></div>' +
        '<div class="fld fld-check"><label><input type="checkbox" name="rgpd" required> Autorizo o contacto sobre este pedido.</label></div>' +
        '<div class="bk-actions"><button type="button" class="bk-btn bk-ghost" data-back>Voltar</button><button type="submit" class="bk-btn bk-send">Enviar pedido</button></div>' +
      '</fieldset>' +
      '<p class="bk-proto">Protótipo: nada sai do seu navegador.</p>' +
    '</form>' +
    '<div class="bk-success" data-success hidden role="status">' +
      '<p class="bk-eyebrow">Simulação</p><h3>Pedido enviado.</h3>' +
      '<p>No site final, a banda recebe este resumo por email e responde ao organizador. Aqui, nada foi enviado.</p>' +
      '<dl class="bk-summary" data-summary></dl>' +
      '<button type="button" class="bk-btn bk-ghost" data-book-again>Fazer outro pedido</button>' +
    '</div>';
  }

  /* ---------- Fachada de vídeo: nada carrega sem clique ---------- */
  function video(sel) {
    document.querySelectorAll(sel || '[data-video]').forEach(function (v) {
      v.addEventListener('click', function (e) {
        var b = e.target.closest('[data-video-play]');
        if (!b) return;
        v.classList.add('is-playing');
        var note = v.querySelector('[data-video-note]');
        if (note) { note.hidden = false; note.focus && note.focus(); }
        b.setAttribute('aria-expanded', 'true');
      });
    });
  }

  /* ---------- Separadores simples (aria) ---------- */
  function tabs(root) {
    var btns = root.querySelectorAll('[role="tab"]');
    function sel(b) {
      btns.forEach(function (x) { var on = x === b; x.setAttribute('aria-selected', String(on)); x.tabIndex = on ? 0 : -1; var p = document.getElementById(x.getAttribute('aria-controls')); if (p) p.hidden = !on; });
    }
    btns.forEach(function (b, i) {
      b.addEventListener('click', function () { sel(b); });
      b.addEventListener('keydown', function (e) {
        var k = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
        if (k) { var n = btns[(i + k + btns.length) % btns.length]; sel(n); n.focus(); e.preventDefault(); }
      });
    });
  }

  /* ---------- Faixas demo: botão play que só alterna o estado visual ---------- */
  function tracks(root) {
    root.addEventListener('click', function (e) {
      var b = e.target.closest('[data-track]');
      if (!b) return;
      var on = b.getAttribute('aria-pressed') !== 'true';
      root.querySelectorAll('[data-track]').forEach(function (x) { x.setAttribute('aria-pressed', 'false'); x.closest('li') && x.closest('li').classList.remove('is-playing'); });
      b.setAttribute('aria-pressed', String(on));
      if (on) { b.closest('li') && b.closest('li').classList.add('is-playing'); toast(root, 'Protótipo sem áudio: aqui entra o leitor do Spotify/Bandcamp.'); }
    });
  }


  /* ---------- Créditos (gerado a partir de photos/credits.json) ---------- */
  var CREDITS = {"stage-lights": {"a": "PinkBeachPlanet", "l": "CC BY-SA 4.0", "lu": "https://creativecommons.org/licenses/by-sa/4.0", "p": "https://commons.wikimedia.org/wiki/File:Beach-Please-2022-crowd-stage-lights-night-performance.jpg"}, "hands-backlit": {"a": "Grey World", "l": "CC BY 2.0", "lu": "https://creativecommons.org/licenses/by/2.0", "p": "https://commons.wikimedia.org/wiki/File:Hands_up_for_the_band.jpg"}, "hands-daylight": {"a": "EGilham", "l": "CC BY-SA 4.0", "lu": "https://creativecommons.org/licenses/by-sa/4.0", "p": "https://commons.wikimedia.org/wiki/File:Kirstenbosch_Concert_Fans.jpg"}, "samba-rua": {"a": "Chico Lisboa", "l": "CC BY-SA 4.0", "lu": "https://creativecommons.org/licenses/by-sa/4.0", "p": "https://commons.wikimedia.org/wiki/File:Samba_na_rua.jpg"}, "conga-hand": {"a": "Daniele Febei from Port Au Prince, Haiti", "l": "CC BY-SA 2.0", "lu": "https://creativecommons.org/licenses/by-sa/2.0", "p": "https://commons.wikimedia.org/wiki/File:Congas_(4594963734).jpg"}, "hand-drumming": {"a": "Hernán Piñera from Marbella", "l": "CC BY-SA 2.0", "lu": "https://creativecommons.org/licenses/by-sa/2.0", "p": "https://commons.wikimedia.org/wiki/File:Hand_drumming_10909978993_688c385232.jpg"}, "conga-sand": {"a": "EmmanuelOEmmanuel", "l": "CC BY-SA 4.0", "lu": "https://creativecommons.org/licenses/by-sa/4.0", "p": "https://commons.wikimedia.org/wiki/File:Playing_the_Conga_Drum.jpg"}, "stadium-sunset": {"a": "Núria", "l": "CC BY-SA 2.0", "lu": "https://creativecommons.org/licenses/by-sa/2.0", "p": "https://commons.wikimedia.org/wiki/File:Posta_de_sol_al_Concert_per_la_Llibertat.jpg"}, "dusk-leap": {"a": "MohammedSuman22", "l": "CC BY-SA 4.0", "lu": "https://creativecommons.org/licenses/by-sa/4.0", "p": "https://commons.wikimedia.org/wiki/File:Leaping_into_Dusk.jpg"}, "phone-lights": {"a": "PinkBeachPlanet", "l": "CC BY-SA 4.0", "lu": "https://creativecommons.org/licenses/by-sa/4.0", "p": "https://commons.wikimedia.org/wiki/File:Beach-Please-2023-artist-stage-crowd-phone-lights-night.jpg"}, "band-stage-violet": {"a": "Shixart1985", "l": "CC BY 2.0", "lu": "https://creativecommons.org/licenses/by/2.0", "p": "https://commons.wikimedia.org/wiki/File:Band_performs_on_stage_during_music_festival.jpg"}, "band-festival-evening": {"a": "Shixart1985", "l": "CC BY 2.0", "lu": "https://creativecommons.org/licenses/by/2.0", "p": "https://commons.wikimedia.org/wiki/File:Musicians_perform_live_on_stage_at_an_outdoor_festival_in_the_evening.jpg"}, "guitarist-blue": {"a": "Shixart1985", "l": "CC BY 2.0", "lu": "https://creativecommons.org/licenses/by/2.0", "p": "https://commons.wikimedia.org/wiki/File:Guitarist_performs_on_stage_during_a_nighttime_concert.jpg"}, "bongo-hands": {"a": "Julio César Velásquez Mejía", "l": "CC BY 4.0", "lu": "https://creativecommons.org/licenses/by/4.0", "p": "https://commons.wikimedia.org/wiki/File:M%C3%BAsico_en_Concierto_con_Percusi%C3%B3n_Bong%C3%B3.jpg"}};
  function credits(el, keys) {
    if (!el) return;
    el.innerHTML = keys.map(function (k) { var c = CREDITS[k]; return c ? '<li><a href="' + c.p + '" rel="noopener">' + k.replace(/-/g, ' ') + '</a> · ' + c.a + ' · <a href="' + c.lu + '" rel="noopener license">' + c.l + '</a></li>' : ''; }).join('');
  }

  window.OE2 = { credits: credits, CREDITS: CREDITS, bookingMarkup: bookingMarkup, gigs: gigs, holds: holds, TYPES: TYPES, STATUS: STATUS, fmt: fmt, photo: photo, reveal: reveal, calendar: calendar, booking: booking, video: video, tabs: tabs, tracks: tracks, toast: toast, ics: ics, reduce: reduce };
})();
