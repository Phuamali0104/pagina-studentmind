/**
 * StudentMind Connect - Etapa 7: Resultados Personalizados y Ruta de Mejora (etapa7.html)
 * Integra datos almacenados en LocalStorage de las Etapas 1 a 6.
 */

document.addEventListener('DOMContentLoaded', () => {
  if (window.lucide) {
    lucide.createIcons();
  }

  const STORAGE_KEY_E7 = 'studentmind_diagnostic_stage7';
  let currentStep = parseInt(localStorage.getItem(STORAGE_KEY_E7) || '1', 10);


  // Toast
  const toastEl = document.getElementById('toastNotification');
  const toastMsgEl = document.getElementById('toastMessage');
  let toastTimer = null;

  function showToast(msg, type = 'success') {
    toastMsgEl.textContent = msg;
    toastEl.className = `toast-notification show ${type}`;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove('show'), 3000);
  }

  // Navegación entre las 6 pantallas de Resultados
  const screens = document.querySelectorAll('.screen');

  function goToStepE7(step) {
    if (step < 1 || step > 6) return;

    const currentScreen = document.querySelector('.screen.active');
    const nextScreen = document.getElementById(`e7-screen-${step}`);

    if (currentScreen && nextScreen && currentScreen !== nextScreen) {
      const forward = step > currentStep;
      currentScreen.classList.remove('active');
      if (forward) currentScreen.classList.add('exit-left');

      setTimeout(() => currentScreen.classList.remove('exit-left'), 300);
      nextScreen.classList.add('active');
      const body = nextScreen.querySelector('.screen-body');
      if (body) body.scrollTop = 0;
    }

    currentStep = step;
    localStorage.setItem(STORAGE_KEY_E7, String(step));
  }

  document.getElementById('btnE7ViewResults').addEventListener('click', () => goToStepE7(2));

  document.querySelectorAll('[data-next]').forEach(btn => {
    btn.addEventListener('click', () => goToStepE7(parseInt(btn.getAttribute('data-next'), 10)));
  });

  document.querySelectorAll('[data-prev]').forEach(btn => {
    btn.addEventListener('click', () => goToStepE7(parseInt(btn.getAttribute('data-prev'), 10)));
  });

  document.getElementById('brandHomeBtn').addEventListener('click', () => {
    window.location.href = 'etapa1.html';
  });
  document.querySelectorAll('.step-node.nav-stage').forEach(node => {
    node.addEventListener('click', () => {
      window.location.href = node.getAttribute('data-href');
    });
  });
  document.getElementById('gestureHomeBtn').addEventListener('click', () => goToStepE7(1));

  // ==========================================================================
  // CÁLCULO DINÁMICO DE RESULTADOS A PARTIR DE ETAPAS PREVIAS
  // ==========================================================================
  function hydratePersonalizedResults() {
    const T = window.SMC_TEST;
    if (!T) return;
    const a = T.respuestasMovil();
    const r = T.diagnosticar(a);

    // Avisar si faltan etapas: los resultados solo usan lo que se respondió
    const faltan = a.completas.map((ok, i) => ok ? null : i + 1).filter(Boolean);
    if (faltan.length) {
      setTimeout(() => showToast(`Te falta completar la${faltan.length > 1 ? 's etapas' : ' etapa'} ${faltan.join(', ')}: tus resultados aún son parciales.`, 'error'), 400);
    }

    // 1. Panorama general (Pantalla 2)
    document.getElementById('overallScorePercent').textContent = `${r.general}%`;
    const arcEl = document.getElementById('radialProgressArc');
    if (arcEl) arcEl.setAttribute('stroke-dasharray', `${Math.round((r.general / 100) * 360)} 480`);
    document.getElementById('overallLevelLabel').textContent = r.nivel;

    document.getElementById('kpiStrengthsCount').textContent = r.fortalezas.length;
    document.getElementById('kpiImproveCount').textContent = r.mejorar.length + r.reforzar.length;
    document.getElementById('kpiOpportunitiesCount').textContent = r.oportunidades;

    // 2. Hábitos de estudio (Pantalla 3)
    const setBar = (barId, pctId, val) => {
      const v = val === null || val === undefined ? 0 : val;
      document.getElementById(barId).style.width = `${v}%`;
      document.getElementById(pctId).textContent = val === null || val === undefined ? '—' : `${v}%`;
    };
    setBar('barOrgTime', 'pctOrgTime', r.dims.organizacion);
    setBar('barStudyMethods', 'pctStudyMethods', r.dims.metodos);
    setBar('barRestEnergy', 'pctRestEnergy', r.descanso);
    document.getElementById('habitsTipText').innerHTML = `<strong>Tip:</strong> ${r.consejo}`;

    // 3. Vacíos de conocimiento (Pantalla 4): cursos elegidos en la Etapa 4, con su prioridad real
    const ESTILO = {
      alta: { card: 'high', icon: 'red', lucide: 'target', label: 'Prioridad alta' },
      media: { card: 'medium', icon: 'orange', lucide: 'settings', label: 'Prioridad media' },
      baja: { card: 'low', icon: 'yellow', lucide: 'box', label: 'Prioridad baja' }
    };
    const listContainer = document.getElementById('priorityCoursesList');
    if (r.prioridades.length) {
      listContainer.innerHTML = r.prioridades.map(p => {
        const e = ESTILO[p.prioridad];
        const nota = p.nota !== null ? ` (${p.nota}%)` : '';
        return `
        <div class="priority-course-card ${e.card}">
          <div class="p-course-left">
            <div class="p-course-icon ${e.icon}"><i data-lucide="${e.lucide}"></i></div>
            <span class="p-course-name">${p.curso}${nota}</span>
          </div>
          <span class="priority-pill ${e.card}">${e.label}</span>
        </div>`;
      }).join('');
    } else {
      listContainer.innerHTML = '<p class="final-cta-sub">Completa la Etapa 4 para identificar tus vacíos de conocimiento.</p>';
    }
    if (window.lucide) lucide.createIcons();

    const temas = r.reforzar.length ? ` Empieza por: <strong>${r.reforzar.slice(0, 3).join(', ')}</strong>.` : '';
    document.getElementById('priorityRecommendText').innerHTML = r.cursoPrincipal
      ? `Te recomendamos enfocarte primero en <strong>${r.cursoPrincipal}</strong>.${temas}`
      : 'Elige en la Etapa 4 los cursos que más te cuestan para darte una recomendación.';

    // 4. Ruta de 4 semanas (Pantalla 5)
    document.getElementById('roadmapTimelineList').innerHTML = r.semanas.map((txt, i) => `
      <div class="timeline-week-item">
        <div class="week-num-circle">${i + 1}</div>
        <div class="week-text"><strong>Semana ${i + 1}:</strong> <span>${txt}</span></div>
      </div>`).join('');
    document.getElementById('roadmapGoalText').innerHTML = `<strong>Objetivo:</strong> ${r.objetivo}.`;
  }

  // ==========================================================================
  // PANTALLA 6: ACCIONES FINALES Y MODAL DE REPORTE INTEGRAL
  // ==========================================================================
  const fullReportModal = document.getElementById('fullReportModal');
  const fullReportDetails = document.getElementById('fullReportDetails');

  // Correo de confirmación con resultados: se precarga con la sesión iniciada en la Etapa 1
  const mailInput = document.getElementById('e7MailInput');
  const btnExplore = document.getElementById('btnExplorePlatform');
  try {
    const user = JSON.parse(localStorage.getItem('studentmind_active_user') || 'null');
    const guardado = JSON.parse(localStorage.getItem('smc_test_correo') || 'null');
    mailInput.value = (guardado && guardado.email) || (user && user.email) || '';
  } catch (e) { /* sin datos previos */ }
  mailInput.addEventListener('input', () => {
    mailInput.classList.remove('invalid');
    localStorage.setItem('smc_test_correo', JSON.stringify({ email: mailInput.value, nombre: '' }));
  });

  btnExplore.addEventListener('click', () => {
    const email = mailInput.value.trim();
    if (!window.SMC_CORREO || !window.SMC_TEST) { abrirReporte(); return; }
    if (!SMC_CORREO.correoValido(email)) {
      mailInput.classList.add('invalid');
      mailInput.focus();
      showToast('Ingresa un correo válido para recibir tus resultados.', 'error');
      return;
    }
    let user = null;
    try { user = JSON.parse(localStorage.getItem('studentmind_active_user') || 'null'); } catch (e) { /* sin sesión */ }
    const a = SMC_TEST.respuestasMovil();
    const label = btnExplore.querySelector('span');
    const texto = label.textContent;
    btnExplore.disabled = true;
    label.textContent = 'Enviando…';

    SMC_CORREO.enviar({
      email,
      nombre: user && user.email === email ? user.name : '',
      respuestas: a,
      resultado: SMC_TEST.diagnosticar(a),
      enlace: new URL('../../planes.html', location.href).href
    })
      .then(info => {
        showToast(`Te enviamos tus resultados a ${info.email}`, 'success');
        SMC_CORREO.mostrarConfirmacion(info, {
          contenedor: document.getElementById('appScreen'),
          boton: 'Continuar',
          alCerrar: abrirReporte
        });
      })
      .catch(err => showToast(err.message || 'No se pudo enviar el correo.', 'error'))
      .then(() => { btnExplore.disabled = false; label.textContent = texto; });
  });

  function abrirReporte() {
    const a = window.SMC_TEST ? SMC_TEST.respuestasMovil() : {};
    const r = window.SMC_TEST ? SMC_TEST.diagnosticar(a) : null;
    const sinDato = '<em>Sin responder</em>';
    const mainCourse = r && r.cursoPrincipal
      ? `${r.cursoPrincipal}${r.evaluacion ? ` (${r.evaluacion.pct}% en la mini evaluación)` : ''}`
      : sinDato;

    fullReportDetails.innerHTML = `
      <div class="summary-item">
        <strong>Perfil Académico (Etapa 1)</strong>
        <span>${a.carrera ? `${a.carrera} • ${a.ciclo || ''}` : sinDato}</span>
      </div>
      <div class="summary-item">
        <strong>Disponibilidad Semanal (Etapa 2)</strong>
        <span>${a.tiempo ? `${a.tiempo} por semana` : sinDato}</span>
      </div>
      <div class="summary-item">
        <strong>Curso Prioritario (Etapa 4)</strong>
        <span>${mainCourse}</span>
      </div>
      <div class="summary-item">
        <strong>Aprendizaje Colaborativo (Etapa 6)</strong>
        <span>${a.colaboracion ? `Disposición ${a.colaboracion}/5 para aprender en comunidad` : sinDato}</span>
      </div>
      <div class="summary-item">
        <strong>Nivel general</strong>
        <span>${r ? `${r.general}% · ${r.nivel}` : sinDato}</span>
      </div>
    `;
    fullReportModal.classList.add('open');
  }

  document.getElementById('btnLater').addEventListener('click', () => {
    showToast('Tu diagnóstico quedó guardado localmente para cuando vuelvas.', 'success');
  });

  document.getElementById('closeReportModalBtn').addEventListener('click', () => {
    fullReportModal.classList.remove('open');
    showToast('¡Plan activado en StudentMind Connect!', 'success');
    setTimeout(() => { window.location.href = '../../inicio.html'; }, 900);
  });

  document.getElementById('restartFromStartBtn').addEventListener('click', () => {
    window.location.href = 'etapa1.html';
  });

  // ==========================================================================
  // MENÚ LATERAL (DRAWER)
  // ==========================================================================
  const drawerOverlay = document.getElementById('drawerOverlay');
  document.getElementById('openMenuBtn').addEventListener('click', () => drawerOverlay.classList.add('open'));
  document.getElementById('closeMenuBtn').addEventListener('click', () => drawerOverlay.classList.remove('open'));
  drawerOverlay.addEventListener('click', (e) => {
    if (e.target === drawerOverlay) drawerOverlay.classList.remove('open');
  });

  document.querySelectorAll('.drawer-nav-item[data-jump]').forEach(btn => {
    btn.addEventListener('click', () => {
      const target = parseInt(btn.getAttribute('data-jump'), 10);
      drawerOverlay.classList.remove('open');
      goToStepE7(target);
    });
  });

  document.getElementById('resetAllTestBtn').addEventListener('click', () => {
    [
      'studentmind_diagnostic_stage1',
      'studentmind_diagnostic_stage2',
      'studentmind_diagnostic_stage3',
      'studentmind_diagnostic_stage4',
      'studentmind_diagnostic_stage5',
      'studentmind_diagnostic_stage6',
      'studentmind_diagnostic_stage7'
    ].forEach(k => localStorage.removeItem(k));

    window.location.href = 'etapa1.html';
  });

  // Inicializar
  hydratePersonalizedResults();
  screens.forEach(s => s.classList.remove('active'));
  // Siempre empezar desde la primera pantalla
  currentStep = 1;
  localStorage.setItem(STORAGE_KEY_E7, '1');
  document.getElementById('e7-screen-1').classList.add('active');
});