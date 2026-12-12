/* Cerverolandia · cita previa: antes y después
   Un solo archivo, sin dependencias. Cada demo vive en su función. */
(function () {
  'use strict';

  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var pad = function (n) { return (n < 10 ? '0' : '') + n; };

  /* ---------- Fechas en español (a mano, para no depender de la versión de Intl) ---------- */
  var DIAS = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'];
  var MESES_N = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
  function largo(f) { return DIAS[f.getDay()] + ' ' + f.getDate() + ' de ' + MESES_N[f.getMonth()]; }
  function completo(f) { return largo(f) + ' de ' + f.getFullYear(); }
  function corto(f) { return DIAS[f.getDay()].slice(0, 3) + ' ' + pad(f.getDate()) + '/' + pad(f.getMonth() + 1); }
  function cortoAnio(f) { return corto(f) + '/' + f.getFullYear(); }
  function mesAnio(f) { return MESES_N[f.getMonth()] + ' de ' + f.getFullYear(); }

  /* ---------- Tema claro, oscuro o automático ---------- */
  (function tema() {
    var actual = 'auto';
    try { actual = localStorage.getItem('cerverolandia-tema') || 'auto'; } catch (e) { /* sin almacenamiento */ }
    var radio = $('input[name="tema"][value="' + actual + '"]');
    if (radio) { radio.checked = true; }
    $$('input[name="tema"]').forEach(function (r) {
      r.addEventListener('change', function () {
        document.documentElement.setAttribute('data-theme', r.value);
        try { localStorage.setItem('cerverolandia-tema', r.value); } catch (e) { /* sin almacenamiento */ }
      });
    });
  })();

  /* ---------- Menú del móvil ---------- */
  (function menu() {
    var btn = $('#menuBtn');
    var nav = $('#nav');
    function cerrar(devolverFoco) {
      nav.classList.remove('abierto');
      btn.setAttribute('aria-expanded', 'false');
      if (devolverFoco) { btn.focus(); }
    }
    btn.addEventListener('click', function () {
      var abierto = nav.classList.toggle('abierto');
      btn.setAttribute('aria-expanded', String(abierto));
    });
    nav.addEventListener('click', function (e) { if (e.target.closest('a')) { cerrar(false); } });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && nav.classList.contains('abierto')) { cerrar(true); }
    });
  })();

  /* ---------- Enlace activo según la sección visible ---------- */
  (function espia() {
    if (!('IntersectionObserver' in window)) { return; }
    var enlaces = $$('.nav ul a');
    var obs = new IntersectionObserver(function (entradas) {
      entradas.forEach(function (en) {
        if (!en.isIntersecting) { return; }
        enlaces.forEach(function (a) {
          if (a.getAttribute('href') === '#' + en.target.id) { a.setAttribute('aria-current', 'true'); }
          else { a.removeAttribute('aria-current'); }
        });
      });
    }, { rootMargin: '-35% 0px -60% 0px' });
    ['resumen', 'casos', 'metodo', 'test', 'wireframes'].forEach(function (id) {
      var s = document.getElementById(id);
      if (s) { obs.observe(s); }
    });
  })();

  /* ---------- Botones Antes / Después (solo se ven en móvil) ---------- */
  $$('.compare').forEach(function (c) {
    var botones = $$('.ver-sel button', c);
    botones.forEach(function (b) {
      b.addEventListener('click', function () {
        c.setAttribute('data-ver', b.getAttribute('data-v'));
        botones.forEach(function (x) { x.setAttribute('aria-pressed', String(x === b)); });
        medirTodo();
      });
    });
  });

  /* ---------- Datos de huecos: función pura de la fecha, sin azar ---------- */
  var MIN = new Date(2026, 11, 14);
  var MESES = [new Date(2026, 11, 1), new Date(2027, 0, 1), new Date(2027, 1, 1)];
  var FESTIVOS = ['12-08', '12-24', '12-25', '12-31', '01-01', '01-06'];
  var POOL = ['09:00', '09:30', '10:00', '10:30', '11:00', '11:30', '12:00', '12:30', '13:00', '13:30', '16:00', '16:30', '17:00', '17:30'];

  function huecos(f) {
    if (f < MIN) { return []; }
    var dow = f.getDay();
    if (dow === 0 || dow === 6) { return []; }
    if (FESTIVOS.indexOf(pad(f.getMonth() + 1) + '-' + pad(f.getDate())) !== -1) { return []; }
    var d = f.getDate();
    var m = f.getMonth() + 1;
    var p = (d * 37 + m * 11) % 10;
    if (p === 3) { return []; }
    var cuantos = 2 + ((p * 3 + d) % 13);
    var r = POOL.filter(function (_, i) { return ((i * 5 + d * 3 + m) % 14) < cuantos; });
    return r.length ? r : [POOL[0]];
  }

  /* ---------- Cita elegida: la comparten los casos 3, 4 y 6 ---------- */
  var estado = { cita: null };
  (function primeraCita() {
    for (var i = 0; i < 120; i++) {
      var f = new Date(MIN.getFullYear(), MIN.getMonth(), MIN.getDate() + i);
      var hs = huecos(f);
      if (hs.length) { estado.cita = { t: f.getTime(), h: hs[Math.min(2, hs.length - 1)] }; return; }
    }
  })();

  function codigoCita(c) {
    var f = new Date(c.t);
    return 'CER-' + f.getFullYear() + pad(f.getMonth() + 1) + pad(f.getDate()) + '-' + c.h.replace(':', '');
  }

  function refrescarCita() {
    var c = estado.cita;
    var f = new Date(c.t);
    $$('[data-cita]').forEach(function (el) {
      var k = el.getAttribute('data-cita');
      if (k === 'fecha') { el.textContent = el.closest('#rc-despues') ? completo(f) : largo(f); }
      else if (k === 'hora') { el.textContent = c.h; }
      else if (k === 'corta') { el.textContent = corto(f); }
      else if (k === 'codigo') { el.textContent = codigoCita(c); }
    });
    var mail = $('#rc-mail');
    if (mail) {
      mail.href = 'mailto:?subject=' + encodeURIComponent('Cita previa en Cerverolandia ' + codigoCita(c)) +
        '&body=' + encodeURIComponent(textoJustificante(c));
    }
  }

  function textoJustificante(c) {
    var f = new Date(c.t);
    return [
      'JUSTIFICANTE DE CITA PREVIA',
      'Ayuntamiento de Cerverolandia (ficticio)',
      '',
      'Código: ' + codigoCita(c),
      'Trámite: Empadronamiento',
      'Día: ' + completo(f),
      'Hora: ' + c.h,
      'Lugar: Oficina de Atención Ciudadana, Plaza Mayor 1',
      '',
      'Para cambiar o cancelar la cita tendrás que indicar el código.'
    ].join('\n');
  }

  /* ---------- Caso 1: identificación ---------- */
  (function caso1() {
    var nombres = { cert: 'certificado digital', clave: 'Cl@ve', user: 'usuario y contraseña' };
    var antes = $('#id-antes');
    var despues = $('#id-despues');
    $$('button[data-id]', antes).forEach(function (b) {
      b.addEventListener('click', function () {
        $('.old-out', antes).textContent = 'Seleccionado: ' + nombres[b.getAttribute('data-id')];
      });
    });
    $$('button[data-id]', despues).forEach(function (b) {
      b.addEventListener('click', function () {
        $('.status', despues).textContent = 'Has elegido entrar con ' + nombres[b.getAttribute('data-id')] +
          '. En la sede real pasarías a ese método.';
      });
    });
  })();

  /* ---------- Caso 2: error del certificado ---------- */
  (function caso2() {
    var st = $('#err-status');
    var temporizador = null;
    $('#err-retry').addEventListener('click', function () {
      st.textContent = 'Nuevo intento en curso.';
      clearTimeout(temporizador);
      temporizador = setTimeout(function () {
        st.textContent = 'Sigue sin responder. Prueba con otra de las opciones o llama por teléfono.';
      }, 900);
    });
    $$('.acciones .btn-sec', $('#err-despues')).forEach(function (b) {
      b.addEventListener('click', function () {
        st.textContent = 'Has elegido: ' + b.textContent.trim() + '. En la sede real pasarías a ese método.';
      });
    });
  })();

  /* ---------- Caso 3: calendario ---------- */
  (function caso3() {
    // Antes: los primeros 60 huecos en una sola lista
    var lista = $('#cal-lista');
    var filas = [];
    for (var i = 0; i < 200 && filas.length < 60; i++) {
      var f = new Date(MIN.getFullYear(), MIN.getMonth(), MIN.getDate() + i);
      huecos(f).forEach(function (h) { if (filas.length < 60) { filas.push(cortoAnio(f) + ' ' + h); } });
    }
    $('#cal-count').textContent = String(filas.length);
    filas.forEach(function (txt) {
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'old-row';
      b.tabIndex = -1;
      b.textContent = txt;
      lista.appendChild(b);
    });
    lista.addEventListener('click', function (e) {
      var b = e.target.closest('.old-row');
      if (!b) { return; }
      $$('.old-row.sel', lista).forEach(function (x) { x.classList.remove('sel'); });
      b.classList.add('sel');
      $('#cal-old-out').textContent = 'Seleccionado: ' + b.textContent;
    });

    // Después: calendario mensual
    var idx = 0;
    var sel = { t: null };
    var grid = $('#cal-grid');
    var status = $('#cal-status');

    function pintarSlots() {
      var c = $('#slots');
      c.textContent = '';
      if (!sel.t) { return; }
      var f = new Date(sel.t);
      var hs = huecos(f);
      var fs = document.createElement('fieldset');
      fs.className = 'slots';
      var lg = document.createElement('legend');
      lg.textContent = 'Elige la hora del ' + largo(f);
      fs.appendChild(lg);
      [['Mañana', hs.filter(function (h) { return h < '14:00'; })], ['Tarde', hs.filter(function (h) { return h >= '14:00'; })]].forEach(function (par) {
        if (!par[1].length) { return; }
        var g = document.createElement('div');
        g.className = 'slot-grp';
        var t = document.createElement('p');
        t.textContent = par[0];
        g.appendChild(t);
        var l = document.createElement('div');
        l.className = 'slot-list';
        par[1].forEach(function (h) {
          var lab = document.createElement('label');
          lab.className = 'chip';
          var inp = document.createElement('input');
          inp.type = 'radio';
          inp.name = 'hora';
          inp.value = h;
          if (estado.cita && estado.cita.t === sel.t && estado.cita.h === h && sel.elegida) { inp.checked = true; }
          var sp = document.createElement('span');
          sp.textContent = h;
          lab.appendChild(inp);
          lab.appendChild(sp);
          l.appendChild(lab);
        });
        g.appendChild(l);
        fs.appendChild(g);
      });
      c.appendChild(fs);
    }

    function pintar() {
      var base = MESES[idx];
      $('#cal-mes').textContent = mesAnio(base);
      $('#cal-prev').disabled = idx === 0;
      $('#cal-next').disabled = idx === MESES.length - 1;
      grid.textContent = '';
      var y = base.getFullYear();
      var m = base.getMonth();
      var offset = (new Date(y, m, 1).getDay() + 6) % 7;
      for (var i = 0; i < offset; i++) {
        var v = document.createElement('span');
        v.className = 'vacio-dia';
        v.setAttribute('aria-hidden', 'true');
        grid.appendChild(v);
      }
      var total = new Date(y, m + 1, 0).getDate();
      var primero = null;
      for (var d = 1; d <= total; d++) {
        var fecha = new Date(y, m, d);
        var hs = huecos(fecha);
        var b = document.createElement('button');
        b.type = 'button';
        b.className = 'day';
        b.setAttribute('data-t', String(fecha.getTime()));
        b.tabIndex = -1;
        var num = document.createElement('span');
        num.textContent = String(d);
        var n = document.createElement('span');
        n.className = 'n';
        n.setAttribute('aria-hidden', 'true');
        if (!hs.length) {
          b.setAttribute('aria-disabled', 'true');
          b.setAttribute('aria-label', largo(fecha) + ', sin citas');
          n.textContent = '—';
        } else {
          var pocos = hs.length <= 4;
          if (pocos) { b.classList.add('pocos'); }
          b.setAttribute('aria-label', largo(fecha) + ', ' + hs.length + (hs.length === 1 ? ' hueco libre' : ' huecos libres') + (pocos ? ', quedan pocos' : ''));
          b.setAttribute('aria-pressed', String(sel.t === fecha.getTime()));
          n.textContent = String(hs.length);
          if (primero === null) { primero = b; }
        }
        b.appendChild(num);
        b.appendChild(n);
        grid.appendChild(b);
      }
      var activo = $('.day[aria-pressed="true"]', grid) || primero || $('.day', grid);
      if (activo) { activo.tabIndex = 0; }
    }

    $('#cal-prev').addEventListener('click', function () { if (idx > 0) { idx--; pintar(); } });
    $('#cal-next').addEventListener('click', function () { if (idx < MESES.length - 1) { idx++; pintar(); } });

    grid.addEventListener('click', function (e) {
      var b = e.target.closest('.day');
      if (!b) { return; }
      if (b.getAttribute('aria-disabled') === 'true') {
        status.textContent = 'Ese día no tiene citas. Elige otro día.';
        return;
      }
      sel.t = Number(b.getAttribute('data-t'));
      sel.elegida = false;
      $$('.day', grid).forEach(function (x) {
        if (x.getAttribute('aria-disabled') !== 'true') { x.setAttribute('aria-pressed', String(x === b)); }
        x.tabIndex = x === b ? 0 : -1;
      });
      pintarSlots();
      var hs = huecos(new Date(sel.t));
      status.textContent = largo(new Date(sel.t)) + ': ' + hs.length + (hs.length === 1 ? ' hueco libre' : ' huecos libres') + '. Elige una hora.';
    });

    grid.addEventListener('keydown', function (e) {
      var dias = $$('.day', grid);
      var i = dias.indexOf(document.activeElement);
      if (i === -1) { return; }
      var salto = { ArrowRight: 1, ArrowLeft: -1, ArrowDown: 7, ArrowUp: -7 }[e.key];
      var destino = null;
      if (salto !== undefined) { destino = Math.max(0, Math.min(dias.length - 1, i + salto)); }
      else if (e.key === 'Home') { destino = 0; }
      else if (e.key === 'End') { destino = dias.length - 1; }
      if (destino === null) { return; }
      e.preventDefault();
      dias.forEach(function (x) { x.tabIndex = -1; });
      dias[destino].tabIndex = 0;
      dias[destino].focus();
    });

    $('#slots').addEventListener('change', function (e) {
      if (e.target.name !== 'hora') { return; }
      sel.elegida = true;
      estado.cita = { t: sel.t, h: e.target.value };
      refrescarCita();
      status.textContent = 'Has elegido el ' + largo(new Date(sel.t)) + ' a las ' + e.target.value + '. Tu cita aparece en los casos 4 y 6.';
    });

    pintar();
  })();

  /* ---------- Caso 4: botones y diálogo de confirmación ---------- */
  (function caso4() {
    var ba = $('#bt-antes');
    ba.addEventListener('click', function (e) {
      var out = $('.old-out', ba);
      var b = e.target.closest('button[data-a]');
      if (b) {
        if (b.getAttribute('data-a') === 'ok') { out.textContent = 'Operación realizada'; }
        else { out.textContent = 'Trámite cerrado.'; }
        $('.old-btns', ba).hidden = true;
        $('.old-link', ba).hidden = false;
      }
      if (e.target.closest('.old-link')) {
        out.textContent = '';
        $('.old-btns', ba).hidden = false;
        $('.old-link', ba).hidden = true;
      }
    });

    var dlg = $('#dlg-cancel');
    var st = $('#bt-status');
    var btns = $('#bt-btns');
    var reset = $('#bt-reset');
    var bd = $('#bt-despues');
    function fin(texto) {
      btns.hidden = true;
      reset.hidden = false;
      st.textContent = texto;
    }
    $$('button[data-a]', bd).forEach(function (b) {
      b.addEventListener('click', function () {
        if (b.getAttribute('data-a') === 'ok') {
          fin('Cita confirmada. Mira su justificante en el caso 6.');
        } else if (typeof dlg.showModal === 'function') {
          dlg.returnValue = '';
          dlg.showModal();
        } else {
          fin('Cita cancelada.');
        }
      });
    });
    dlg.addEventListener('close', function () {
      if (dlg.returnValue === 'cancelar') {
        fin('Cita cancelada. Puedes pedir otra cuando quieras.');
        reset.focus();
      }
    });
    reset.addEventListener('click', function () {
      btns.hidden = false;
      reset.hidden = true;
      st.textContent = '';
      $('[data-a="ok"]', bd).focus();
    });
  })();

  /* ---------- Caso 5: pie de página y medidor ---------- */
  function medir(selector, salida) {
    var els = $$(selector);
    var rs = els.map(function (e) { return e.getBoundingClientRect(); });
    if (!rs.length || rs[0].height === 0) { return; }
    var alto = Math.round(Math.min.apply(null, rs.map(function (r) { return r.height; })));
    var seps = rs.slice(1).map(function (r, i) { return r.top - rs[i].bottom; });
    var sep = Math.round(Math.min.apply(null, seps));
    var fs = Math.round(parseFloat(getComputedStyle(els[0]).fontSize));
    salida.textContent = 'Medida en tu pantalla: alto ' + alto + ' px, separación vertical ' + sep + ' px, letra de ' + fs + ' px.';
  }
  function medirTodo() {
    medir('#pie-antes a', $('#medida-antes'));
    medir('#pie-despues a', $('#medida-despues'));
  }
  (function caso5() {
    $$('a[data-demo]').forEach(function (a) {
      a.addEventListener('click', function (e) {
        e.preventDefault();
        var texto = 'Has tocado «' + a.getAttribute('data-demo') + '». En la sede real se abriría esa página.';
        if (a.closest('#pie-antes')) { $('#pie-old-out').textContent = texto; }
        else { $('#pie-status').textContent = texto; }
      });
    });
    window.addEventListener('resize', medirTodo);
    window.addEventListener('load', medirTodo);
    medirTodo();
  })();

  /* ---------- Caso 6: justificante ---------- */
  (function caso6() {
    var st = $('#rc-status');
    function descargar(nombre, texto, tipo) {
      var blob = new Blob([texto], { type: tipo });
      var url = URL.createObjectURL(blob);
      var a = document.createElement('a');
      a.href = url;
      a.download = nombre;
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(function () { URL.revokeObjectURL(url); }, 1000);
    }
    function ics(c) {
      var f = new Date(c.t);
      var hh = Number(c.h.slice(0, 2));
      var mm = Number(c.h.slice(3));
      var ini = new Date(f.getFullYear(), f.getMonth(), f.getDate(), hh, mm);
      var fin = new Date(ini.getTime() + 30 * 60000);
      var fmt = function (d) { return d.getFullYear() + pad(d.getMonth() + 1) + pad(d.getDate()) + 'T' + pad(d.getHours()) + pad(d.getMinutes()) + '00'; };
      var sello = new Date().toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '');
      return [
        'BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Cerverolandia//Cita previa//ES', 'BEGIN:VEVENT',
        'UID:' + codigoCita(c) + '@cerverolandia.example', 'DTSTAMP:' + sello,
        'DTSTART:' + fmt(ini), 'DTEND:' + fmt(fin),
        'SUMMARY:Cita previa Cerverolandia: Empadronamiento',
        'LOCATION:Oficina de Atención Ciudadana\\, Plaza Mayor 1',
        'DESCRIPTION:Código de la cita: ' + codigoCita(c),
        'END:VEVENT', 'END:VCALENDAR'
      ].join('\r\n');
    }
    $('#rc-txt').addEventListener('click', function () {
      descargar('justificante-' + codigoCita(estado.cita) + '.txt', textoJustificante(estado.cita), 'text/plain;charset=utf-8');
      st.textContent = 'Justificante descargado.';
    });
    $('#rc-ics').addEventListener('click', function () {
      descargar('cita-' + codigoCita(estado.cita) + '.ics', ics(estado.cita), 'text/calendar;charset=utf-8');
      st.textContent = 'Archivo de calendario descargado. Ábrelo para añadir la cita.';
    });
    $('#rc-mail').addEventListener('click', function () {
      st.textContent = 'Se abre tu programa de correo con el justificante ya escrito.';
    });
    $('#rc-copy').addEventListener('click', function () {
      var cod = codigoCita(estado.cita);
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(cod).then(
          function () { st.textContent = 'Código copiado: ' + cod; },
          function () { st.textContent = 'No se ha podido copiar. Selecciona el código y copia con Ctrl+C.'; }
        );
      } else {
        st.textContent = 'No se ha podido copiar. Selecciona el código y copia con Ctrl+C.';
      }
    });
    refrescarCita();
  })();

  /* ---------- Caso 7: formulario y lector de pantalla simulado ---------- */
  (function caso7() {
    var LETRAS = 'TRWAGMYFPDXBNJZSQVHLCKE';
    function dniError(v) {
      v = v.toUpperCase().replace(/[\s-]/g, '');
      var m = /^([XYZ]|\d)(\d{7})([A-Z])$/.exec(v);
      if (!m) { return 'formato'; }
      var num = (m[1] + m[2]).replace('X', '0').replace('Y', '1').replace('Z', '2');
      return LETRAS.charAt(parseInt(num, 10) % 23) === m[3] ? '' : 'letra';
    }
    var V = {
      n: function (v) {
        v = v.trim();
        if (!v) { return 'Escribe tu nombre y apellidos.'; }
        if (v.length < 5 || !/\s/.test(v)) { return 'Escribe nombre y apellidos, por ejemplo: Ana Pérez López.'; }
        return '';
      },
      d: function (v) {
        if (!v.trim()) { return 'Escribe tu DNI o NIE.'; }
        var e = dniError(v);
        if (e === 'formato') { return 'El DNI o NIE no tiene el formato correcto. Escribe 8 números y una letra, por ejemplo 12345678Z.'; }
        if (e === 'letra') { return 'La letra no coincide con los números. Revisa que no falte ningún dígito.'; }
        return '';
      },
      c: function (v) {
        if (!v.trim()) { return 'Escribe tu correo electrónico para recibir el justificante.'; }
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim())) { return 'El correo no parece correcto. Falta la @ o el dominio, por ejemplo: nombre@correo.es'; }
        return '';
      }
    };

    function anunciar(log, texto, clase) {
      var vacio = $('.vacio', log);
      if (vacio) { vacio.remove(); }
      var li = document.createElement('li');
      li.textContent = texto;
      if (clase) { li.className = clase; }
      log.insertBefore(li, log.firstChild);
      while (log.children.length > 5) { log.removeChild(log.lastChild); }
    }
    function etiqueta(input) {
      var l = document.querySelector('label[for="' + input.id + '"]');
      return l ? l.textContent.replace(/\s+/g, ' ').trim() : input.id;
    }

    /* Antes: errores solo visuales, sin asociación ni anuncio */
    var fa = $('#f-antes');
    var la = $('#log-antes');
    fa.addEventListener('submit', function (e) {
      e.preventDefault();
      ['n', 'd', 'c'].forEach(function (k) {
        var inp = fa.elements[k];
        $('[data-e="' + k + '"]', fa).textContent = V[k](inp.value) ? 'Campo no válido' : '';
      });
      anunciar(la, 'Silencio. No se anuncia ningún error y el foco no se mueve.', 'silencio');
    });
    fa.addEventListener('focusin', function (e) {
      if (e.target.tagName === 'INPUT') { anunciar(la, etiqueta(e.target) + ', campo de edición.'); }
    });

    /* Después: resumen con foco, aria-invalid y aria-describedby */
    var fd = $('#f-despues');
    var ld = $('#log-despues');
    var resumen = $('#d-resumen');
    var ok = $('#d-ok');
    var campos = { n: $('#d-n'), d: $('#d-d'), c: $('#d-c') };
    var intentado = false;

    function validar(k) {
      var inp = campos[k];
      var msg = V[k](inp.value);
      $('#d-' + k + '-msg').textContent = msg;
      if (msg) { inp.setAttribute('aria-invalid', 'true'); } else { inp.removeAttribute('aria-invalid'); }
      return msg;
    }
    function descripcion(inp) {
      return (inp.getAttribute('aria-describedby') || '').split(/\s+/).map(function (id) {
        var el = document.getElementById(id);
        return el ? el.textContent.trim() : '';
      }).filter(Boolean).join(' ');
    }

    fd.addEventListener('submit', function (e) {
      e.preventDefault();
      intentado = true;
      ok.textContent = '';
      var errores = [];
      Object.keys(campos).forEach(function (k) {
        var m = validar(k);
        if (m) { errores.push({ k: k, m: m }); }
      });
      if (errores.length) {
        resumen.textContent = '';
        var h = document.createElement('h5');
        h.textContent = errores.length === 1 ? 'Hay 1 error en el formulario' : 'Hay ' + errores.length + ' errores en el formulario';
        var ul = document.createElement('ul');
        errores.forEach(function (er) {
          var li = document.createElement('li');
          var a = document.createElement('a');
          a.href = '#d-' + er.k;
          a.textContent = etiqueta(campos[er.k]).replace(' (obligatorio)', '') + ': ' + er.m;
          li.appendChild(a);
          ul.appendChild(li);
        });
        resumen.appendChild(h);
        resumen.appendChild(ul);
        resumen.hidden = false;
        resumen.focus();
        anunciar(ld, 'Alerta. ' + h.textContent + '. ' + errores.map(function (er) { return er.m; }).join(' '));
      } else {
        resumen.hidden = true;
        ok.textContent = 'Datos correctos. En la sede real pasarías al siguiente paso.';
        anunciar(ld, 'Estado. ' + ok.textContent);
      }
    });
    resumen.addEventListener('click', function (e) {
      var a = e.target.closest('a');
      if (!a) { return; }
      e.preventDefault();
      var inp = document.getElementById(a.getAttribute('href').slice(1));
      if (inp) { inp.focus(); }
    });
    fd.addEventListener('focusin', function (e) {
      var inp = e.target;
      if (inp.tagName !== 'INPUT') { return; }
      var inval = inp.getAttribute('aria-invalid') === 'true';
      anunciar(ld, etiqueta(inp) + ', campo de edición' + (inval ? ', entrada no válida' : '') + '. ' + descripcion(inp));
    });
    fd.addEventListener('focusout', function (e) {
      var k = e.target.name;
      if (intentado && campos[k]) { validar(k); }
    });
    fd.addEventListener('input', function (e) {
      var k = e.target.name;
      if (campos[k] && e.target.getAttribute('aria-invalid') === 'true') { validar(k); }
      if (!resumen.hidden && Object.keys(campos).every(function (c) { return campos[c].getAttribute('aria-invalid') !== 'true'; })) {
        resumen.hidden = true;
      }
    });
  })();

  refrescarCita();
})();
