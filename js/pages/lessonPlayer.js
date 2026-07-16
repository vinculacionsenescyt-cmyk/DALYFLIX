// ============================================
// DALYFLIX Lesson Player Page
// ============================================

import Auth from '../auth.js';
import Router from '../router.js';
import SoundEngine from '../sound.js';
import { showToast, ICONS } from '../components/ui.js';
import {
  COURSES, getModulesByCourse, getLessonsByModule, getResourcesByLesson,
  isLessonCompleted, toggleLessonComplete, getCourseProgress, LESSONS, ENROLLMENTS
} from '../data/mockData.js';
import { getSupabaseClient, isSupabaseConfigured } from '../supabaseClient.js';

export default async function renderLessonPlayerPage(container, params) {
  if (!Auth.requireAuth()) return;

  const { courseId, lessonId } = params;
  const course = COURSES.find(c => c.id === courseId);
  const lesson = LESSONS.find(l => l.id === lessonId);
  if (!course || !lesson) {
    container.innerHTML = '<div style="padding:120px 40px"><h2>Lección no encontrada</h2></div>';
    return;
  }

  const user = Auth.getCurrentUser();
  
  // Mandatory Payment Barrier
  const isEnrolled = ENROLLMENTS.some(e => e.courseId === courseId && e.studentId === user.id);
  if (!isEnrolled) {
    showToast('Debes completar el simulador de pago para acceder a este curso.', 'warning');
    Router.navigate(`/pagos/${courseId}`);
    return;
  }

  const modules = getModulesByCourse(courseId);
  const allLessons = modules.flatMap(m => getLessonsByModule(m.id));
  const currentIndex = allLessons.findIndex(l => l.id === lessonId);
  const nextLesson = currentIndex < allLessons.length - 1 ? allLessons[currentIndex + 1] : null;
  const progress = getCourseProgress(courseId, user.id);
  const resources = getResourcesByLesson(lessonId);
  const videoResource = resources.find(r => r.type === 'video');
  const completed = isLessonCompleted(lessonId, user.id);

  // Get YouTube embed URL
  let embedUrl = '';
  if (videoResource) {
    const match = videoResource.externalUrl.match(/(?:v=|youtu\.be\/)([^&?]+)/);
    if (match) embedUrl = `https://www.youtube.com/embed/${match[1]}?rel=0&modestbranding=1`;
  }

  container.innerHTML = `
    <style>
    @keyframes shake {
      0%, 100% { transform: translateX(0); }
      25% { transform: translateX(-6px); }
      75% { transform: translateX(6px); }
    }
    .resource-link.opened {
      background: rgba(46,204,113,0.05) !important;
      border-color: rgba(46,204,113,0.2) !important;
    }
    </style>
    <div class="player-page">
      <!-- Player Header -->
      <div class="player-header">
        <button class="player-back-btn" id="player-back-btn">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="15 18 9 12 15 6"/></svg>
        </button>
        <div class="player-course-info">
          <div class="player-course-label">${course.level}</div>
          <div class="player-course-title">${course.title}</div>
        </div>
        <button class="btn btn-outline btn-sm" id="report-btn">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 15s1-1 4-1 5 2 8 2 4-1 4-1V3s-1 1-4 1-5-2-8-2-4 1-4 1z"/><line x1="4" y1="22" x2="4" y2="15"/></svg>
          Reportar Problema
        </button>
      </div>

      <!-- Main Content -->
      <div class="player-layout" style="padding-top:var(--navbar-height)">
        <div class="player-main">
          <!-- Video -->
          <div class="player-video-container">
            ${embedUrl ? `
              <iframe src="${embedUrl}" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowfullscreen title="${lesson.title}"></iframe>
            ` : `
              <div class="player-video-placeholder" style="background-image: url('${course.coverImage}')">
                <div class="player-play-btn">
                  ${ICONS.play}
                </div>
              </div>
            `}
          </div>

          <!-- Lesson Info -->
          <div class="player-lesson-content">
            <h1 class="player-lesson-title">${lesson.order}. ${lesson.title}</h1>
            <p class="player-lesson-desc">${lesson.description}</p>

            <div style="display:flex; gap:var(--space-md); align-items:center; margin-bottom:var(--space-xl)">
              <button class="btn ${completed ? 'btn-primary' : 'btn-outline'}" id="mark-complete-btn">
                ${completed ? ICONS.checkCircle : ICONS.playCircle}
                ${completed ? 'Completada' : 'Marcar como completada'}
              </button>
            </div>

            ${resources.length > 0 ? `
              <hr style="border-color:var(--border-subtle); margin-bottom:var(--space-xl)">
              <h3 style="display:flex; align-items:center; gap:var(--space-sm); color:var(--accent-red); margin-bottom:var(--space-lg)">
                ${ICONS.doc} Recursos de la Lección
              </h3>
              <div style="display:grid; grid-template-columns: repeat(auto-fill, minmax(220px, 1fr)); gap:var(--space-md)">
                ${resources.filter(r => r.status !== 'borrador' && r.type !== 'quiz').map(r => {
                  const iconClass = `resource-icon-${r.type}`;
                  const typeLabels = { pdf: 'PDF', doc: 'Documento', slides: 'Presentación', sheet: 'Hoja de Cálculo', video: 'Video', image: 'Imagen', link: 'Enlace', drive: 'Google Drive' };
                  const openedList = JSON.parse(localStorage.getItem('dalyflix_opened_resources') || '[]');
                  const isOpened = openedList.includes(r.id);
                  
                  let actionBtn = 'Abrir recurso';
                  let icon = ICONS.doc;
                  if (r.type === 'pdf') { actionBtn = 'Ver PDF'; }
                  else if (r.type === 'video') { actionBtn = 'Ver Video'; icon = ICONS.video || ICONS.playCircle; }
                  else if (r.type === 'doc') { actionBtn = 'Abrir documento'; }
                  else if (r.type === 'slides') { actionBtn = 'Ver presentación'; }
                  else if (r.type === 'image') { actionBtn = 'Ver Imagen'; icon = ICONS.doc; }
                  else if (r.type === 'link') { actionBtn = 'Abrir enlace'; }
                  else if (r.type === 'drive') { actionBtn = 'Abrir recurso'; icon = ICONS.doc; }

                  let thumbHtml = '';
                  if (r.type === 'video') {
                    let thumbUrl = r.thumbnailUrl || 'assets/images/course_thumb_lighting.png';
                    const ytMatch = r.externalUrl.match(/(?:v=|youtu\.be\/)([^&?]+)/);
                    if (ytMatch) thumbUrl = `https://img.youtube.com/vi/${ytMatch[1]}/mqdefault.jpg`;
                    thumbHtml = `<div style="width:100%; height:120px; background:url('${thumbUrl}') center/cover; position:relative; border-radius:var(--radius-md) var(--radius-md) 0 0">
                      <div style="position:absolute; top:50%; left:50%; transform:translate(-50%, -50%); background:rgba(0,0,0,0.6); border-radius:50%; padding:8px; color:white">${ICONS.playCircle || '▶'}</div>
                    </div>`;
                  } else if (r.type === 'image') {
                    thumbHtml = `<div style="width:100%; height:120px; background:url('${r.externalUrl}') center/cover; position:relative; border-radius:var(--radius-md) var(--radius-md) 0 0"></div>`;
                  }

                  return `
                    <a href="${r.externalUrl}" target="_blank" class="resource-item resource-link ${isOpened ? 'opened' : ''}" data-resource-id="${r.id}" style="text-decoration:none; display:flex; flex-direction:column; position:relative; padding:0; overflow:hidden; border:1px solid var(--border-subtle); border-radius:var(--radius-md); background:var(--bg-surface)">
                      ${thumbHtml}
                      <div style="padding:var(--space-sm); display:flex; gap:var(--space-sm); flex:1; flex-direction:column">
                        <div style="display:flex; gap:var(--space-sm); align-items:flex-start;">
                          ${!thumbHtml ? `<div class="resource-icon ${iconClass}" style="flex-shrink:0">${icon}</div>` : ''}
                          <div class="resource-info" style="flex:1">
                            <div class="resource-name" style="font-weight:600; display:flex; align-items:center; gap:6px; font-size:var(--fs-sm)">
                              ${r.title}
                            </div>
                            <div class="resource-meta" style="font-size:var(--fs-xs); color:var(--text-muted); margin-top:2px">${typeLabels[r.type] || r.type}${r.size ? ' · ' + r.size : ''}</div>
                          </div>
                        </div>
                        ${r.description ? `<p style="font-size:var(--fs-xs); color:var(--text-secondary); margin:4px 0">${r.description}</p>` : ''}
                        <div style="display:flex; justify-content:space-between; align-items:center; margin-top:auto; padding-top:8px">
                          <button class="btn btn-outline btn-sm" style="font-size:0.7rem; padding:4px 8px; pointer-events:none">${actionBtn}</button>
                          ${isOpened ? `<span class="opened-badge" style="font-size:9px; background:rgba(46,204,113,0.15); color:#2ecc71; padding:2px 6px; border-radius:10px; font-weight:700">✓ VISTO</span>` : ''}
                        </div>
                      </div>
                    </a>
                  `;
                }).join('')}
              </div>
            ` : ''}

            <!-- QUIZ CONTAINER -->
            <div id="quiz-container" style="margin-top:var(--space-xl); display:none; background:var(--bg-surface); padding:var(--space-lg); border-radius:var(--radius-lg); border:1px solid var(--border-subtle)">
               <h2 style="color:var(--text-primary); margin-bottom:var(--space-md)">Evaluación Final</h2>
               <div id="quiz-loading">Cargando preguntas...</div>
               <form id="quiz-form" style="display:none;"></form>
               <div id="quiz-results" style="display:none; margin-top:var(--space-lg); padding:var(--space-md); border-radius:var(--radius-md);"></div>
            </div>

          </div>
        </div>

        <!-- Sidebar -->
        <div class="player-sidebar">
          <div class="player-sidebar-header">
            <h3 class="player-sidebar-title">Contenido del Curso</h3>
            <div class="player-sidebar-progress">
              <div class="progress-bar">
                <div class="progress-bar-fill" style="width:${progress.percentage}%"></div>
              </div>
              <p class="player-sidebar-progress-text">${progress.percentage}% Completado (${progress.completed}/${progress.total} Lecciones)</p>
            </div>
          </div>

          <div style="overflow-y:auto; flex:1">
            ${modules.map((mod, idx) => {
              const modLessons = getLessonsByModule(mod.id);
              const isCurrentModule = modLessons.some(l => l.id === lessonId);
              return `
                <div class="accordion-item ${isCurrentModule ? 'open' : ''}" data-accordion>
                  <div class="accordion-header" data-accordion-toggle style="padding:var(--space-sm) var(--space-md)">
                    <div class="accordion-header-left">
                      <div>
                        <div style="font-size:var(--fs-xs); color:var(--text-muted); text-transform:uppercase">Módulo ${idx + 1}</div>
                        <div style="font-size:var(--fs-sm); font-weight:var(--fw-semibold)">${mod.title}</div>
                      </div>
                    </div>
                    <span class="accordion-chevron">${isCurrentModule ? ICONS.chevronUp : ICONS.chevronDown}</span>
                  </div>
                  <div class="accordion-body" ${isCurrentModule ? 'style="max-height:1000px"' : ''}>
                    <div class="accordion-content" style="padding:0">
                      ${modLessons.map(l => {
                        const isActive = l.id === lessonId;
                        const isComp = isLessonCompleted(l.id, user.id);
                        return `
                          <div class="lesson-item ${isActive ? 'active' : ''} ${isComp ? 'completed' : ''}" 
                               data-sidebar-lesson="${l.id}" data-course="${courseId}">
                            <span class="lesson-status">
                              ${isComp ? ICONS.checkCircle : (isActive ? `<span style="color:var(--accent-red)">${ICONS.playCircle}</span>` : ICONS.playCircle)}
                            </span>
                            <div class="lesson-info">
                              <div class="lesson-title" style="font-size:var(--fs-xs)">${l.order}. ${l.title}</div>
                              <div class="lesson-meta">${ICONS.clock} ${l.duration}</div>
                            </div>
                          </div>
                        `;
                      }).join('')}
                    </div>
                  </div>
                </div>
              `;
            }).join('')}
          </div>

          ${nextLesson ? `
            <button class="btn btn-primary player-next-btn" id="next-lesson-btn" data-next="${nextLesson.id}">
              Siguiente lección ${ICONS.arrowRight}
            </button>
          ` : `
            <button class="btn btn-primary player-next-btn" id="finish-course-btn">
              Finalizar Curso ${ICONS.check}
            </button>
          `}
        </div>
      </div>
    </div>
  `;

  // Back button
  document.getElementById('player-back-btn')?.addEventListener('click', () => {
    SoundEngine.playClick();
    Router.navigate(`/course/${courseId}`);
  });

  // Track resource clicks
  document.querySelectorAll('.resource-link').forEach(link => {
    link.addEventListener('click', () => {
      const resId = link.dataset.resourceId;
      let openedList = JSON.parse(localStorage.getItem('dalyflix_opened_resources') || '[]');
      if (!openedList.includes(resId)) {
        openedList.push(resId);
        localStorage.setItem('dalyflix_opened_resources', JSON.stringify(openedList));
        
        SoundEngine.playToggle();
        link.classList.add('opened');
        
        const nameEl = link.querySelector('.resource-name');
        if (nameEl && !nameEl.querySelector('.opened-badge')) {
          const badge = document.createElement('span');
          badge.className = 'opened-badge';
          badge.style.cssText = "font-size:9px; background:rgba(46,204,113,0.15); color:#2ecc71; padding:2px 6px; border-radius:10px; font-weight:700; margin-left:6px;";
          badge.textContent = '✓ VISTO';
          nameEl.appendChild(badge);
        }
      }
    });
  });

  // Mark complete
  document.getElementById('mark-complete-btn')?.addEventListener('click', () => {
    // ── PREREQUISITE CHECK: REQUIRE ALL LESSON RESOURCES TO BE OPENED ──
    const openedList = JSON.parse(localStorage.getItem('dalyflix_opened_resources') || '[]');
    const missingResources = resources.filter(r => !openedList.includes(r.id));

    if (missingResources.length > 0) {
      SoundEngine.playError();
      showToast(`⚠️ Debes abrir todos los recursos (${missingResources.length} pendientes) antes de completar la lección.`, 'warning', 'Prerrequisitos Pendientes');
      
      document.querySelectorAll('.resource-link').forEach(link => {
        if (!openedList.includes(link.dataset.resourceId)) {
          link.style.border = '1px solid var(--accent-red)';
          link.style.animation = 'shake 0.5s';
          setTimeout(() => {
            link.style.animation = '';
          }, 500);
        }
      });
      return;
    }

    toggleLessonComplete(lessonId, user.id);
    const nowCompleted = isLessonCompleted(lessonId, user.id);
    if (nowCompleted) {
      showToast('¡Lección completada!', 'success');
    } else {
      showToast('Lección marcada como pendiente.', 'info');
    }
    Router.navigate(`/lesson/${courseId}/${lessonId}`);
  });

  // Next lesson
  document.getElementById('next-lesson-btn')?.addEventListener('click', () => {
    SoundEngine.playClick();
    const nextId = document.getElementById('next-lesson-btn').dataset.next;
    Router.navigate(`/lesson/${courseId}/${nextId}`);
  });

  // Finish course
  document.getElementById('finish-course-btn')?.addEventListener('click', () => {
    // Check if the last lesson itself is completed
    const openedList = JSON.parse(localStorage.getItem('dalyflix_opened_resources') || '[]');
    const missingResources = resources.filter(r => !openedList.includes(r.id));

    if (missingResources.length > 0) {
      SoundEngine.playError();
      showToast(`⚠️ Debes abrir todos los recursos (${missingResources.length} pendientes) antes de finalizar el curso.`, 'warning', 'Prerrequisitos Pendientes');
      
      document.querySelectorAll('.resource-link').forEach(link => {
        if (!openedList.includes(link.dataset.resourceId)) {
          link.style.border = '1px solid var(--accent-red)';
          link.style.animation = 'shake 0.5s';
          setTimeout(() => {
            link.style.animation = '';
          }, 500);
        }
      });
      return;
    }

    if (!completed) {
      toggleLessonComplete(lessonId, user.id);
    }
    
    if (window.neuroManager) window.neuroManager.markModuleComplete(lessonId);

    SoundEngine.playAchievement();
    showToast('¡Felicidades! Has completado el curso con éxito.', 'success', '🎓 Curso Completado');
    setTimeout(() => Router.navigate(`/course/${courseId}`), 2000);
  });

  // Sidebar lesson navigation
  document.querySelectorAll('[data-sidebar-lesson]').forEach(item => {
    item.addEventListener('click', () => {
      SoundEngine.playClick();
      Router.navigate(`/lesson/${courseId}/${item.dataset.sidebarLesson}`);
    });
  });

  // Accordion
  document.querySelectorAll('[data-accordion-toggle]').forEach(toggle => {
    toggle.addEventListener('click', () => {
      SoundEngine.playToggle();
      const item = toggle.closest('[data-accordion]');
      item.classList.toggle('open');
      const body = item.querySelector('.accordion-body');
      const chevron = item.querySelector('.accordion-chevron');
      if (item.classList.contains('open')) {
        body.style.maxHeight = '1000px';
        chevron.innerHTML = ICONS.chevronUp;
      } else {
        body.style.maxHeight = '0';
        chevron.innerHTML = ICONS.chevronDown;
      }
    });
  });

  // Report
  document.getElementById('report-btn')?.addEventListener('click', () => {
    SoundEngine.playClick();
    showToast('Reporte enviado. ¡Gracias!', 'info');
  });

  // ============================================
  // Quiz Player Logic
  // ============================================
  const quizResource = resources.find(r => r.type === 'quiz');
  if (quizResource) {
    const qContainer = document.getElementById('quiz-container');
    const qLoading = document.getElementById('quiz-loading');
    const qForm = document.getElementById('quiz-form');
    const qResults = document.getElementById('quiz-results');
    
    qContainer.style.display = 'block';
    
    let quizData = [];
    
    // Fetch quiz json
    fetch(quizResource.externalUrl)
      .then(res => res.json())
      .then(quiz => {
        let questions = Array.isArray(quiz) ? quiz : (quiz.questions || []);
        // Normalize the format internally
        questions = questions.map(q => ({
          question: q.question || q.pregunta || q.q || '',
          options: q.options || q.opciones || q.opts || [],
          answer: q.answer !== undefined ? q.answer : (q.respuesta_correcta !== undefined ? q.respuesta_correcta : (q.ans !== undefined ? q.ans : 0)),
          explanation: q.explanation || q.explicacion || ''
        }));
        // Shuffle and pick 20
        quizData = questions.sort(() => 0.5 - Math.random()).slice(0, 20);
        qLoading.style.display = 'none';
        renderQuizForm();
      })
      .catch(err => {
        console.error(err);
        qLoading.innerHTML = '<span style="color:red">Error al cargar la evaluación. Verifique su conexión a Supabase/Red.</span>';
      });
      
    function renderQuizForm() {
      qForm.innerHTML = quizData.map((q, i) => `
        <div class="quiz-question" style="margin-bottom:var(--space-lg); padding-bottom:var(--space-md); border-bottom:1px solid var(--border-subtle)">
          <p style="font-weight:600; margin-bottom:var(--space-sm)">${i+1}. ${q.question}</p>
          <div style="display:flex; flex-direction:column; gap:8px">
            ${q.options.map((opt, optIdx) => `
              <label style="display:flex; align-items:center; gap:8px; cursor:pointer">
                <input type="radio" name="q${i}" value="${optIdx}" required>
                ${opt}
              </label>
            `).join('')}
          </div>
          <div class="quiz-feedback" id="feedback-q${i}" style="display:none; margin-top:8px; padding:8px; border-radius:4px; font-size:var(--fs-sm)"></div>
        </div>
      `).join('') + `
        <button type="submit" class="btn btn-primary" style="margin-top:var(--space-md); width:100%">Enviar Evaluación</button>
      `;
      qForm.style.display = 'block';
      qResults.style.display = 'none';
    }

    qForm.addEventListener('submit', (e) => {
      e.preventDefault();
      
      const formData = new FormData(qForm);
      let score = 0;
      
      quizData.forEach((q, i) => {
        const userAnswer = parseInt(formData.get(`q${i}`));
        const feedbackEl = document.getElementById(`feedback-q${i}`);
        
        feedbackEl.style.display = 'block';
        if (userAnswer === q.answer) {
          score++;
          feedbackEl.style.backgroundColor = 'rgba(46,204,113,0.1)';
          feedbackEl.style.color = '#27ae60';
          feedbackEl.innerHTML = `<strong>¡Correcto!</strong> ${q.explanation}`;
        } else {
          feedbackEl.style.backgroundColor = 'rgba(231,76,60,0.1)';
          feedbackEl.style.color = '#c0392b';
          feedbackEl.innerHTML = `<strong>Incorrecto.</strong> ${q.explanation}`;
        }
      });
      
      const finalScore = (score / quizData.length) * 100;
      
      qResults.style.display = 'block';
      if (finalScore >= 70) {
        
        // Supabase pre-check as required
        if (isSupabaseConfigured()) {
            const supabase = getSupabaseClient();
            if (!supabase) {
                showToast('Error de conexión a la base de datos Supabase. No se puede guardar tu calificación.', 'error');
                return;
            }
        } else {
             // If completely not configured, we might allow local dev, but the prompt says "Si Supabase no está disponible, mostrar el error y no simular una aprobación".
             // We assume isSupabaseConfigured() being false means not available.
             showToast('Supabase no está configurado o disponible. No se puede registrar la aprobación.', 'error');
             return;
        }

        qResults.style.backgroundColor = 'rgba(46,204,113,0.1)';
        qResults.style.border = '1px solid #2ecc71';
        qResults.innerHTML = `
          <h3 style="color:#27ae60; margin-bottom:8px">¡Evaluación Aprobada! (${finalScore.toFixed(0)}/100)</h3>
          <p>Has superado el puntaje mínimo de 70. La lección se ha marcado como completada automáticamente.</p>
        `;
        SoundEngine.playAchievement();
        
        // Auto mark complete if not already
        if (!isLessonCompleted(lessonId, user.id)) {
            toggleLessonComplete(lessonId, user.id);
            // Add quiz resource to openedList to satisfy finish-course-btn logic
            let openedList = JSON.parse(localStorage.getItem('dalyflix_opened_resources') || '[]');
            if (!openedList.includes(quizResource.id)) {
                openedList.push(quizResource.id);
                localStorage.setItem('dalyflix_opened_resources', JSON.stringify(openedList));
            }
            // Update UI sidebar
            const activeItem = document.querySelector(`.lesson-item[data-sidebar-lesson="${lessonId}"]`);
            if(activeItem) {
              activeItem.classList.add('completed');
              activeItem.querySelector('.lesson-status').innerHTML = ICONS.checkCircle;
            }
            document.getElementById('mark-complete-btn').className = 'btn btn-primary';
            document.getElementById('mark-complete-btn').innerHTML = `${ICONS.checkCircle} Completada`;
            
            // Check if course is fully complete now, reload sidebar progress
            const prog = getCourseProgress(courseId, user.id);
            document.querySelector('.progress-bar-fill').style.width = `${prog.percentage}%`;
            document.querySelector('.player-sidebar-progress-text').textContent = `${prog.percentage}% Completado (${prog.completed}/${prog.total} Lecciones)`;
        }
        qForm.querySelector('button[type="submit"]').style.display = 'none'; // hide submit
      } else {
        qResults.style.backgroundColor = 'rgba(231,76,60,0.1)';
        qResults.style.border = '1px solid #e74c3c';
        qResults.innerHTML = `
          <h3 style="color:#c0392b; margin-bottom:8px">No Aprobado (${finalScore.toFixed(0)}/100)</h3>
          <p>Debes obtener al menos 70/100 para aprobar. Por favor, repasa el material e inténtalo de nuevo.</p>
          <button id="retry-quiz-btn" class="btn btn-outline" style="margin-top:12px">Reintentar Evaluación</button>
        `;
        SoundEngine.playError();
        
        document.getElementById('retry-quiz-btn').addEventListener('click', () => {
          // Shuffle again
          quizData = quizData.sort(() => 0.5 - Math.random());
          renderQuizForm();
        });
      }
      
      // Auto-scroll to results
      qResults.scrollIntoView({ behavior: 'smooth', block: 'center' });
    });
  }

}
