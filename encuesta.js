/* =========================================================
   StudentMind Connect - Motor del Test Diagnóstico (versión web)
   Cada página define window.ENCUESTA antes de cargar este archivo:
   {
     etapa: 1..5 | 'resultados',
     botonInicio, botonFinal,
     requiere: function (a) → mensaje si falta una etapa previa (opcional),
     vistas: function (a, T) → [vista, ...]
   }
   Una vista es un texto HTML (pantalla informativa) o una pregunta:
   { id, tipo: 'select'|'radio'|'check'|'escala'|'quiz', titulo, ayuda, opciones,
     max, exclusiva, otro, regla, grid, leyenda, alCambiar }
   alFinalizar(a, continuar, { boton, error }) (opcional): se llama al pulsar el botón
   del último paso en lugar de ir directo a la página siguiente.
   Las respuestas se guardan en localStorage y se recalculan las vistas en cada paso,
   así las preguntas siguientes dependen de lo que se respondió antes.
   Requiere encuesta-catalogo.js (window.SMC_TEST) cargado antes.

   Flujo: encuesta.html (1) → encuesta2 (2) → encuesta3 (3) → encuesta4 (4)
          → encuesta5 (5) → encuesta6 (resultados) → planes.html
   ========================================================= */
(function () {
    'use strict';

    var ETAPAS = [
        { num: 1, nombre: 'Perfil',       archivo: 'encuesta.html'  },
        { num: 2, nombre: 'Hábitos',      archivo: 'encuesta2.html' },
        { num: 3, nombre: 'Conocimiento', archivo: 'encuesta3.html' },
        { num: 4, nombre: 'Bienestar',    archivo: 'encuesta4.html' },
        { num: 5, nombre: 'Comunidad',    archivo: 'encuesta5.html' }
    ];
    var RESULTADOS = 'encuesta6.html';
    var DESTINO_FINAL = 'planes.html';
    var CLAVE = 'smc_test_web';
    var T = window.SMC_TEST;

    /* ---------- Respuestas guardadas ---------- */
    var a;
    try { a = JSON.parse(localStorage.getItem(CLAVE) || '{}') || {}; } catch (e) { a = {}; }
    a.etapas = a.etapas || {};
    a.quiz = a.quiz || [];
    function guardar() { try { localStorage.setItem(CLAVE, JSON.stringify(a)); } catch (e) {} }

    function esc(t) {
        return String(t == null ? '' : t).replace(/[&<>"]/g, function (c) {
            return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c];
        });
    }

    var cfg = window.ENCUESTA;
    var esResultados = cfg.etapa === 'resultados';
    var idx = esResultados ? ETAPAS.length : cfg.etapa - 1;
    var anterior = idx === 0 ? 'presentacion.html' : (esResultados ? ETAPAS[4].archivo : ETAPAS[idx - 1].archivo);
    var siguiente = esResultados ? DESTINO_FINAL : (idx === ETAPAS.length - 1 ? RESULTADOS : ETAPAS[idx + 1].archivo);
    var paso = 0;
    var bloqueo = cfg.requiere ? cfg.requiere(a) : '';

    function vistas() {
        if (bloqueo) {
            return ['<h1>Antes de continuar…</h1><p>' + bloqueo + '</p>' +
                    '<div class="sv-note warn">⚠️ Esta etapa usa tus respuestas anteriores para personalizar las preguntas.</div>'];
        }
        return cfg.vistas(a, T);
    }

    /* ---------- Stepper de etapas ---------- */
    function stepper() {
        var html = '';
        ETAPAS.forEach(function (e, i) {
            var hecho = i < idx;
            var estado = hecho ? 'done' : (i === idx ? 'current' : '');
            var tag = hecho ? 'a href="' + e.archivo + '"' : 'div';
            var cierre = hecho ? 'a' : 'div';
            html += '<' + tag + ' class="sv-step ' + estado + '" title="Etapa ' + e.num + ': ' + e.nombre + '">' +
                    '<span class="sv-step-dot">' + (hecho ? '✓' : e.num) + '</span>' +
                    '<span class="sv-step-label">' + e.nombre + '</span></' + cierre + '>';
            html += '<span class="sv-step-line ' + (hecho ? 'done' : '') + '"></span>';
        });
        html += '<div class="sv-step ' + (esResultados ? 'current' : '') + '" title="Resultados"><span class="sv-step-dot">★</span><span class="sv-step-label">Resultados</span></div>';
        return html;
    }

    /* ---------- Estructura de la página ---------- */
    var titulo = esResultados ? 'Tus resultados' : 'Etapa ' + cfg.etapa + ': ' + ETAPAS[idx].nombre;
    var app = document.getElementById('sv-app');
    app.innerHTML =
        '<div class="sv-head">' +
            '<span class="smc-chip">Test de Diagnóstico Académico</span>' +
            '<h1>' + (esResultados ? '¡Tu diagnóstico <span class="smc-grad-text">está listo</span>!' : 'Etapa ' + cfg.etapa + ' de 5 · <span class="smc-grad-text">' + ETAPAS[idx].nombre + '</span>') + '</h1>' +
            '<p>' + (esResultados ? 'Este resumen se calcula con las respuestas de las 5 etapas.' : 'Responde con sinceridad, no hay respuestas correctas ni incorrectas.') + '</p>' +
            '<div class="sv-stepper">' + stepper() + '</div>' +
        '</div>' +
        '<div class="sv-card">' +
            '<div class="sv-logo"><div class="sv-logo-ring"></div><img src="LOGO%20TECHNICAL.jpg" alt="Logo StudentMind Connect"></div>' +
            '<div class="sv-meta"><span class="sv-meta-stage">' + titulo + '</span><span class="sv-meta-count" id="sv-count"></span></div>' +
            '<div class="sv-progress"><div class="sv-progress-bar" id="sv-bar"></div></div>' +
            '<div class="sv-content" id="sv-content"></div>' +
            '<div class="sv-nav">' +
                '<button class="sv-btn-prev" id="sv-prev">← Anterior</button>' +
                '<button class="sv-btn-next" id="sv-next"></button>' +
            '</div>' +
        '</div>';

    var content = document.getElementById('sv-content');
    var prev = document.getElementById('sv-prev');
    var next = document.getElementById('sv-next');
    var lista = vistas();

    function actual() { return lista[paso]; }
    function esPregunta(v) { return v && typeof v === 'object'; }
    function opcionesDe(q) { return typeof q.opciones === 'function' ? q.opciones(a) : (q.opciones || []); }

    /* ---------- Dibujo de una pregunta ---------- */
    function htmlPregunta(q) {
        var h = '';
        if (q.tipo === 'quiz') {
            var d = T.datosCurso(q.curso), p = d.preguntas[q.indice];
            h += '<div class="sv-quiz-meta"><span>Mini evaluación: ' + esc(q.curso) + '</span><span>Pregunta ' + (q.indice + 1) + ' de ' + d.preguntas.length + '</span></div>' +
                 '<h2>' + esc(p.p) + '</h2><div class="sv-formula">' + esc(p.f) + '</div><div class="sv-options">';
            p.o.forEach(function (o, i) {
                h += '<label class="opt"><input type="radio" name="q" value="' + i + '"' + (a.quiz[q.indice] === i ? ' checked' : '') + '> ' + esc(o) + '</label>';
            });
            return h + '</div><div class="sv-error" id="sv-error" role="alert"></div>';
        }

        h += '<h2>' + q.titulo + '</h2>';
        var ayuda = q.ayuda || '';
        if (q.tipo === 'check' && q.max) ayuda += (ayuda ? ' ' : '') + '<span class="sv-counter">' + (a[q.id] || []).length + '/' + q.max + '</span>';
        if (ayuda) h += '<p class="sv-hint">' + ayuda + '</p>';
        var ops = opcionesDe(q);

        if (q.tipo === 'select') {
            h += '<select class="sv-select" name="q"><option value="">' + esc(q.vacio || 'Selecciona una opción') + '</option>';
            ops.forEach(function (o) { h += '<option' + (a[q.id] === o ? ' selected' : '') + '>' + esc(o) + '</option>'; });
            h += '</select>';
        } else if (q.tipo === 'escala') {
            h += '<div class="sv-scale">';
            [1, 2, 3, 4, 5].forEach(function (n) {
                h += '<label><input type="radio" name="q" value="' + n + '"' + (a[q.id] === n ? ' checked' : '') + '><span>' + n + '</span></label>';
            });
            h += '</div><div class="sv-scale-legend"><span>' + q.leyenda[0] + '</span><span>' + q.leyenda[1] + '</span></div>';
        } else {
            var tipoInput = q.tipo === 'check' ? 'checkbox' : 'radio';
            var sel = a[q.id];
            h += '<div class="sv-options' + (q.grid ? ' grid' : '') + '">';
            ops.forEach(function (o) {
                var marcado = q.tipo === 'check' ? (sel || []).indexOf(o) >= 0 : sel === o;
                var bloqueada = q.regla && T.conflicto(q.regla, a, o);
                h += '<label class="opt' + (bloqueada ? ' blocked' : '') + '"' + (bloqueada ? ' title="' + esc(bloqueada) + '"' : '') + '>' +
                     '<input type="' + tipoInput + '" name="q" value="' + esc(o) + '"' + (marcado ? ' checked' : '') + '> ' + esc(o) + '</label>';
            });
            h += '</div>';
            if (q.otro) {
                var conOtro = q.tipo === 'check' ? (sel || []).indexOf(q.otro) >= 0 : sel === q.otro;
                h += '<input type="text" class="sv-input' + (conOtro ? '' : ' sv-hidden') + '" id="sv-otro" maxlength="60" placeholder="Especifica tu respuesta…" value="' + esc(a[q.id + 'Otro'] || '') + '">';
            }
        }
        return h + '<div class="sv-error" id="sv-error" role="alert"></div>';
    }

    function error(msg) {
        var el = document.getElementById('sv-error');
        if (el) { el.textContent = msg ? '⚠️ ' + msg : ''; el.classList.toggle('show', !!msg); }
    }

    /* ---------- Respuestas que dejan de tener sentido cuando cambia otra ---------- */
    function limpiarIncoherencias() {
        lista.forEach(function (v) {
            if (!esPregunta(v) || v.tipo === 'quiz' || a[v.id] == null) return;
            var ops = opcionesDe(v);
            if (v.tipo === 'check') {
                a[v.id] = a[v.id].filter(function (o) { return ops.indexOf(o) >= 0 && !(v.regla && T.conflicto(v.regla, a, o)); });
            } else if (v.tipo !== 'escala' && (ops.indexOf(a[v.id]) < 0 || (v.regla && T.conflicto(v.regla, a, a[v.id])))) {
                delete a[v.id];
            }
        });
    }

    function render(animar) {
        lista = vistas();
        if (paso >= lista.length) paso = lista.length - 1;
        var v = actual();
        content.innerHTML = esPregunta(v) ? htmlPregunta(v) : v;
        if (animar !== false) { content.style.animation = 'none'; void content.offsetWidth; content.style.animation = ''; }

        var total = lista.length;
        document.getElementById('sv-count').textContent = 'Paso ' + (paso + 1) + ' de ' + total;
        document.getElementById('sv-bar').style.width = ((paso + 1) / total * 100) + '%';

        prev.textContent = paso === 0 ? (idx === 0 ? '← Volver' : '← Etapa anterior') : '← Anterior';
        if (bloqueo) {
            next.textContent = 'Ir a la Etapa 1 →';
        } else if (paso === total - 1) {
            next.textContent = cfg.botonFinal || (esResultados ? 'Finalizar →' :
                (idx === ETAPAS.length - 1 ? 'Ver mis resultados →' : 'Continuar a la Etapa ' + (cfg.etapa + 1) + ' →'));
        } else {
            next.textContent = paso === 0 ? (cfg.botonInicio || 'Comenzar →') : 'Siguiente →';
        }
    }

    /* ---------- Interacción ---------- */
    content.addEventListener('change', function (e) {
        var q = actual();
        if (!esPregunta(q) || e.target.name !== 'q') return;
        var input = e.target;
        var antes = JSON.stringify(a[q.id]);
        error('');

        if (q.tipo === 'quiz') {
            a.quiz[q.indice] = parseInt(input.value, 10);
        } else if (q.tipo === 'escala') {
            a[q.id] = parseInt(input.value, 10);
        } else if (q.tipo === 'check') {
            var sel = (a[q.id] || []).slice(), val = input.value;
            if (input.checked) {
                var msg = q.regla && T.conflicto(q.regla, a, val);
                if (msg) { input.checked = false; error(msg); return; }
                // Opción excluyente ("Ninguna", "Solo aprender de otros"): no se combina con las demás
                if (q.exclusiva) sel = val === q.exclusiva ? [] : sel.filter(function (o) { return o !== q.exclusiva; });
                if (q.max && sel.length >= q.max) { input.checked = false; error('Puedes seleccionar hasta ' + q.max + ' opciones.'); return; }
                sel.push(val); // se conserva el orden en que se eligió
            } else {
                sel = sel.filter(function (o) { return o !== val; });
            }
            a[q.id] = sel;
        } else {
            var valor = input.value;
            var m = q.regla && T.conflicto(q.regla, a, valor);
            if (m) {
                error(m);
                var previo = a[q.id];
                if (input.tagName === 'SELECT') input.value = previo || '';
                else content.querySelectorAll('input[name="q"]').forEach(function (r) { r.checked = r.value === previo; });
                return;
            }
            if (valor) a[q.id] = valor; else delete a[q.id];
        }

        if (q.alCambiar && antes !== JSON.stringify(a[q.id])) q.alCambiar(a, antes ? JSON.parse(antes) : undefined);
        limpiarIncoherencias();
        guardar();
        render(false);
    });

    content.addEventListener('input', function (e) {
        var q = actual();
        if (e.target.id === 'sv-otro' && esPregunta(q)) { a[q.id + 'Otro'] = e.target.value; guardar(); }
    });

    function validar(q) {
        if (!esPregunta(q)) return '';
        if (q.tipo === 'quiz') return a.quiz[q.indice] == null ? 'Elige una alternativa para continuar.' : '';
        var v = a[q.id];
        if (q.tipo === 'check' ? !(v && v.length) : (v == null || v === '')) {
            return q.tipo === 'check' ? 'Selecciona al menos una opción.' : 'Selecciona una opción para continuar.';
        }
        var conOtro = q.otro && (q.tipo === 'check' ? v.indexOf(q.otro) >= 0 : v === q.otro);
        if (conOtro && !(a[q.id + 'Otro'] || '').trim()) return 'Especifica tu respuesta en "' + q.otro + '".';
        return '';
    }

    prev.addEventListener('click', function () {
        if (paso === 0) { window.location.href = anterior; return; }
        paso--; render();
    });
    next.addEventListener('click', function () {
        if (bloqueo) { window.location.href = ETAPAS[0].archivo; return; }
        var msg = validar(actual());
        if (msg) { error(msg); return; }
        if (paso === lista.length - 1) {
            if (!esResultados) { a.etapas[cfg.etapa] = true; guardar(); }
            var irSiguiente = function () { window.location.href = siguiente; };
            // La página puede intervenir antes de salir (p. ej. enviar el correo de resultados)
            if (cfg.alFinalizar) { cfg.alFinalizar(a, irSiguiente, { boton: next, error: error }); return; }
            irSiguiente();
            return;
        }
        paso++; render();
        window.scrollTo({ top: app.offsetTop - 80, behavior: 'smooth' });
    });

    limpiarIncoherencias();
    guardar();
    render();

    // Para las páginas: acceso a las respuestas y utilidades
    window.ENCUESTA_RESPUESTAS = a;
    window.ENCUESTA_ESC = esc;
})();
