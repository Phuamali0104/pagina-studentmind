/* =========================================================
   StudentMind Connect - Correo de resultados del Test Diagnóstico
   Compartido por la web (encuesta6.html) y la app móvil (etapa7.html).

   Al terminar el test, el estudiante escribe su correo y recibe un mensaje
   que confirma que el test se envió, con sus resultados.

   El envío real usa EmailJS (gratis, sin servidor): https://www.emailjs.com
   1. Crea una cuenta y conecta tu Gmail en "Email Services"  → copia el Service ID.
   2. En "Email Templates" crea una plantilla con:
        To Email:  {{to_email}}
        Bcc:       {{copia_email}}         (copia de cada test para el equipo)
        Subject:   {{subject}}
        Contenido: {{{resultados_html}}}      (con TRES llaves, para que se vea el diseño)
      → copia el Template ID.
   3. En "Account" → "General" copia tu Public Key.
   4. Pega los tres valores en CONFIG, aquí abajo.

   Mientras CONFIG esté vacío, el envío se simula: se muestra la confirmación
   y la vista previa del correo, pero no sale ningún mensaje.
   ========================================================= */
(function () {
    'use strict';

    var CONFIG = {
        publicKey:  '',   // p. ej. 'aBcD1234efGh'
        serviceId:  '',   // p. ej. 'service_xxxxxxx'
        templateId: ''    // p. ej. 'template_xxxxxxx'
    };
    var REMITENTE = 'StudentMind Connect';
    // Cada correo de resultados también llega a esta dirección (copia oculta)
    var COPIA_A = 'u202416510@upc.edu.pe';
    var CLAVE_ENVIOS = 'smc_test_correos';

    function configurado() { return !!(CONFIG.publicKey && CONFIG.serviceId && CONFIG.templateId); }

    function esc(t) {
        return String(t == null ? '' : t).replace(/[&<>"]/g, function (c) {
            return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c];
        });
    }

    function correoValido(email) { return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(String(email || '').trim()); }

    function nombreDesdeCorreo(email) {
        return String(email || '').split('@')[0].replace(/[._\d]+/g, ' ').trim()
            .replace(/\b\w/g, function (l) { return l.toUpperCase(); }) || 'estudiante';
    }

    function fecha() {
        try {
            return new Date().toLocaleString('es-PE', { dateStyle: 'long', timeStyle: 'short' });
        } catch (e) { return new Date().toLocaleString(); }
    }

    /* ---------- Cuerpo del correo (estilos en línea: los clientes de correo ignoran <style>) ---------- */
    function construirHTML(d) {
        var a = d.respuestas || {}, r = d.resultado, nombre = d.nombre || 'estudiante';
        var BADGE = { alta: ['#fee2e2', '#991b1b', 'Prioridad alta'], media: ['#fef3c7', '#92400e', 'Prioridad media'], baja: ['#dcfce7', '#166534', 'Prioridad baja'] };

        function barra(txt, v) {
            return '<tr><td style="padding:6px 0;font-size:13px;color:#334155">' + esc(txt) + '</td>' +
                   '<td style="padding:6px 0;width:55%"><div style="background:#e2e8f0;border-radius:99px;height:8px">' +
                   '<div style="background:#6d28d9;border-radius:99px;height:8px;width:' + (v || 0) + '%"></div></div></td>' +
                   '<td style="padding:6px 0 6px 10px;font-size:13px;font-weight:700;color:#1e1b4b;text-align:right">' + (v == null ? '—' : v + '%') + '</td></tr>';
        }
        function titulo(t) { return '<h3 style="margin:22px 0 8px;font-size:15px;color:#1e1b4b">' + t + '</h3>'; }

        var perfil = [a.carrera, a.ciclo].filter(Boolean).map(esc).join(' · ');
        var h = '' +
        '<div style="background:#f5f3ff;padding:24px 12px;font-family:Segoe UI,Arial,sans-serif">' +
        '<div style="max-width:560px;margin:0 auto;background:#ffffff;border-radius:18px;overflow:hidden;border:1px solid #e9e5ff">' +
          '<div style="background:linear-gradient(135deg,#6d28d9,#4f46e5);background-color:#6d28d9;padding:26px 28px;color:#ffffff">' +
            '<div style="font-size:13px;letter-spacing:.5px;opacity:.85">STUDENTMIND CONNECT</div>' +
            '<div style="font-size:22px;font-weight:800;margin-top:6px">✅ Recibimos tu Test de Diagnóstico</div>' +
          '</div>' +
          '<div style="padding:24px 28px;color:#334155;font-size:14px;line-height:1.6">' +
            '<p style="margin:0 0 12px">Hola <strong>' + esc(nombre) + '</strong>,</p>' +
            '<p style="margin:0 0 12px">Tu test se envió correctamente el <strong>' + esc(d.fecha) + '</strong>. Estos son tus resultados personalizados:</p>' +
            (perfil ? '<p style="margin:0 0 4px;color:#64748b;font-size:13px">' + perfil + '</p>' : '') +
            '<table role="presentation" style="width:100%;border-collapse:collapse;margin:14px 0;background:#f5f3ff;border-radius:14px"><tr>' +
              '<td style="padding:16px 18px;font-size:36px;font-weight:800;color:#6d28d9;width:110px">' + r.general + '%</td>' +
              '<td style="padding:16px 18px 16px 0"><strong style="color:#1e1b4b">Nivel: ' + esc(r.nivel) + '</strong><br>' +
              '<span style="font-size:13px">✅ ' + r.fortalezas.length + ' fortalezas · ⚠️ ' + (r.mejorar.length + r.reforzar.length) + ' por mejorar · 🎯 ' + r.oportunidades + ' objetivos</span></td>' +
            '</tr></table>' +
            (r.fortalezas.length ? '<p style="margin:0;font-size:13px"><strong>Fortalezas:</strong> ' + esc(r.fortalezas.join(' · ')) + '</p>' : '') +

            titulo('Hábitos y bienestar') +
            '<table role="presentation" style="width:100%;border-collapse:collapse">' +
              barra('Organización del tiempo', r.dims.organizacion) +
              barra('Métodos de estudio', r.dims.metodos) +
              barra('Descanso y energía', r.descanso) +
              barra('Aprendizaje colaborativo', r.dims.colaboracion) +
            '</table>' +
            '<p style="margin:10px 0 0;padding:10px 12px;background:#fffbeb;border-radius:10px;font-size:13px;color:#92400e">💡 ' + esc(r.consejo) + '</p>' +

            titulo('Cursos por reforzar') +
            (r.prioridades.length ? r.prioridades.map(function (p) {
                var b = BADGE[p.prioridad];
                return '<div style="padding:8px 0;border-bottom:1px solid #f1f5f9;font-size:13px">📘 <strong>' + esc(p.curso) + '</strong>' +
                       (p.nota != null ? ' (' + p.nota + '%)' : '') +
                       ' <span style="background:' + b[0] + ';color:' + b[1] + ';border-radius:99px;padding:2px 9px;font-size:11px;font-weight:700">' + b[2] + '</span></div>';
            }).join('') : '<p style="margin:0;font-size:13px">No se registraron cursos para diagnosticar.</p>') +
            (r.reforzar.length ? '<p style="margin:8px 0 0;font-size:13px"><strong>Temas:</strong> ' + esc(r.reforzar.join(', ')) + '</p>' : '') +

            titulo('Tu ruta de mejora de 4 semanas') +
            r.semanas.map(function (s, i) {
                return '<p style="margin:0 0 6px;font-size:13px"><strong>Semana ' + (i + 1) + ':</strong> ' + esc(s) + '</p>';
            }).join('') +
            '<p style="margin:10px 0 0;font-size:13px">🎯 <strong>Objetivo:</strong> ' + esc(r.objetivo) + '.</p>' +

            '<div style="text-align:center;margin:26px 0 6px">' +
              '<a href="' + esc(d.enlace) + '" style="display:inline-block;background:#6d28d9;color:#ffffff;text-decoration:none;font-weight:700;padding:12px 24px;border-radius:12px;font-size:14px">Conocer los planes de StudentMind Connect</a>' +
            '</div>' +
          '</div>' +
          '<div style="padding:14px 28px;background:#faf5ff;color:#94a3b8;font-size:11px;text-align:center">' +
            'Recibes este correo porque completaste el Test de Diagnóstico Académico en StudentMind Connect.<br>© 2026 StudentMind Connect' +
          '</div>' +
        '</div></div>';
        return h;
    }

    /* ---------- Envío ---------- */
    function enviar(d) {
        var email = String(d.email || '').trim();
        var datos = {
            email: email,
            nombre: (d.nombre || '').trim() || nombreDesdeCorreo(email),
            respuestas: d.respuestas,
            resultado: d.resultado,
            fecha: fecha(),
            enlace: d.enlace || new URL('planes.html', location.href).href
        };
        var html = construirHTML(datos);
        var asunto = '✅ Recibimos tu Test de Diagnóstico · Resultado: ' + datos.resultado.general + '% (' + datos.resultado.nivel + ')';

        function registrar(simulado) {
            try {
                var lista = JSON.parse(localStorage.getItem(CLAVE_ENVIOS) || '[]');
                lista.push({ email: email, fecha: new Date().toISOString(), general: datos.resultado.general, simulado: simulado });
                localStorage.setItem(CLAVE_ENVIOS, JSON.stringify(lista.slice(-20)));
            } catch (e) {}
            return { email: email, copia: COPIA_A, nombre: datos.nombre, asunto: asunto, html: html, simulado: simulado };
        }

        if (!correoValido(email)) return Promise.reject(new Error('Ingresa un correo electrónico válido.'));
        if (!configurado()) return new Promise(function (ok) { setTimeout(function () { ok(registrar(true)); }, 700); });

        return fetch('https://api.emailjs.com/api/v1.0/email/send', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                service_id: CONFIG.serviceId,
                template_id: CONFIG.templateId,
                user_id: CONFIG.publicKey,
                template_params: {
                    to_email: email,
                    to_name: datos.nombre,
                    copia_email: COPIA_A,
                    from_name: REMITENTE,
                    subject: asunto,
                    nivel: datos.resultado.nivel,
                    puntaje: datos.resultado.general + '%',
                    resultados_html: html
                }
            })
        }).then(function (res) {
            if (!res.ok) return res.text().then(function (t) { throw new Error('No se pudo enviar el correo (' + res.status + '). ' + t); });
            return registrar(false);
        });
    }

    /* ---------- Confirmación en pantalla con vista previa del correo ---------- */
    function inyectarEstilos() {
        if (document.getElementById('smc-mail-css')) return;
        var css = document.createElement('style');
        css.id = 'smc-mail-css';
        css.textContent =
            '.smc-mail-ov{position:fixed;inset:0;z-index:9999;display:flex;align-items:center;justify-content:center;padding:16px;background:rgba(15,23,42,.55);animation:smcMailIn .25s ease-out}' +
            '.smc-mail-ov.in-frame{position:absolute;border-radius:inherit}' +
            '.smc-mail-box{width:100%;max-width:640px;max-height:92%;display:flex;flex-direction:column;background:#fff;border-radius:20px;overflow:hidden;box-shadow:0 30px 80px rgba(30,27,75,.35);font-family:Segoe UI,Arial,sans-serif}' +
            '.smc-mail-top{padding:18px 20px;text-align:center;border-bottom:1px solid #f1f5f9}' +
            '.smc-mail-ico{width:52px;height:52px;margin:0 auto 8px;border-radius:50%;display:flex;align-items:center;justify-content:center;font-size:26px;background:#dcfce7}' +
            '.smc-mail-top h3{margin:0 0 4px;font-size:18px;color:#1e1b4b}' +
            '.smc-mail-top p{margin:0;font-size:13px;color:#64748b;line-height:1.5}' +
            '.smc-mail-warn{margin-top:8px!important;padding:6px 10px;border-radius:10px;background:#fffbeb;color:#92400e!important;font-size:12px!important}' +
            '.smc-mail-head{padding:10px 20px;font-size:12px;color:#475569;background:#f8fafc;border-bottom:1px solid #f1f5f9;line-height:1.6}' +
            '.smc-mail-body{flex:1;overflow:auto;min-height:120px}' +
            '.smc-mail-foot{padding:14px 20px;border-top:1px solid #f1f5f9}' +
            '.smc-mail-foot button{width:100%;padding:13px;border:0;border-radius:14px;font-weight:700;font-size:14px;color:#fff;cursor:pointer;background:linear-gradient(135deg,#6d28d9,#4f46e5)}' +
            '@keyframes smcMailIn{from{opacity:0}to{opacity:1}}';
        document.head.appendChild(css);
    }

    function mostrarConfirmacion(info, opciones) {
        opciones = opciones || {};
        inyectarEstilos();
        var cont = opciones.contenedor || document.body;
        var ov = document.createElement('div');
        ov.className = 'smc-mail-ov' + (cont === document.body ? '' : ' in-frame');
        ov.setAttribute('role', 'dialog');
        ov.setAttribute('aria-modal', 'true');
        ov.innerHTML =
            '<div class="smc-mail-box">' +
              '<div class="smc-mail-top"><div class="smc-mail-ico">📧</div>' +
                '<h3>¡Test enviado!</h3>' +
                '<p>Te enviamos un correo a <strong>' + esc(info.email) + '</strong> confirmando el envío, con tus resultados. Revisa también tu carpeta de spam.</p>' +
                (info.simulado ? '<p class="smc-mail-warn">Modo demostración: el envío real se activa al configurar EmailJS en encuesta-correo.js.</p>' : '') +
              '</div>' +
              '<div class="smc-mail-head"><strong>De:</strong> ' + REMITENTE + '<br><strong>Para:</strong> ' + esc(info.email) + (info.copia && info.copia !== info.email ? '<br><strong>Copia:</strong> ' + esc(info.copia) : '') + '<br><strong>Asunto:</strong> ' + esc(info.asunto) + '</div>' +
              '<div class="smc-mail-body">' + info.html + '</div>' +
              '<div class="smc-mail-foot"><button type="button">' + esc(opciones.boton || 'Continuar →') + '</button></div>' +
            '</div>';
        cont.appendChild(ov);
        ov.querySelector('button').addEventListener('click', function () {
            ov.remove();
            if (opciones.alCerrar) opciones.alCerrar();
        });
    }

    window.SMC_CORREO = {
        configurado: configurado,
        correoValido: correoValido,
        construirHTML: construirHTML,
        enviar: enviar,
        mostrarConfirmacion: mostrarConfirmacion
    };
})();
