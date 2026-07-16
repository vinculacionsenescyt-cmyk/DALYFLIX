// ============================================
// DALYFLIX Course Editor Page (Docente Portal)
// ============================================

import Auth from '../auth.js';
import Router from '../router.js';
import SoundEngine from '../sound.js';
import Store from '../store.js';
import { renderNavbar, initNavbar } from '../components/navbar.js';
import { renderFooter, showToast, showModal, ICONS } from '../components/ui.js';
import { 
  COURSES, 
  CATEGORIES, 
  MODULES, 
  LESSONS, 
  RESOURCES, 
  ENROLLMENTS, 
  USERS,
  getCoursesByDocente, 
  getModulesByCourse, 
  getLessonsByModule, 
  getResourcesByLesson,
  getCourseProgress,
  saveCourse, 
  deleteCourse 
} from '../data/mockData.js';

export default async function renderCourseEditorPage(container) {
  if (!Auth.requireAuth()) return;
  const user = Auth.getCurrentUser();
  if (!Auth.isDocente() && !Auth.isAdmin()) {
    showToast('Acceso restringido a docentes.', 'error');
    Router.navigate('/home');
    return;
  }

  // Active state
  let activeTab = 'cursos'; // 'cursos' | 'progreso' | 'stepper'
  let selectedCourseForProgress = '';
  
  // Stepper state
  let currentStep = 1;
  let editingCourseId = null; // null if creating, ID if editing
  let courseData = {
    id: '',
    title: '',
    description: '',
    categoryId: CATEGORIES[0]?.id || '',
    level: 'Principiante',
    coverImage: 'assets/images/hero_banner_main.png',
    status: 'publicado',
    objectives: [],
    modules: []
  };

  function render() {
    container.innerHTML = `
      ${renderNavbar()}
      <div class="editor-page page-container">
        <div class="content-wrapper">
          
          ${activeTab !== 'stepper' ? renderDocenteTabs() : ''}
          
          <div id="portal-content">
            ${renderActiveSection()}
          </div>

        </div>
        ${renderFooter()}
      </div>
    `;

    initNavbar();
    initPortalEvents();
  }

  function renderDocenteTabs() {
    return `
      <div class="docente-tabs">
        <div class="docente-tab ${activeTab === 'cursos' ? 'active' : ''}" data-tab="cursos">
          📚 Mis Cursos y Gestión
        </div>
        <div class="docente-tab ${activeTab === 'progreso' ? 'active' : ''}" data-tab="progreso">
          📊 Control de Progreso Alumnos
        </div>
      </div>
    `;
  }

  function renderActiveSection() {
    if (activeTab === 'cursos') return renderCursosSection();
    if (activeTab === 'progreso') return renderProgresoSection();
    if (activeTab === 'stepper') return renderStepperSection();
    return '';
  }

  function renderCursosSection() {
    const docenteCourses = getCoursesByDocente(user.id);
    const totalCourses = docenteCourses.length;
    
    // Calculate total enrolled students
    const totalStudents = docenteCourses.reduce((sum, c) => {
      const enrolls = ENROLLMENTS.filter(e => e.courseId === c.id).length;
      return sum + enrolls;
    }, 0);

    const averageRating = totalCourses > 0 
      ? (docenteCourses.reduce((sum, c) => sum + Number(c.rating), 0) / totalCourses).toFixed(1)
      : '0.0';

    return `
      <div class="analytics-grid">
        <div class="analytics-card">
          <div class="analytics-value">${totalCourses}</div>
          <div class="analytics-label">Cursos Impartidos</div>
        </div>
        <div class="analytics-card">
          <div class="analytics-value">${totalStudents}</div>
          <div class="analytics-label">Estudiantes Totales</div>
        </div>
        <div class="analytics-card">
          <div class="analytics-value">★ ${averageRating}</div>
          <div class="analytics-label">Calificación Promedio</div>
        </div>
        <div class="analytics-card">
          <div class="analytics-value" style="color:var(--success)">88%</div>
          <div class="analytics-label">Salud del Contenido</div>
        </div>
      </div>

      <div class="editor-header">
        <h2 class="editor-title" style="margin-bottom:0">Mis Cursos Activos</h2>
        <button class="btn btn-primary" id="create-course-btn">${ICONS.plus} Crear Nuevo Curso</button>
      </div>

      ${docenteCourses.length === 0 ? `
        <div class="card card-body" style="text-align:center; padding:var(--space-3xl)">
          <div style="font-size:3rem; margin-bottom:var(--space-md)">🎓</div>
          <h3>Aún no has creado ningún curso</h3>
          <p style="color:var(--text-muted); margin-bottom:var(--space-lg)">¡Empieza a compartir tu conocimiento y crea tu primer curso cinematográfico ahora!</p>
          <button class="btn btn-primary btn-lg" id="create-course-btn-empty">Crear Primer Curso</button>
        </div>
      ` : `
        <div class="grid-auto">
          ${docenteCourses.map(c => {
            const countEnrolled = ENROLLMENTS.filter(e => e.courseId === c.id).length;
            const categoryName = CATEGORIES.find(cat => cat.id === c.categoryId)?.name || 'Sin Categoría';
            return `
              <div class="card course-editor-card" style="position:relative">
                <img src="${c.coverImage}" alt="${c.title}" style="width:100%; aspect-ratio:16/9; object-fit:cover" />
                <div class="card-body">
                  <div style="display:flex; justify-content:space-between; margin-bottom:var(--space-xs)">
                    <span class="badge badge-outline" style="font-size:0.65rem">${categoryName}</span>
                    <span class="badge ${c.status === 'publicado' ? 'badge-green' : 'badge-yellow'}" style="text-transform:capitalize; font-size:0.65rem">${c.status}</span>
                  </div>
                  <h4 class="card-title" style="font-size:var(--fs-base); margin-bottom:var(--space-sm); min-height:42px">${c.title}</h4>
                  <div style="display:flex; justify-content:space-between; align-items:center; font-size:var(--fs-xs); color:var(--text-muted); margin-bottom:var(--space-md)">
                    <span>👥 ${countEnrolled} alumnos</span>
                    <span>⏱ ${c.duration}</span>
                  </div>
                  
                  <div style="display:grid; grid-template-columns: 1fr 1fr; gap:var(--space-sm)">
                    <button class="btn btn-secondary btn-sm edit-course-btn" data-id="${c.id}">${ICONS.edit || '✏️'} Editar</button>
                    <button class="btn btn-secondary btn-sm view-progress-btn" data-id="${c.id}">${ICONS.chart || '📊'} Alumnos</button>
                  </div>
                  
                  <button class="btn btn-ghost btn-sm delete-course-btn" data-id="${c.id}" style="width:100%; color:var(--accent-red); margin-top:var(--space-xs); font-size:var(--fs-xs)">
                    ${ICONS.trash || '🗑️'} Eliminar Curso
                  </button>
                </div>
              </div>
            `;
          }).join('')}
        </div>
      `}
    `;
  }

  function renderProgresoSection() {
    const docenteCourses = getCoursesByDocente(user.id);
    
    if (docenteCourses.length === 0) {
      return `
        <div class="card card-body" style="text-align:center; padding:var(--space-3xl)">
          <h3>No hay cursos disponibles para seguimiento</h3>
          <p style="color:var(--text-muted)">Crea un curso primero para poder ver el progreso de tus alumnos.</p>
        </div>
      `;
    }

    if (!selectedCourseForProgress && docenteCourses[0]) {
      selectedCourseForProgress = docenteCourses[0].id;
    }

    const course = docenteCourses.find(c => c.id === selectedCourseForProgress);
    const courseEnrolled = ENROLLMENTS.filter(e => e.courseId === selectedCourseForProgress);

    return `
      <div class="student-progress-select">
        <label style="font-weight:600">Seleccionar Curso:</label>
        <select class="form-select" id="progress-course-select" style="max-width:400px; margin-left:var(--space-md)">
          ${docenteCourses.map(c => `
            <option value="${c.id}" ${c.id === selectedCourseForProgress ? 'selected' : ''}>${c.title}</option>
          `).join('')}
        </select>
      </div>

      <h3 style="margin-bottom:var(--space-md)">Alumnos Matriculados en: <span style="color:var(--accent-red)">${course ? course.title : ''}</span></h3>

      ${courseEnrolled.length === 0 ? `
        <div class="card card-body" style="text-align:center; padding:var(--space-2xl)">
          <div style="font-size:2rem; margin-bottom:var(--space-sm)">👥</div>
          <p style="color:var(--text-muted)">Aún no hay alumnos inscritos en este curso.</p>
        </div>
      ` : `
        <div class="card" style="overflow-x:auto">
          <table class="data-table">
            <thead>
              <tr>
                <th>Estudiante</th>
                <th>Email</th>
                <th>Fecha Inscripción</th>
                <th>Progreso</th>
                <th>Estado</th>
              </tr>
            </thead>
            <tbody>
              ${courseEnrolled.map(enroll => {
                const student = USERS.find(u => u.id === enroll.studentId) || { name: 'Alumno', email: enroll.studentId, avatar: 'assets/images/avatar_estudiante.png' };
                const progressObj = getCourseProgress(selectedCourseForProgress, enroll.studentId);
                const isCompleted = progressObj.percentage === 100;
                
                return `
                  <tr>
                    <td style="display:flex; align-items:center; gap:var(--space-sm)">
                      <img src="${student.avatar}" style="width:32px; height:32px; border-radius:50%; object-fit:cover" />
                      <span style="color:var(--text-primary); font-weight:600">${student.name}</span>
                    </td>
                    <td>${student.email}</td>
                    <td>${enroll.date || '—'}</td>
                    <td style="width:250px">
                      <div style="display:flex; justify-content:space-between; font-size:var(--fs-xs); margin-bottom:4px">
                        <span><strong>${progressObj.percentage}%</strong></span>
                        <span style="color:var(--text-muted)">${progressObj.completed}/${progressObj.total} lecc.</span>
                      </div>
                      <div class="progress-bar" style="height:6px">
                        <div class="progress-bar-fill" style="width:${progressObj.percentage}%"></div>
                      </div>
                    </td>
                    <td>
                      <span class="badge ${isCompleted ? 'badge-green' : 'badge-yellow'}">
                        ${isCompleted ? 'Finalizado' : 'En Curso'}
                      </span>
                    </td>
                  </tr>
                `;
              }).join('')}
            </tbody>
          </table>
        </div>
      `}
    `;
  }

  function renderStepperSection() {
    const isEditing = !!editingCourseId;
    return `
      <div class="editor-header">
        <h1 class="editor-title">${isEditing ? '✏️ Editar Curso' : '✨ Crear Nuevo Curso'}</h1>
        <div class="editor-actions">
          <button class="btn btn-secondary" id="exit-editor-btn">Salir sin Guardar</button>
          <button class="btn btn-primary" id="publish-btn">${ICONS.play} Guardar Cambios</button>
        </div>
      </div>

      <!-- Stepper -->
      <div class="stepper">
        <div class="stepper-step ${currentStep === 1 ? 'active' : ''} ${currentStep > 1 ? 'completed' : ''}" data-step="1">
          <span class="stepper-number">1</span>
          <span>Info Básica</span>
        </div>
        <div class="stepper-line"></div>
        <div class="stepper-step ${currentStep === 2 ? 'active' : ''} ${currentStep > 2 ? 'completed' : ''}" data-step="2">
          <span class="stepper-number">2</span>
          <span>Currículo</span>
        </div>
        <div class="stepper-line"></div>
        <div class="stepper-step ${currentStep === 3 ? 'active' : ''}" data-step="3">
          <span class="stepper-number">3</span>
          <span>Objetivos</span>
        </div>
      </div>

      <div class="layout-sidebar">
        <!-- Left: Form -->
        <div style="flex:1">
          
          <!-- Step 1: Info Básica -->
          <div id="step-1" class="editor-step" style="display:${currentStep === 1 ? 'block' : 'none'}">
            <div class="editor-form">
              <div class="form-group">
                <label class="form-label">Título del Curso</label>
                <input type="text" class="form-input" id="course-title" placeholder="ej. Masterclass de Iluminación" value="${courseData.title}" />
              </div>
              <div class="form-group">
                <label class="form-label">Descripción</label>
                <textarea class="form-textarea" id="course-desc" placeholder="Escribe la descripción del curso..." rows="5">${courseData.description}</textarea>
              </div>
              <div style="display:grid; grid-template-columns:1fr 1fr; gap:var(--space-lg)">
                <div class="form-group">
                  <label class="form-label">Categoría</label>
                  <select class="form-select" id="course-category">
                    ${CATEGORIES.map(c => `
                      <option value="${c.id}" ${courseData.categoryId === c.id ? 'selected' : ''}>${c.name}</option>
                    `).join('')}
                  </select>
                </div>
                <div class="form-group">
                  <label class="form-label">Nivel</label>
                  <select class="form-select" id="course-level">
                    <option ${courseData.level === 'Principiante' ? 'selected' : ''}>Principiante</option>
                    <option ${courseData.level === 'Intermedio' ? 'selected' : ''}>Intermedio</option>
                    <option ${courseData.level === 'Avanzado' ? 'selected' : ''}>Avanzado</option>
                  </select>
                </div>
              </div>
              <div class="form-group">
                <label class="form-label">Imagen de Portada (Enlace o Path)</label>
                <input type="text" class="form-input" id="course-cover" placeholder="assets/images/..." value="${courseData.coverImage}" />
              </div>
            </div>
          </div>

          <!-- Step 2: CurrículoBuilder -->
          <div id="step-2" class="editor-step" style="display:${currentStep === 2 ? 'block' : 'none'}">
            <div id="curriculum-container">
              ${renderCurriculumBuilder()}
            </div>
          </div>

          <!-- Step 3: Objetivos y Visibilidad -->
          <div id="step-3" class="editor-step" style="display:${currentStep === 3 ? 'block' : 'none'}">
            <div class="card" style="padding:var(--space-xl)">
              <h3 style="margin-bottom:var(--space-md)">Objetivos de Aprendizaje</h3>
              <p style="color:var(--text-muted); font-size:var(--fs-sm); margin-bottom:var(--space-lg)">
                Agrega por lo menos 3 objetivos clave que los estudiantes lograrán al completar este curso.
              </p>
              
              <div id="objectives-list" style="display:flex; flex-direction:column; gap:var(--space-sm); margin-bottom:var(--space-lg)">
                ${courseData.objectives.map((obj, i) => `
                  <div style="display:flex; gap:var(--space-sm)">
                    <input type="text" class="form-input objective-input" value="${obj}" placeholder="ej. Controlar sombras dramáticas..." />
                    <button class="btn btn-secondary btn-sm remove-obj-btn" data-index="${i}">🗑️</button>
                  </div>
                `).join('')}
              </div>
              
              <button class="btn btn-secondary btn-sm" id="add-objective-btn" style="margin-bottom:var(--space-2xl)">
                ${ICONS.plus} Agregar Objetivo
              </button>

              <h3 style="margin-bottom:var(--space-md); border-top:1px solid var(--border-subtle); padding-top:var(--space-xl)">Configuración de Publicación</h3>
              <div class="form-group">
                <label class="form-label">Visibilidad del Curso</label>
                <select class="form-select" id="course-status">
                  <option value="publicado" ${courseData.status === 'publicado' ? 'selected' : ''}>Publicado — Visible de inmediato en el catálogo</option>
                  <option value="borrador" ${courseData.status === 'borrador' ? 'selected' : ''}>Borrador — Guardar sin publicar</option>
                </select>
              </div>
            </div>
          </div>

          <!-- Stepper buttons -->
          <div style="display:flex; justify-content:space-between; margin-top:var(--space-xl)">
            <button class="btn btn-secondary" id="prev-step-btn" style="visibility:${currentStep > 1 ? 'visible' : 'hidden'}">← Anterior</button>
            <button class="btn btn-primary" id="next-step-btn">${currentStep < 3 ? 'Siguiente →' : 'Guardar Curso'}</button>
          </div>

        </div>

        <!-- Right: Live Preview Panel -->
        <div style="width:320px; flex-shrink:0" class="editor-right-sidebar">
          <div class="editor-preview-card" style="margin-bottom:var(--space-lg)">
            <div class="editor-preview-label">👁 Preview del Card</div>
            <div style="border-radius:var(--radius-lg); overflow:hidden; border:1px solid var(--border-subtle); margin-bottom:var(--space-md)">
              <img src="${courseData.coverImage}" alt="Preview" style="width:100%; aspect-ratio:16/9; object-fit:cover" id="preview-image"/>
              <div style="height:3px; background:var(--accent-red)"></div>
            </div>
            <h4 style="font-weight:600; margin-bottom:var(--space-xs)" id="preview-title">${courseData.title || 'Título del Curso'}</h4>
            <span class="badge badge-red" id="preview-category" style="font-size:0.65rem">${CATEGORIES.find(cat => cat.id === courseData.categoryId)?.name || 'Categoría'}</span>
            <span style="font-size:var(--fs-xs); color:var(--text-muted); font-style:italic; margin-left:var(--space-sm)" id="preview-level">${courseData.level}</span>
          </div>

          <div class="editor-health-card">
            <div class="health-label">Puntuación de Salud del Curso</div>
            <div class="health-score" id="health-score-val">0 <span class="health-max">/ 100</span></div>
            <div class="health-tip" id="health-score-tip">Agrega módulos y lecciones para evaluar la salud de tu contenido.</div>
          </div>
        </div>
      </div>
    `;
  }

  function renderCurriculumBuilder() {
    let html = `
      <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:var(--space-lg)">
        <h3 style="margin-bottom:0">Estructura del Currículo</h3>
        <button class="btn btn-secondary btn-sm" id="add-module-btn">${ICONS.plus} Nuevo Módulo</button>
      </div>
    `;

    if (courseData.modules.length === 0) {
      return html + `
        <div class="card card-body" style="text-align:center; padding:var(--space-xl); border:1px dashed var(--border-color)">
          <p style="color:var(--text-muted)">Aún no has agregado módulos. Haz clic en "Nuevo Módulo" para comenzar.</p>
        </div>
      `;
    }

    courseData.modules.forEach((mod, modIdx) => {
      html += `
        <div class="curriculum-module-editor" data-mod-idx="${modIdx}">
          <div class="curriculum-module-header">
            <div style="display:flex; align-items:center; gap:var(--space-md)">
              <span style="font-weight:bold; color:var(--accent-red)">Módulo ${modIdx + 1}</span>
              <input type="text" class="form-input form-input-sm module-title-input" value="${mod.title}" placeholder="Título del Módulo" style="max-width:350px; font-weight:600" />
            </div>
            <button class="btn btn-ghost btn-sm remove-module-btn" data-mod-idx="${modIdx}">🗑️ Eliminar</button>
          </div>

          <div class="lessons-container" style="display:flex; flex-direction:column; gap:var(--space-sm); margin-bottom:var(--space-md)">
            ${mod.lessons.map((les, lesIdx) => renderLessonBuilderItem(modIdx, lesIdx, les)).join('')}
          </div>

          <button class="btn btn-outline btn-sm add-lesson-btn" data-mod-idx="${modIdx}" style="width:100%">
            ${ICONS.plus} Agregar Lección
          </button>
        </div>
      `;
    });

    return html;
  }

  function renderLessonBuilderItem(modIdx, lesIdx, les) {
    // Array of resources inside this lesson
    const resources = les.resources || [];

    return `
      <div class="curriculum-lesson-editor" data-mod-idx="${modIdx}" data-les-idx="${lesIdx}">
        <div class="curriculum-lesson-header">
          <div style="display:flex; align-items:center; gap:var(--space-sm)">
            <span style="font-size:var(--fs-sm); color:var(--text-secondary); font-weight:600">Lección ${lesIdx + 1}:</span>
            <input type="text" class="form-input form-input-sm lesson-title-input" value="${les.title}" placeholder="Título de la Lección" style="max-width:280px" />
          </div>
          <button class="btn btn-ghost btn-sm remove-lesson-btn" data-mod-idx="${modIdx}" data-les-idx="${lesIdx}">🗑️</button>
        </div>

        <div style="margin-top:var(--space-sm); margin-bottom:var(--space-md)">
          <textarea class="form-textarea form-textarea-sm lesson-desc-input" placeholder="Descripción breve de lo que se enseña..." rows="2" style="font-size:var(--fs-xs); resize:none">${les.description || ''}</textarea>
        </div>

        <div style="margin-bottom:var(--space-sm)">
          <div class="form-group" style="margin-bottom:0">
            <label class="form-label" style="font-size:0.65rem; color:var(--text-muted)">Duración estimada (ej: 15:30)</label>
            <input type="text" class="form-input form-input-sm lesson-duration-input" value="${les.duration || '10:00'}" placeholder="10:00" style="max-width:150px; font-size:0.75rem" />
          </div>
        </div>

        <div class="resources-container" style="background: var(--bg-surface); padding: var(--space-sm); border-radius: var(--radius-md); border: 1px solid var(--border-subtle);">
          <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:var(--space-sm)">
            <label class="form-label" style="font-size:0.7rem; color:var(--text-muted); margin-bottom:0">📎 Recursos Adjuntos (${resources.length})</label>
            <button class="btn btn-outline btn-sm add-resource-btn" data-mod-idx="${modIdx}" data-les-idx="${lesIdx}" style="padding: 2px 8px; font-size: 0.7rem;">+ Añadir Recurso</button>
          </div>
          <div style="display:flex; flex-direction:column; gap:var(--space-sm);">
            ${resources.map((r, resIdx) => `
              <div class="resource-editor-item" data-res-idx="${resIdx}" style="border-left: 3px solid var(--accent-red); padding-left: 8px; background: var(--bg-body); padding: 8px; border-radius: 4px;">
                <div style="display:grid; grid-template-columns: 2fr 1fr; gap:var(--space-sm); margin-bottom: 6px;">
                  <input class="form-input form-input-sm res-title-input" value="${r.title || ''}" placeholder="Título del recurso (ej. Guía PDF)">
                  <select class="form-select form-select-sm res-type-input">
                    <option value="video" ${r.type==='video'?'selected':''}>Video de YouTube</option>
                    <option value="pdf" ${r.type==='pdf'?'selected':''}>PDF</option>
                    <option value="doc" ${r.type==='doc'?'selected':''}>Documento</option>
                    <option value="slides" ${r.type==='slides'?'selected':''}>Presentación</option>
                    <option value="image" ${r.type==='image'?'selected':''}>Imagen</option>
                    <option value="drive" ${r.type==='drive'?'selected':''}>Google Drive</option>
                    <option value="link" ${r.type==='link'?'selected':''}>Enlace externo</option>
                  </select>
                </div>
                <div style="display:flex; gap:var(--space-sm); margin-bottom: 6px;">
                  <input class="form-input form-input-sm res-url-input" value="${r.externalUrl || ''}" placeholder="https://..." style="flex:1">
                  <select class="form-select form-select-sm res-status-input" style="width: 110px">
                    <option value="publicado" ${r.status!=='borrador'?'selected':''}>Publicado</option>
                    <option value="borrador" ${r.status==='borrador'?'selected':''}>Borrador</option>
                  </select>
                  <button class="btn btn-ghost btn-sm move-up-res-btn" data-mod-idx="${modIdx}" data-les-idx="${lesIdx}" data-res-idx="${resIdx}" style="padding:0 4px;" title="Subir">⬆️</button>
                  <button class="btn btn-ghost btn-sm move-down-res-btn" data-mod-idx="${modIdx}" data-les-idx="${lesIdx}" data-res-idx="${resIdx}" style="padding:0 4px;" title="Bajar">⬇️</button>
                  <button class="btn btn-ghost btn-sm remove-res-btn" data-mod-idx="${modIdx}" data-les-idx="${lesIdx}" data-res-idx="${resIdx}" style="padding:0 8px; color:var(--accent-red)" title="Eliminar">🗑️</button>
                </div>
                <textarea class="form-textarea form-textarea-sm res-desc-input" placeholder="Descripción breve para el alumno..." rows="1" style="font-size:var(--fs-xs); resize:none;">${r.description || ''}</textarea>
              </div>
            `).join('')}
          </div>
        </div>
      </div>
    `;
  }

  function initPortalEvents() {
    // Portal Tab switching
    document.querySelectorAll('.docente-tab').forEach(tab => {
      tab.addEventListener('click', () => {
        SoundEngine.playClick();
        activeTab = tab.dataset.tab;
        render();
      });
    });

    // Create course button click
    document.getElementById('create-course-btn')?.addEventListener('click', startNewCourse);
    document.getElementById('create-course-btn-empty')?.addEventListener('click', startNewCourse);

    // Edit course button click
    document.querySelectorAll('.edit-course-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        SoundEngine.playClick();
        loadCourseForEditing(btn.dataset.id);
      });
    });

    // View progress buttons
    document.querySelectorAll('.view-progress-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        SoundEngine.playClick();
        selectedCourseForProgress = btn.dataset.id;
        activeTab = 'progreso';
        render();
      });
    });

    // Delete course button click
    document.querySelectorAll('.delete-course-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        SoundEngine.playClick();
        const courseId = btn.dataset.id;
        const cObj = COURSES.find(c => c.id === courseId);
        if (!cObj) return;

        showModal('¿Eliminar curso permanentemente?', `
          <p>Estás a punto de eliminar el curso <strong>"${cObj.title}"</strong> y todos sus contenidos (módulos, lecciones y recursos vinculados).</p>
          <p style="color:var(--accent-red); font-weight:bold; margin-top:var(--space-md)">Esta acción es irreversible y afectará a todos los alumnos matriculados en Supabase.</p>
        `, {
          confirmText: 'Sí, Eliminar Curso',
          onConfirm: async () => {
            SoundEngine.playError();
            showToast('Eliminando curso...', 'info');
            await deleteCourse(courseId);
            showToast('Curso eliminado correctamente.', 'warning');
            render();
          }
        });
      });
    });

    // Selected course for progress select change
    document.getElementById('progress-course-select')?.addEventListener('change', (e) => {
      selectedCourseForProgress = e.target.value;
      render();
    });

    // EXIT STEPPER EDITOR
    document.getElementById('exit-editor-btn')?.addEventListener('click', () => {
      SoundEngine.playClick();
      showModal('¿Salir del editor?', `
        <p>¿Estás seguro de que quieres salir? Los cambios que no hayas guardado se perderán permanentemente.</p>
      `, {
        confirmText: 'Sí, Salir',
        onConfirm: () => {
          activeTab = 'cursos';
          render();
        }
      });
    });

    // STEPPER NAVIGATION
    document.getElementById('prev-step-btn')?.addEventListener('click', () => {
      SoundEngine.playClick();
      saveCurrentStepData();
      if (currentStep > 1) {
        currentStep--;
        render();
      }
    });

    document.getElementById('next-step-btn')?.addEventListener('click', () => {
      SoundEngine.playClick();
      saveCurrentStepData();
      if (currentStep < 3) {
        currentStep++;
        render();
      } else {
        handleFinalSave();
      }
    });

    // Live preview update triggers
    document.getElementById('course-title')?.addEventListener('input', (e) => {
      document.getElementById('preview-title').textContent = e.target.value || 'Título del Curso';
    });

    document.getElementById('course-category')?.addEventListener('change', (e) => {
      const cat = CATEGORIES.find(c => c.id === e.target.value);
      document.getElementById('preview-category').textContent = cat ? cat.name : 'Categoría';
    });

    document.getElementById('course-level')?.addEventListener('change', (e) => {
      document.getElementById('preview-level').textContent = e.target.value;
    });

    document.getElementById('course-cover')?.addEventListener('input', (e) => {
      const cover = e.target.value || 'assets/images/hero_banner_main.png';
      document.getElementById('preview-image').src = cover;
    });

    // MODULE & LESSONS CRUD OPERATIONS IN STEP 2
    document.getElementById('add-module-btn')?.addEventListener('click', () => {
      SoundEngine.playClick();
      saveCurrentStepData();
      courseData.modules.push({
        id: crypto.randomUUID(),
        title: 'Módulo Sin Nombre',
        order: courseData.modules.length + 1,
        lessons: []
      });
      render();
      updateHealthScore();
    });

    document.querySelectorAll('.remove-module-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        SoundEngine.playClick();
        saveCurrentStepData();
        const modIdx = parseInt(btn.dataset.modIdx);
        courseData.modules.splice(modIdx, 1);
        render();
        updateHealthScore();
      });
    });

    document.querySelectorAll('.add-lesson-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        SoundEngine.playClick();
        saveCurrentStepData();
        const modIdx = parseInt(btn.dataset.modIdx);
        courseData.modules[modIdx].lessons.push({
          id: crypto.randomUUID(),
          title: 'Nueva Lección',
          description: '',
          order: courseData.modules[modIdx].lessons.length + 1,
          duration: '10:00',
          youtubeUrl: '',
          driveUrl: '',
          resourceTitle: ''
        });
        render();
        updateHealthScore();
      });
    });

    document.querySelectorAll('.remove-lesson-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        SoundEngine.playClick();
        saveCurrentStepData();
        const modIdx = parseInt(btn.dataset.modIdx);
        const lesIdx = parseInt(btn.dataset.lesIdx);
        courseData.modules[modIdx].lessons.splice(lesIdx, 1);
        render();
        updateHealthScore();
      });
    });

    document.querySelectorAll('.add-resource-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        SoundEngine.playClick();
        saveCurrentStepData();
        const modIdx = parseInt(btn.dataset.modIdx);
        const lesIdx = parseInt(btn.dataset.lesIdx);
        if (!courseData.modules[modIdx].lessons[lesIdx].resources) {
          courseData.modules[modIdx].lessons[lesIdx].resources = [];
        }
        courseData.modules[modIdx].lessons[lesIdx].resources.push({
          id: crypto.randomUUID(),
          title: 'Nuevo Recurso',
          description: '',
          type: 'pdf',
          externalUrl: '',
          status: 'publicado',
          order: courseData.modules[modIdx].lessons[lesIdx].resources.length + 1
        });
        render();
        updateHealthScore();
      });
    });

    document.querySelectorAll('.remove-res-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        SoundEngine.playClick();
        saveCurrentStepData();
        const modIdx = parseInt(btn.dataset.modIdx);
        const lesIdx = parseInt(btn.dataset.lesIdx);
        const resIdx = parseInt(btn.dataset.resIdx);
        courseData.modules[modIdx].lessons[lesIdx].resources.splice(resIdx, 1);
        render();
        updateHealthScore();
      });
    });

    document.querySelectorAll('.move-up-res-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        SoundEngine.playClick();
        saveCurrentStepData();
        const modIdx = parseInt(btn.dataset.modIdx);
        const lesIdx = parseInt(btn.dataset.lesIdx);
        const resIdx = parseInt(btn.dataset.resIdx);
        if (resIdx > 0) {
          const resources = courseData.modules[modIdx].lessons[lesIdx].resources;
          [resources[resIdx - 1], resources[resIdx]] = [resources[resIdx], resources[resIdx - 1]];
          render();
        }
      });
    });

    document.querySelectorAll('.move-down-res-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        SoundEngine.playClick();
        saveCurrentStepData();
        const modIdx = parseInt(btn.dataset.modIdx);
        const lesIdx = parseInt(btn.dataset.lesIdx);
        const resIdx = parseInt(btn.dataset.resIdx);
        const resources = courseData.modules[modIdx].lessons[lesIdx].resources;
        if (resIdx < resources.length - 1) {
          [resources[resIdx + 1], resources[resIdx]] = [resources[resIdx], resources[resIdx + 1]];
          render();
        }
      });
    });

    // STEP 3: OBJECTIVES
    document.getElementById('add-objective-btn')?.addEventListener('click', () => {
      SoundEngine.playClick();
      saveCurrentStepData();
      courseData.objectives.push('');
      render();
    });

    document.querySelectorAll('.remove-obj-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        SoundEngine.playClick();
        saveCurrentStepData();
        const idx = parseInt(btn.dataset.index);
        courseData.objectives.splice(idx, 1);
        render();
      });
    });

    // Update initial health score
    updateHealthScore();
  }

  function startNewCourse() {
    SoundEngine.playClick();
    activeTab = 'stepper';
    currentStep = 1;
    editingCourseId = null;
    courseData = {
      id: crypto.randomUUID(),
      title: '',
      description: '',
      categoryId: CATEGORIES[0]?.id || '',
      level: 'Principiante',
      coverImage: 'assets/images/hero_banner_main.png',
      status: 'publicado',
      objectives: ['Comprender los fundamentos del tema', 'Aplicar técnicas profesionales en set', 'Crear un portafolio de nivel avanzado'],
      modules: [
        {
          id: crypto.randomUUID(),
          title: 'Introducción y Fundamentos',
          order: 1,
          lessons: [
            {
              id: crypto.randomUUID(),
              title: 'Bienvenida e Introducción al Curso',
              description: 'Explicación del temario y metodología de trabajo.',
              order: 1,
              duration: '08:30',
              resources: [
                {
                  id: crypto.randomUUID(),
                  title: 'Video Explicativo',
                  description: 'Asegúrate de ver este video completo.',
                  type: 'video',
                  origin: 'youtube',
                  externalUrl: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
                  status: 'publicado',
                  order: 1
                }
              ]
            }
          ]
        }
      ]
    };
    render();
  }

  function loadCourseForEditing(courseId) {
    const c = COURSES.find(item => item.id === courseId);
    if (!c) return;

    activeTab = 'stepper';
    currentStep = 1;
    editingCourseId = courseId;
    
    // Deep copy course details
    courseData = {
      id: c.id,
      title: c.title,
      description: c.description,
      categoryId: c.categoryId,
      level: c.level,
      coverImage: c.coverImage,
      status: c.status,
      objectives: [...(c.objectives || [])],
      modules: []
    };

    // Load modules, lessons, resources
    const mods = getModulesByCourse(courseId);
    courseData.modules = mods.map(m => {
      const lessons = getLessonsByModule(m.id);
      return {
        id: m.id,
        title: m.title,
        order: m.order,
        lessons: lessons.map(l => {
          const resList = getResourcesByLesson(l.id);
          return {
            id: l.id,
            title: l.title,
            description: l.description,
            order: l.order,
            duration: l.duration,
            resources: resList.map(r => ({
              id: r.id,
              title: r.title,
              description: r.description || '',
              type: r.type,
              origin: r.origin || (r.type === 'video' ? 'youtube' : 'drive'),
              externalUrl: r.externalUrl,
              status: r.status || 'publicado',
              order: r.order
            }))
          };
        })
      };
    });

    render();
  }

  function saveCurrentStepData() {
    if (currentStep === 1) {
      courseData.title = document.getElementById('course-title')?.value || '';
      courseData.description = document.getElementById('course-desc')?.value || '';
      courseData.categoryId = document.getElementById('course-category')?.value || '';
      courseData.level = document.getElementById('course-level')?.value || 'Principiante';
      courseData.coverImage = document.getElementById('course-cover')?.value || 'assets/images/hero_banner_main.png';
    } else if (currentStep === 2) {
      document.querySelectorAll('.curriculum-module-editor').forEach(modEl => {
        const modIdx = parseInt(modEl.dataset.modIdx);
        const titleInput = modEl.querySelector('.module-title-input');
        if (titleInput) {
          courseData.modules[modIdx].title = titleInput.value;
        }

        modEl.querySelectorAll('.curriculum-lesson-editor').forEach(lesEl => {
          const lesIdx = parseInt(lesEl.dataset.lesIdx);
          const lesTitle = lesEl.querySelector('.lesson-title-input')?.value || 'Nueva Lección';
          const lesDesc = lesEl.querySelector('.lesson-desc-input')?.value || '';
          const lesDuration = lesEl.querySelector('.lesson-duration-input')?.value || '10:00';
          
          const resources = [];
          lesEl.querySelectorAll('.resource-editor-item').forEach(resEl => {
            resources.push({
              id: courseData.modules[modIdx].lessons[lesIdx].resources?.[resources.length]?.id || crypto.randomUUID(),
              title: resEl.querySelector('.res-title-input')?.value || '',
              description: resEl.querySelector('.res-desc-input')?.value || '',
              type: resEl.querySelector('.res-type-input')?.value || 'pdf',
              externalUrl: resEl.querySelector('.res-url-input')?.value || '',
              status: resEl.querySelector('.res-status-input')?.value || 'publicado',
              order: resources.length + 1
            });
          });

          courseData.modules[modIdx].lessons[lesIdx] = {
            ...courseData.modules[modIdx].lessons[lesIdx],
            title: lesTitle,
            description: lesDesc,
            duration: lesDuration,
            resources: resources
          };
        });
      });
    } else if (currentStep === 3) {
      const objs = [];
      document.querySelectorAll('.objective-input').forEach(input => {
        if (input.value.trim()) objs.push(input.value.trim());
      });
      courseData.objectives = objs;
      courseData.status = document.getElementById('course-status')?.value || 'publicado';
    }
  }

  function updateHealthScore() {
    let score = 20; // base score
    let tip = 'Agrega módulos y lecciones para estructurar tu curso.';
    
    const modCount = courseData.modules.length;
    const lesCount = courseData.modules.reduce((sum, m) => sum + m.lessons.length, 0);
    
    // Analyze modules & lessons
    if (modCount >= 1) score += 20;
    if (modCount >= 3) score += 10;
    if (lesCount >= 3) score += 20;
    if (lesCount >= 6) score += 10;

    // Analyze resources
    let hasVideo = false;
    let hasDoc = false;
    courseData.modules.forEach(m => {
      m.lessons.forEach(l => {
        if (l.resources) {
          l.resources.forEach(r => {
            if (r.type === 'video') hasVideo = true;
            if (r.type !== 'video' && r.type !== 'link') hasDoc = true;
          });
        }
      });
    });

    if (hasVideo) score += 10;
    if (hasDoc) score += 10;

    // Analyze objectives
    if (courseData.objectives.length >= 3) score += 10;

    if (score < 40) {
      tip = 'Estructura baja. Agrega por lo menos 2 módulos más y enlaza videos de YouTube.';
    } else if (score < 75) {
      tip = 'Buen avance. Agrega enlaces a materiales de Google Drive (PDFs/Slides) para subir el engagement.';
    } else {
      tip = '🏆 ¡Curso Excepcional! Cumple perfectamente con los estándares interactivos de la maestría.';
    }

    const healthValEl = document.getElementById('health-score-val');
    const healthTipEl = document.getElementById('health-score-tip');
    if (healthValEl && healthTipEl) {
      healthValEl.innerHTML = `${score} <span class="health-max">/ 100</span>`;
      healthTipEl.textContent = tip;
    }
  }

  async function handleFinalSave() {
    saveCurrentStepData();

    // Validations
    if (!courseData.title.trim()) {
      showToast('Por favor, ingresa el título del curso.', 'warning');
      currentStep = 1;
      render();
      return;
    }

    if (courseData.modules.length === 0) {
      showToast('Tu curso debe tener al menos un módulo.', 'warning');
      currentStep = 2;
      render();
      return;
    }

    let emptyModuleWarning = false;
    for (let m of courseData.modules) {
      if (m.lessons.length === 0) {
        emptyModuleWarning = true;
        break;
      }
    }
    if (emptyModuleWarning) {
      showToast('Algunos módulos no tienen lecciones. Puedes agregarlas después.', 'warning');
    }

    showToast('Guardando curso en el sistema...', 'info');

    // Build modules and lessons structure matching mockData DDL model
    const modulesWithLessons = courseData.modules.map((m, mIdx) => {
      return {
        id: m.id,
        title: m.title || `Módulo ${mIdx + 1}`,
        order: mIdx + 1,
        lessons: m.lessons.map((l, lIdx) => {
          return {
            id: l.id,
            title: l.title || `Lección ${lIdx + 1}`,
            description: l.description || '',
            order: lIdx + 1,
            duration: l.duration || '10:00',
            resources: (l.resources || []).map((r, rIdx) => ({
              id: r.id,
              type: r.type,
              origin: r.type === 'video' ? 'youtube' : 'drive', // fallback for compatibility
              externalUrl: r.externalUrl,
              thumbnailUrl: r.type === 'video' ? 'assets/images/course_thumb_lighting.png' : '',
              title: r.title || `Recurso ${rIdx + 1}`,
              description: r.description || '',
              status: r.status || 'publicado',
              size: '1.5 MB',
              order: rIdx + 1
            }))
          };
        })
      };
    });

    const finalCourse = {
      id: courseData.id,
      title: courseData.title,
      description: courseData.description,
      categoryId: courseData.categoryId,
      level: courseData.level,
      coverImage: courseData.coverImage || 'assets/images/hero_banner_main.png',
      docenteId: user.id,
      status: courseData.status,
      contentType: 'mixto',
      rating: editingCourseId ? COURSES.find(item => item.id === editingCourseId)?.rating || 4.5 : 5.0,
      reviewCount: editingCourseId ? COURSES.find(item => item.id === editingCourseId)?.reviewCount || 10 : 1,
      studentCount: editingCourseId ? COURSES.find(item => item.id === editingCourseId)?.studentCount || 0 : 0,
      resourceCount: modulesWithLessons.reduce((sum, m) => sum + m.lessons.reduce((s, l) => s + l.resources.length, 0), 0),
      duration: courseData.modules.reduce((sum, m) => sum + m.lessons.length, 0) + ' lecciones',
      objectives: courseData.objectives,
      createdAt: new Date().toISOString()
    };

    try {
      await saveCourse(finalCourse, modulesWithLessons);
      SoundEngine.playAchievement();
      showToast('¡El curso se ha guardado exitosamente en tu nube!', 'success');
      activeTab = 'cursos';
      render();
    } catch (err) {
      showToast('Error al guardar: ' + err.message, 'error');
    }
  }

  // Initial draw
  render();
}
