/* Óculos Escuros — estudo de design. Utilitários partilhados pelos 4 conceitos.
   Nada aqui envia dados: os formulários validam e explicam que é um protótipo. */
(function () {
  'use strict';

  const OE = (window.OE = window.OE || {});
  OE.reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- Formulário de contratação (sem envio falso) ---------- */
  OE.bookingForm = function (form) {
    if (!form) return;
    const status = form.querySelector('[data-status]');
    form.setAttribute('novalidate', '');

    function fieldError(field, msg) {
      const id = field.id + '-erro';
      let el = document.getElementById(id);
      if (!msg) { if (el) el.remove(); field.removeAttribute('aria-invalid'); return; }
      if (!el) {
        el = document.createElement('p');
        el.id = id; el.className = 'field-error';
        const host = field.type === 'radio' ? field.closest('fieldset') : field.closest('label, .field, fieldset');
        host ? host.appendChild(el) : field.after(el);
      }
      el.textContent = msg;
      field.setAttribute('aria-invalid', 'true');
      field.setAttribute('aria-describedby', id);
    }

    function check(field) {
      if (field.type === 'radio') {
        const group = form.querySelectorAll(`input[name="${field.name}"]`);
        const ok = ![...group].some((r) => r.required) || [...group].some((r) => r.checked);
        fieldError(group[0], ok ? '' : 'Escolhe uma opção.');
        return ok;
      }
      const v = field.value.trim();
      if (field.required && !v) return fieldError(field, 'Preenche este campo para continuarmos.'), false;
      if (field.type === 'email' && v && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v))
        return fieldError(field, 'O email parece incompleto — falta o domínio (ex.: nome@dominio.pt).'), false;
      if (field.type === 'date' && v && new Date(v) < new Date(new Date().toDateString()))
        return fieldError(field, 'Escolhe uma data a partir de hoje.'), false;
      fieldError(field, ''); return true;
    }

    form._check = check; // usado por formulários por passos

    form.querySelectorAll('input, select, textarea').forEach((f) => {
      f.addEventListener('blur', () => f.hasAttribute('aria-invalid') && check(f));
      if (f.type === 'radio') f.addEventListener('change', () => check(f));
    });

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const seen = new Set();
      const fields = [...form.querySelectorAll('input, select, textarea')].filter((f) => {
        if (f.type === 'hidden') return false;
        if (f.type === 'radio') { if (seen.has(f.name)) return false; seen.add(f.name); }
        return true;
      });
      const bad = fields.filter((f) => !check(f));
      if (bad.length) {
        status.dataset.state = 'error';
        status.textContent = `Faltam ${bad.length} ${bad.length === 1 ? 'campo' : 'campos'} por corrigir.`;
        bad[0].focus();
        return;
      }
      status.dataset.state = 'info';
      status.textContent =
        'Protótipo: o pedido está válido mas não foi enviado. No site final é guardado na coleção “Pedidos de contratação” do Payload e a banda recebe um email.';
    });
  };

  /* ---------- Adicionar ao calendário (.ics real, dados de demonstração) ---------- */
  OE.icsLink = function (btn) {
    btn.addEventListener('click', () => {
      const { date, title, place } = btn.dataset;
      const d = date.replace(/-/g, '');
      const ics = [
        'BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Oculos Escuros//Prototipo//PT',
        'BEGIN:VEVENT', `UID:${d}-${Math.random().toString(36).slice(2)}@oculosescuros.demo`,
        `DTSTART;VALUE=DATE:${d}`, `SUMMARY:[DEMO] Óculos Escuros — ${title}`, `LOCATION:${place}`,
        'DESCRIPTION:Data fictícia de um protótipo de design.', 'END:VEVENT', 'END:VCALENDAR',
      ].join('\r\n');
      const a = document.createElement('a');
      a.href = URL.createObjectURL(new Blob([ics], { type: 'text/calendar' }));
      a.download = `oculos-escuros-demo-${d}.ics`;
      a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 2000);
    });
  };

  /* ---------- Vídeo: fachada que nunca carrega nada sem clique ---------- */
  OE.videoFacade = function (btn) {
    btn.addEventListener('click', () => {
      const out = btn.parentElement.querySelector('[data-video-note]');
      if (out) out.textContent = 'Ainda não há vídeo ligado. No site final, este clique carrega o embed do YouTube (sem cookies) definido no Payload.';
      btn.setAttribute('aria-pressed', 'true');
    });
  };

  /* ---------- Pad de percussão sintetizado (só toca após gesto do utilizador) ---------- */
  let ctx;
  const voices = {
    grave: { f0: 140, f1: 90, decay: 0.45, noise: 0.05 },
    aguda: { f0: 300, f1: 210, decay: 0.28, noise: 0.06 },
    tapa: { f0: 420, f1: 300, decay: 0.09, noise: 0.5 },
    agogo: { f0: 900, f1: 900, decay: 0.35, noise: 0, bell: true },
    ganza: { noiseOnly: true, decay: 0.12 },
  };
  OE.hit = function (name) {
    ctx = ctx || new (window.AudioContext || window.webkitAudioContext)();
    if (ctx.state === 'suspended') ctx.resume();
    const v = voices[name]; const t = ctx.currentTime;
    const out = ctx.createGain(); out.connect(ctx.destination);
    out.gain.setValueAtTime(0.0001, t);
    out.gain.exponentialRampToValueAtTime(0.6, t + 0.004);
    out.gain.exponentialRampToValueAtTime(0.0001, t + v.decay);
    if (!v.noiseOnly) {
      const o = ctx.createOscillator();
      o.type = v.bell ? 'square' : 'sine';
      o.frequency.setValueAtTime(v.f0, t);
      o.frequency.exponentialRampToValueAtTime(v.f1, t + v.decay * 0.6);
      if (v.bell) { const bp = ctx.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = v.f0; bp.Q.value = 8; o.connect(bp).connect(out); }
      else o.connect(out);
      o.start(t); o.stop(t + v.decay + 0.05);
    }
    if (v.noise || v.noiseOnly) {
      const len = Math.floor(ctx.sampleRate * v.decay);
      const buf = ctx.createBuffer(1, len, ctx.sampleRate); const ch = buf.getChannelData(0);
      for (let i = 0; i < len; i++) ch[i] = (Math.random() * 2 - 1) * (1 - i / len);
      const n = ctx.createBufferSource(); n.buffer = buf;
      const hp = ctx.createBiquadFilter(); hp.type = 'highpass'; hp.frequency.value = v.noiseOnly ? 5000 : 1800;
      const g = ctx.createGain(); g.gain.value = v.noiseOnly ? 0.5 : v.noise;
      n.connect(hp).connect(g).connect(out); n.start(t);
    }
  };
  OE.pad = function (root) {
    if (!root) return;
    const keys = {};
    root.querySelectorAll('[data-hit]').forEach((b) => {
      keys[b.dataset.key] = b;
      b.addEventListener('pointerdown', (e) => { e.preventDefault(); strike(b); });
      b.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); strike(b); } });
    });
    function strike(b) {
      OE.hit(b.dataset.hit);
      b.classList.remove('is-hit'); void b.offsetWidth; b.classList.add('is-hit');
    }
    root.addEventListener('keydown', (e) => { const b = keys[e.key.toLowerCase()]; if (b && e.target === root) strike(b); });
  };

  /* ---------- Filtro simples de agenda ---------- */
  OE.filter = function (group, items) {
    group.querySelectorAll('button').forEach((btn) => btn.addEventListener('click', () => {
      group.querySelectorAll('button').forEach((b) => b.setAttribute('aria-pressed', String(b === btn)));
      const f = btn.dataset.filter; let shown = 0;
      items.forEach((it) => { const ok = f === 'todos' || it.dataset.tipo === f; it.hidden = !ok; shown += ok; });
      const live = group.parentElement.querySelector('[data-filter-count]');
      if (live) live.textContent = shown ? `${shown} ${shown === 1 ? 'data' : 'datas'} de demonstração` : 'Sem datas neste tipo — pede-nos uma.';
    }));
  };

  document.addEventListener('DOMContentLoaded', () => {
    document.querySelectorAll('form[data-booking]').forEach(OE.bookingForm);
    document.querySelectorAll('[data-ics]').forEach(OE.icsLink);
    document.querySelectorAll('[data-video]').forEach(OE.videoFacade);
    document.querySelectorAll('[data-pad]').forEach(OE.pad);
    const y = document.querySelectorAll('[data-year]'); y.forEach((n) => (n.textContent = new Date().getFullYear()));
  });
})();
