/**
 * StudentMind Connect - Etapa 4: Vacíos de Conocimiento y Mini Evaluación (etapa4.html)
 */

document.addEventListener('DOMContentLoaded', () => {
  if (window.lucide) {
    lucide.createIcons();
  }

  const STORAGE_KEY_E4 = 'studentmind_diagnostic_stage4';

  // Temas y mini evaluaciones: vienen de encuesta-catalogo.js (compartido con la web)
  const T = window.SMC_TEST;

  // Respuestas de la Etapa 1: los cursos a diagnosticar salen de lo que la persona lleva
  let stage1 = {};
  try { stage1 = JSON.parse(localStorage.getItem('studentmind_diagnostic_stage1') || '{}') || {}; } catch (e) {}
  const availableCourses = T ? T.cursosDiagnosticables(stage1.career, stage1.courses) : [];

  const defaultStateE4 = {
    v: 3,
    currentStep: 1,
    selectedCourses: [],
    difficultTopics: [],
    quizAnswers: [null, null, null],
    currentQuizIndex: 0,
    stage4Completed: false
  };

  let stateE4 = loadStateE4();

  function loadStateE4() {
    try {
      const saved = localStorage.getItem(STORAGE_KEY_E4);
      const parsed = saved ? JSON.parse(saved) : null;
      if (!parsed || parsed.v !== 3) return JSON.parse(JSON.stringify(defaultStateE4));
      return { ...defaultStateE4, ...parsed };
    } catch (e) {
      return JSON.parse(JSON.stringify(defaultStateE4));
    }
  }

  function saveStateE4() {
    localStorage.setItem(STORAGE_KEY_E4, JSON.stringify(stateE4));
  }

  // Si en la Etapa 1 cambiaron los cursos, se descartan los que ya no aplican
  (function keepCoherentWithStage1() {
    const before = stateE4.selectedCourses[0];
    stateE4.selectedCourses = stateE4.selectedCourses.filter(c => availableCourses.includes(c));
    if (stateE4.selectedCourses[0] !== before) {
      stateE4.difficultTopics = [];
      stateE4.quizAnswers = [null, null, null];
      stateE4.currentQuizIndex = 0;
      stateE4.stage4Completed = false;
    }
    saveStateE4();
  })();

  function getActiveCourseName() {
    return stateE4.selectedCourses[0] || '';
  }

  function getCourseData() {
    return (T && T.datosCurso(getActiveCourseName())) || { temas: [], preguntas: [] };
  }

  // Toast
  const toastEl = document.getElementById('toastNotification');
  const toastMsgEl = document.getElementById('toastMessage');
  let toastTimer = null;

  function showToast(msg, type = 'error') {
    toastMsgEl.textContent = msg;
    toastEl.className = `toast-notification show ${type}`;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove('show'), 2800);
  }

  // Navegación entre pantallas
  const screens = document.querySelectorAll('.screen');

  function goToStepE4(step) {
    if (step < 1 || step > 6) return;
    // Las pantallas 3 a 6 dependen del curso elegido: no se puede saltar a ellas sin curso
    if (step >= 3 && !getActiveCourseName()) {
      showToast('Primero elige el curso que quieres diagnosticar.', 'error');
      step = 2;
    }

    const currentScreen = document.querySelector('.screen.active');
    const nextScreen = document.getElementById(`e4-screen-${step}`);

    if (currentScreen && nextScreen && currentScreen !== nextScreen) {
      const forward = step > stateE4.currentStep;
      currentScreen.classList.remove('active');
      if (forward) currentScreen.classList.add('exit-left');

      setTimeout(() => currentScreen.classList.remove('exit-left'), 300);
      nextScreen.classList.add('active');
      const body = nextScreen.querySelector('.screen-body');
      if (body) body.scrollTop = 0;
    }

    if (step === 3) renderTopicsScreen();
    if (step === 4) renderQuizQuestion();
    if (step === 5) renderResultScreen();
    if (step === 6) renderDoneScreen();

    stateE4.currentStep = step;
    saveStateE4();
  }

  document.getElementById('btnE4Start').addEventListener('click', () => goToStepE4(2));

  document.querySelectorAll('[data-next]').forEach(btn => {
    btn.addEventListener('click', () => goToStepE4(parseInt(btn.getAttribute('data-next'), 10)));
  });

  document.querySelectorAll('[data-prev]').forEach(btn => {
    btn.addEventListener('click', () => goToStepE4(parseInt(btn.getAttribute('data-prev'), 10)));
  });

  document.getElementById('brandHomeBtn').addEventListener('click', () => {
    window.location.href = 'etapa1.html';
  });
  document.querySelectorAll('.step-node.nav-stage').forEach(node => {
    node.addEventListener('click', () => {
      window.location.href = node.getAttribute('data-href');
    });
  });
  document.getElementById('gestureHomeBtn').addEventListener('click', () => goToStepE4(1));

  // ==========================================================================
  // PANTALLA 2: SELECCIÓN DE CURSO(S)
  // ==========================================================================
  const diagListEl = document.getElementById('diagCoursesList');
  const diagCounterEl = document.getElementById('diagCounter');
  const diagHintEl = document.getElementById('diagCoursesHint');

  function renderCoursesE4() {
    diagListEl.innerHTML = '';
    if (!stage1.career) {
      diagHintEl.textContent = 'Primero completa la Etapa 1 para saber qué cursos llevas.';
    } else if (!(stage1.courses || []).length) {
      diagHintEl.textContent = `Aún no marcaste tus cursos en la Etapa 1; te mostramos los cursos de ${stage1.career}.`;
    } else if (!(stage1.courses || []).some(c => T && T.tieneEvaluacion(c))) {
      diagHintEl.textContent = `Los cursos que escribiste en "Otros" aún no tienen mini evaluación; elige entre los cursos de ${stage1.career}.`;
    }
    availableCourses.forEach(course => {
      const order = stateE4.selectedCourses.indexOf(course);
      const label = document.createElement('label');
      label.className = `checkbox-row ${order >= 0 ? 'checked' : ''}`;
      label.innerHTML = `
        <input type="checkbox" value="${course}" ${order >= 0 ? 'checked' : ''} />
        <span class="custom-checkbox"><i data-lucide="check"></i></span>
        <span class="checkbox-label">${course}${order === 0 ? ' · se evaluará' : order > 0 ? ` · ${order + 1}°` : ''}</span>`;
      const input = label.querySelector('input');
      input.addEventListener('change', () => {
        const prevMain = getActiveCourseName();
        if (input.checked) {
          if (stateE4.selectedCourses.length >= 3) {
            input.checked = false;
            showToast('Puedes elegir hasta 3 cursos.', 'error');
            return;
          }
          stateE4.selectedCourses.push(course);
        } else {
          stateE4.selectedCourses = stateE4.selectedCourses.filter(c => c !== course);
        }
        // Si cambió el curso que se evalúa, se reinician sus temas y respuestas
        if (getActiveCourseName() !== prevMain) {
          stateE4.difficultTopics = [];
          stateE4.quizAnswers = [null, null, null];
          stateE4.currentQuizIndex = 0;
        }
        saveStateE4();
        renderCoursesE4();
      });
      diagListEl.appendChild(label);
    });
    diagCounterEl.textContent = `${stateE4.selectedCourses.length}/3`;
    if (window.lucide) lucide.createIcons();
  }

  document.getElementById('btnNextE4_2').addEventListener('click', () => {
    if (!stage1.career) {
      showToast('Completa primero la Etapa 1 (perfil académico).', 'error');
      setTimeout(() => { window.location.href = 'etapa1.html'; }, 1200);
      return;
    }
    if (stateE4.selectedCourses.length === 0) {
      showToast('Selecciona al menos un curso para diagnosticar.', 'error');
      return;
    }
    goToStepE4(3);
  });

  // ==========================================================================
  // PANTALLA 3: TEMAS DIFÍCILES DEL CURSO (MÁXIMO 3)
  // ==========================================================================
  const topicsTitleEl = document.getElementById('topicsQuestionTitle');
  const topicsListEl = document.getElementById('difficultTopicsList');
  const topicsCounterEl = document.getElementById('topicsCounter');

  function renderTopicsScreen() {
    const courseName = getActiveCourseName();
    const courseData = getCourseData();

    topicsTitleEl.textContent = `¿Qué temas de ${courseName} te resultan más difíciles?`;
    stateE4.difficultTopics = stateE4.difficultTopics.filter(t => courseData.temas.includes(t));
    topicsListEl.innerHTML = '';

    courseData.temas.forEach(topic => {
      const isChecked = stateE4.difficultTopics.includes(topic);
      const label = document.createElement('label');
      label.className = `checkbox-row ${isChecked ? 'checked' : ''}`;
      label.innerHTML = `
        <input type="checkbox" value="${topic}" ${isChecked ? 'checked' : ''} />
        <span class="custom-checkbox"><i data-lucide="check"></i></span>
        <span class="checkbox-label">${topic}</span>
      `;

      const input = label.querySelector('input');
      input.addEventListener('change', () => {
        const checkedInputs = Array.from(topicsListEl.querySelectorAll('input:checked'));
        if (checkedInputs.length > 3) {
          input.checked = false;
          showToast('Puedes seleccionar hasta 3 temas difíciles.', 'error');
          return;
        }
        label.classList.toggle('checked', input.checked);
        stateE4.difficultTopics = checkedInputs.map(i => i.value);
        topicsCounterEl.textContent = `${stateE4.difficultTopics.length}/3`;
        saveStateE4();
      });

      topicsListEl.appendChild(label);
    });

    topicsCounterEl.textContent = `${stateE4.difficultTopics.length}/3`;
    if (window.lucide) lucide.createIcons();
  }

  document.getElementById('btnNextE4_3').addEventListener('click', () => {
    if (stateE4.difficultTopics.length === 0) {
      showToast('Selecciona al menos un tema que te resulte difícil.', 'error');
      return;
    }
    stateE4.currentQuizIndex = 0;
    goToStepE4(4);
  });

  // ==========================================================================
  // PANTALLA 4: MINI EVALUACIÓN INTERACTIVA (3 PREGUNTAS)
  // ==========================================================================
  const quizCourseBadge = document.getElementById('quizCourseBadge');
  const quizProgressText = document.getElementById('quizProgressText');
  const quizQuestionText = document.getElementById('quizQuestionText');
  const quizFormulaBox = document.getElementById('quizFormulaBox');
  const quizOptionsList = document.getElementById('quizOptionsList');

  function renderQuizQuestion() {
    const courseName = getActiveCourseName();
    const questions = getCourseData().preguntas;
    const idx = stateE4.currentQuizIndex;
    const currentQ = questions[idx];

    quizCourseBadge.textContent = `Mini evaluación: ${courseName}`;
    quizProgressText.textContent = `Pregunta ${idx + 1} de ${questions.length}`;
    quizQuestionText.textContent = currentQ.p;
    quizFormulaBox.textContent = currentQ.f;

    quizOptionsList.innerHTML = '';
    currentQ.o.forEach((optText, optIdx) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      const isSelected = stateE4.quizAnswers[idx] === optIdx;
      btn.className = `quiz-option-btn ${isSelected ? 'selected' : ''}`;
      btn.innerHTML = `
        <span class="quiz-radio-circle"></span>
        <span>${optText}</span>
      `;
      btn.addEventListener('click', () => {
        stateE4.quizAnswers[idx] = optIdx;
        saveStateE4();
        renderQuizQuestion();
      });
      quizOptionsList.appendChild(btn);
    });
  }

  document.getElementById('btnQuizPrev').addEventListener('click', () => {
    if (stateE4.currentQuizIndex > 0) {
      stateE4.currentQuizIndex--;
      saveStateE4();
      renderQuizQuestion();
    } else {
      goToStepE4(3);
    }
  });

  document.getElementById('btnQuizNext').addEventListener('click', () => {
    const idx = stateE4.currentQuizIndex;
    const questions = getCourseData().preguntas;

    if (stateE4.quizAnswers[idx] === null || stateE4.quizAnswers[idx] === undefined) {
      showToast('Selecciona una alternativa para continuar.', 'error');
      return;
    }

    if (idx < questions.length - 1) {
      stateE4.currentQuizIndex++;
      saveStateE4();
      renderQuizQuestion();
    } else {
      goToStepE4(5);
    }
  });

  // ==========================================================================
  // PANTALLA 5: RESULTADO EN EL CURSO
  // ==========================================================================
  function renderResultScreen() {
    const courseName = getActiveCourseName();
    const ev = T && courseName ? T.evaluar(courseName, stateE4.quizAnswers) : null;
    if (!ev) return;

    document.getElementById('resultCourseTitle').textContent =
      `Resultado en ${courseName}: ${ev.correctas} de ${ev.total} correctas`;
    document.getElementById('scoreProgressFill').style.width = `${ev.pct}%`;
    document.getElementById('scorePercentLabel').textContent = `${ev.pct}%`;

    // Fortalezas: temas que respondió bien y que no marcó como difíciles
    const strengths = ev.temasBien.filter(t => !stateE4.difficultTopics.includes(t));
    // Por reforzar: temas que marcó como difíciles + temas que falló en la mini evaluación
    const reinforce = stateE4.difficultTopics.slice();
    ev.temasMal.forEach(t => { if (!reinforce.includes(t)) reinforce.push(t); });

    document.getElementById('strengthsList').innerHTML = strengths.length
      ? strengths.map(x => `<li>${x}</li>`).join('')
      : '<li>Aún no identificamos fortalezas claras en este curso.</li>';
    document.getElementById('reinforceList').innerHTML = reinforce.length
      ? reinforce.map(t => `<li>${t}</li>`).join('')
      : '<li>¡Nada urgente! Mantén la práctica.</li>';
  }

  // ==========================================================================
  // PANTALLA 6: CIERRE ETAPA 4 (!LISTO!)
  // ==========================================================================
  function renderDoneScreen() {
    const courseName = getActiveCourseName();
    document.getElementById('doneCourseSubtitle').textContent =
      `Ya identificamos tus principales dificultades y tu nivel en ${courseName}.`;
  }

  document.getElementById('btnContinueStage5').addEventListener('click', () => {
    stateE4.stage4Completed = true;
    saveStateE4();
    showToast('¡Etapa 4 guardada! Listo para continuar a la Etapa 5.', 'success');
    setTimeout(() => { window.location.href = 'etapa5.html'; }, 900);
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
      goToStepE4(target);
    });
  });

  document.getElementById('resetE4Btn').addEventListener('click', () => {
    stateE4 = JSON.parse(JSON.stringify(defaultStateE4));
    saveStateE4();
    renderCoursesE4();
    drawerOverlay.classList.remove('open');
    goToStepE4(1);
    showToast('Etapa 4 reiniciada.', 'success');
  });

  // Sincronización inicial (las pantallas 3 a 6 se dibujan al entrar en ellas)
  renderCoursesE4();

  screens.forEach(s => s.classList.remove('active'));
  // Siempre empezar desde la primera pantalla, pregunta por pregunta
  stateE4.currentStep = 1;
  saveStateE4();
  document.getElementById('e4-screen-1').classList.add('active');
});