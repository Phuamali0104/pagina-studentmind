/**
 * StudentMind Connect - Barra de navegación inferior común + Chat de IA Lumen
 * Reemplaza cada <nav class="bottom-tab-bar"> por la barra estándar:
 * 3 iconos | búho Lumen (chat) | 3 iconos
 * Debe cargarse ANTES del JS propio de cada página.
 */
(function () {
  const NAV_LEFT = [
    { href: 'inicio.html', icon: 'home', label: 'Inicio' },
    { href: 'planificador.html', icon: 'calendar-days', label: 'Planificador' },
    { href: 'microretos.html', icon: 'trophy', label: 'Microretos' }
  ];
  const NAV_RIGHT = [
    { href: 'progreso.html', icon: 'trending-up', label: 'Progreso' },
    { href: 'comunidad.html', icon: 'users', label: 'Comunidad' },
    { href: 'biblioteca.html', icon: 'library', label: 'Biblioteca' }
  ];

  // Imágenes del búho Lumen (en la raíz del sitio, junto a inicio.html)
  const SCRIPT_SRC = (document.currentScript && document.currentScript.src) || location.href;
  const asset = (name) => new URL('../../' + name, SCRIPT_SRC).href;
  const OWL_SVG = `<img src="${asset('logo3.jpeg')}" alt="" class="lumen-owl-img">`;
  const OWL_CHAT = `<img src="${asset('logo2.jpeg')}" alt="" class="lumen-owl-img">`;

  // Programas destacados: Referidos y Embajadores (siempre visibles en la barra)
  const NAV_PROMO = [
    { href: 'referidos.html', icon: 'gift', label: 'Referidos', cls: 'promo-referidos', note: 'Invita y gana' },
    { href: 'embajadores.html', icon: 'award', label: 'Embajadores', cls: 'promo-embajadores', note: 'Lidera y destaca' }
  ];

  const currentPage = (location.pathname.split('/').pop() || 'inicio.html').toLowerCase();
  const P = window.SMCPlanes || {};
  // Inicio vive en la raíz (inicio.html); el resto en /aplicacion/html aplicacion/
  function resolveHref(href) {
    if (href === 'inicio.html') return P.HOME_URL || '../../inicio.html';
    if (href === 'referidos.html' || href === 'embajadores.html') return new URL('../../' + href, SCRIPT_SRC).href;
    return P.appUrl ? P.appUrl(href) : href;
  }

  function tabHtml(item) {
    const active = item.href === currentPage ? ' active' : '';
    return `<a href="${resolveHref(item.href)}" class="tab-item${active}" aria-label="${item.label}" title="${item.label}">
              <i data-lucide="${item.icon}"></i>
            </a>`;
  }

  const NAV_HTML =
    NAV_LEFT.map(tabHtml).join('') +
    `<button type="button" class="lumen-owl-btn" data-open-lumen aria-label="Chat con IA Lumen" title="IA Lumen">${OWL_SVG}</button>` +
    NAV_RIGHT.map(tabHtml).join('') +
    `<div class="nav-promo-row">` +
    NAV_PROMO.map(item => {
      const active = item.href === currentPage ? ' active' : '';
      return `<a href="${resolveHref(item.href)}" class="nav-promo ${item.cls}${active}" aria-label="${item.label}: ${item.note}">
                <span class="nav-promo-icon"><i data-lucide="${item.icon}"></i></span>
                <span class="nav-promo-text"><strong>${item.label}</strong><small>${item.note}</small></span>
              </a>`;
    }).join('') +
    `</div>`;

  document.querySelectorAll('nav.bottom-tab-bar').forEach(nav => {
    nav.classList.add('app-nav');
    nav.setAttribute('aria-label', 'Navegación principal');
    nav.innerHTML = NAV_HTML;
  });

  // ------------------------------------------------------------------------
  // Chat de Lumen
  // ------------------------------------------------------------------------
  const host = document.getElementById('appScreen') || document.querySelector('.phone-frame') || document.body;
  const overlay = document.createElement('div');
  overlay.className = 'lumen-chat-overlay';
  overlay.innerHTML = `
    <div class="lumen-chat-sheet" role="dialog" aria-label="Chat con IA Lumen">
      <div class="lumen-chat-header">
        <div class="lumen-chat-avatar">${OWL_CHAT}</div>
        <div class="lumen-chat-title">
          <strong>IA Lumen</strong>
          <span>● Tu copiloto de estudio</span>
        </div>
        <button type="button" class="lumen-chat-close" aria-label="Cerrar chat"><i data-lucide="x"></i></button>
      </div>
      <div class="lumen-chat-messages"></div>
      <form class="lumen-chat-input">
        <input type="text" placeholder="Escribe tu pregunta..." aria-label="Mensaje para Lumen" />
        <button type="submit" aria-label="Enviar"><i data-lucide="send"></i></button>
      </form>
    </div>`;
  host.appendChild(overlay);

  const messagesEl = overlay.querySelector('.lumen-chat-messages');
  const inputEl = overlay.querySelector('input');

  function addMessage(text, who) {
    const msg = document.createElement('div');
    msg.className = `lumen-msg ${who}`;
    msg.textContent = text;
    messagesEl.appendChild(msg);
    messagesEl.scrollTop = messagesEl.scrollHeight;
  }

  function firstName() {
    try {
      const user = JSON.parse(localStorage.getItem('studentmind_platform_user') || 'null');
      return user?.firstName || '';
    } catch (e) { return ''; }
  }

  // Rol de Lumen según el plan (planes.js)
  const LUMEN_ROLE = {
    gratis: { sub: '● Tutor IA · Plan Gratis', hello: 'Soy Lumen, tu tutor IA. Pregúntame cualquier duda de tus cursos.' },
    smart: { sub: '● Copiloto académico IA · Smart', hello: 'Soy Lumen, tu copiloto académico. Ya revisé tu semana: hoy conviene reforzar tus temas débiles.' },
    pro: { sub: '● Copiloto IA + Ruta · Pro', hello: 'Soy Lumen, tu copiloto. Tu ruta personalizada va al 64 % y tienes un reto pendiente.' },
    elite: { sub: '● Ecosistema integral IA · Elite', hello: 'Soy Lumen, tu ecosistema IA. Tu calendario está sincronizado y tu nivel de fatiga es bajo hoy.' }
  };
  function currentPlan() {
    return (window.SMCPlanes && window.SMCPlanes.getPlan()) || 'gratis';
  }
  function applyLumenRole() {
    overlay.querySelector('.lumen-chat-title span').textContent = LUMEN_ROLE[currentPlan()].sub;
  }
  applyLumenRole();
  document.addEventListener('smc:planchange', () => {
    applyLumenRole();
    messagesEl.innerHTML = '';
  });

  function openChat() {
    if (!messagesEl.children.length) {
      const name = firstName();
      addMessage(`¡Hola${name ? ', ' + name : ''}! ${LUMEN_ROLE[currentPlan()].hello} ¿En qué te ayudo hoy?`, 'bot');
    }
    overlay.classList.add('open');
    setTimeout(() => inputEl.focus(), 300);
  }

  function closeChat() { overlay.classList.remove('open'); }

  const REPLIES = [
    { k: ['plan', 'horario', 'organiz', 'semana'], r: 'Te sugiero bloques de 45 min con 10 de descanso. Puedes armarlos en el Planificador semanal.' },
    { k: ['estres', 'estrés', 'ansiedad', 'cansad'], r: 'Respira profundo 1 minuto y divide la tarea en pasos pequeños. Un paso a la vez 💜' },
    { k: ['examen', 'prueba', 'parcial'], r: 'Para tu examen: repasa con preguntas de práctica y explícale el tema a alguien. ¿Hacemos un mini quiz?' },
    { k: ['reto', 'racha'], r: 'Completa un microreto de 5 minutos hoy para mantener tu racha.' },
    { k: ['fatiga', 'agotad', 'energía', 'energia'], r: 'Con el plan Elite predigo tu fatiga y ajusto tu carga antes de que te agotes.' },
    { k: ['calendario', 'google', 'outlook'], r: 'En el plan Elite puedes sincronizar Google Calendar u Outlook con tu planificador.' },
    { k: ['débil', 'debil', 'reforzar', 'refuerzo'], r: 'El plan Smart detecta tus temas débiles y te prepara ejercicios para reforzarlos.' },
    { k: ['hola', 'buenas'], r: '¡Hola! Cuéntame qué curso o tema quieres reforzar.' }
  ];

  function replyTo(text) {
    const t = text.toLowerCase();
    const hit = REPLIES.find(x => x.k.some(k => t.includes(k)));
    return hit ? hit.r : 'Buena pregunta. Pronto podré responderte con más detalle; mientras, revisa tu Ruta personalizada para ver tus próximos pasos.';
  }

  overlay.querySelector('form').addEventListener('submit', (e) => {
    e.preventDefault();
    const text = inputEl.value.trim();
    if (!text) return;
    addMessage(text, 'user');
    inputEl.value = '';
    setTimeout(() => addMessage(replyTo(text), 'bot'), 600);
  });

  overlay.querySelector('.lumen-chat-close').addEventListener('click', closeChat);
  overlay.addEventListener('click', (e) => { if (e.target === overlay) closeChat(); });
  document.addEventListener('click', (e) => {
    if (e.target.closest('[data-open-lumen]')) openChat();
  });


  // ------------------------------------------------------------------------
  // Pantalla de inicio del celular (salir de la app)
  // Botón flotante tipo "AssistiveTouch" → muestra el escritorio del teléfono
  // con el ícono de StudentMind Connect y una notificación de renovación.
  // ------------------------------------------------------------------------
  const homeBtn = document.createElement('button');
  homeBtn.type = 'button';
  homeBtn.className = 'phone-home-btn';
  homeBtn.setAttribute('aria-label', 'Ir a la pantalla de inicio del celular');
  homeBtn.title = 'Ir a la pantalla de inicio del celular';
  homeBtn.innerHTML = '<span class="phone-home-btn-ring"><i data-lucide="house"></i></span>';
  host.appendChild(homeBtn);

  const DECOR_APPS = [
    { icon: 'phone', label: 'Teléfono', bg: 'linear-gradient(135deg,#34D399,#059669)' },
    { icon: 'message-circle', label: 'Mensajes', bg: 'linear-gradient(135deg,#4ADE80,#16A34A)' },
    { icon: 'camera', label: 'Cámara', bg: 'linear-gradient(135deg,#9CA3AF,#4B5563)' },
    { icon: 'image', label: 'Galería', bg: 'linear-gradient(135deg,#F472B6,#F59E0B)' },
    { icon: 'calendar', label: 'Calendario', bg: 'linear-gradient(135deg,#F87171,#DC2626)' },
    { icon: 'mail', label: 'Correo', bg: 'linear-gradient(135deg,#60A5FA,#2563EB)' },
    { icon: 'music', label: 'Música', bg: 'linear-gradient(135deg,#FB7185,#E11D48)' },
    { icon: 'clock', label: 'Reloj', bg: 'linear-gradient(135deg,#1F2937,#030712)' },
    { icon: 'map', label: 'Mapas', bg: 'linear-gradient(135deg,#86EFAC,#22D3EE)' },
    { icon: 'cloud-sun', label: 'Clima', bg: 'linear-gradient(135deg,#38BDF8,#6366F1)' },
    { icon: 'settings', label: 'Ajustes', bg: 'linear-gradient(135deg,#94A3B8,#475569)' }
  ];
  const decorIcon = (a) => `<button type="button" class="ph-app ph-app-decor" aria-label="${a.label}">
      <span class="ph-app-icon" style="background:${a.bg}"><i data-lucide="${a.icon}"></i></span>
      <span class="ph-app-label">${a.label}</span></button>`;
  const smcIcon = (label) => `<button type="button" class="ph-app ph-app-smc" data-back-to-app aria-label="Abrir StudentMind Connect">
      <span class="ph-app-icon ph-smc-icon"><img src="${asset('logo3.jpeg')}" alt=""><span class="ph-badge">1</span></span>
      <span class="ph-app-label">${label}</span></button>`;

  const phoneHome = document.createElement('div');
  phoneHome.className = 'phone-home-screen';
  phoneHome.setAttribute('role', 'dialog');
  phoneHome.setAttribute('aria-label', 'Pantalla de inicio del celular');
  phoneHome.innerHTML = `
    <div class="ph-status"><span class="ph-time"></span><span class="ph-status-icons"><i data-lucide="signal"></i><i data-lucide="wifi"></i><i data-lucide="battery-full"></i></span></div>
    <div class="ph-clock"><strong class="ph-big-time"></strong><span class="ph-date"></span></div>
    <div class="ph-notif" data-renew role="button" tabindex="0" aria-label="Notificación: renovar suscripción">
      <div class="ph-notif-head">
        <img src="${asset('logo3.jpeg')}" alt="">
        <span>StudentMind Connect</span><small>ahora</small>
      </div>
      <strong class="ph-notif-title">⚠️ Tu suscripción está por vencer</strong>
      <p class="ph-notif-body"></p>
      <div class="ph-notif-actions">
        <button type="button" class="ph-notif-btn primary" data-renew>Renovar ahora</button>
        <button type="button" class="ph-notif-btn" data-dismiss-notif>Más tarde</button>
      </div>
    </div>
    <div class="ph-grid">
      ${smcIcon('StudentMind')}
      ${DECOR_APPS.slice(0, 7).map(decorIcon).join('')}
    </div>
    <div class="ph-hint">Toca el ícono de <b>StudentMind Connect</b> para volver a la app</div>
    <div class="ph-dock">
      ${DECOR_APPS.slice(0, 2).map(decorIcon).join('')}
      ${smcIcon('')}
      ${DECOR_APPS.slice(10, 11).map(decorIcon).join('')}
    </div>
    <button type="button" class="ph-gesture" data-back-to-app aria-label="Volver a la app"><span></span></button>`;
  host.appendChild(phoneHome);

  function renewText() {
    const PL = (window.SMCPlanes && window.SMCPlanes.PLANS) || {};
    const id = currentPlan() === 'gratis' ? 'smart' : currentPlan();
    const p = PL[id] || { name: 'Smart', price: '$3.49' };
    return `Tu plan <b>${p.name}</b> vence en 2 días. Renueva por <b>${p.price}/mes</b> para seguir usando a Lumen, tu planificador y tus retos sin interrupciones.`;
  }

  function pad(n) { return String(n).padStart(2, '0'); }
  function showPhoneHome() {
    const now = new Date();
    const hhmm = `${now.getHours()}:${pad(now.getMinutes())}`;
    phoneHome.querySelector('.ph-time').textContent = hhmm;
    phoneHome.querySelector('.ph-big-time').textContent = hhmm;
    const dateTxt = now.toLocaleDateString('es-ES', { weekday: 'long', day: 'numeric', month: 'long' });
    phoneHome.querySelector('.ph-date').textContent = dateTxt.charAt(0).toUpperCase() + dateTxt.slice(1);
    phoneHome.querySelector('.ph-notif-body').innerHTML = renewText();
    const notif = phoneHome.querySelector('.ph-notif');
    notif.classList.remove('show', 'gone');
    closeChat();
    phoneHome.classList.remove('closing');
    phoneHome.classList.add('open');
    setTimeout(() => notif.classList.add('show'), 700);
  }
  function backToApp() {
    phoneHome.classList.add('closing');
    setTimeout(() => phoneHome.classList.remove('open', 'closing'), 320);
  }

  homeBtn.addEventListener('click', showPhoneHome);
  phoneHome.addEventListener('click', (e) => {
    if (e.target.closest('[data-dismiss-notif]')) {
      e.stopPropagation();
      phoneHome.querySelector('.ph-notif').classList.add('gone');
      return;
    }
    if (e.target.closest('[data-renew]')) {
      const home = (window.SMCPlanes && window.SMCPlanes.HOME_URL) || new URL('../../inicio.html', SCRIPT_SRC).href;
      location.href = home + '#planes';
      return;
    }
    if (e.target.closest('[data-back-to-app]')) { backToApp(); return; }
    const decor = e.target.closest('.ph-app-decor');
    if (decor) {
      decor.classList.remove('wiggle'); void decor.offsetWidth; decor.classList.add('wiggle');
    }
  });

  window.StudentMindPhoneHome = { open: showPhoneHome, close: backToApp };

  window.StudentMindLumen = { open: openChat, close: closeChat };

  if (window.lucide) lucide.createIcons();
})();
