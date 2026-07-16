// ============================================
// DALYFLIX Course Detail Page
// ============================================

import Auth from '../auth.js';
import Router from '../router.js';
import Store from '../store.js';
import SoundEngine from '../sound.js';
import { renderNavbar, initNavbar } from '../components/navbar.js';
import { renderCourseCard, renderCarousel, initCarousels, renderFooter, showToast, showModal, ICONS } from '../components/ui.js';
import {
  COURSES, MODULES, LESSONS, RESOURCES, ENROLLMENTS, PROGRESS,
  getModulesByCourse, getLessonsByModule, getResourcesByLesson,
  getCourseProgress, isLessonCompleted, toggleLessonComplete,
  getDocenteName, getDocenteAvatar, getDocenteCargo, getDocenteBio, getCategoryName,
  getPublishedCourses, getEnrollmentsByStudent
} from '../data/mockData.js';

export default async function renderCourseDetailPage(container, params) {
  if (!Auth.requireAuth()) return;

  const courseId = params.id;
  const course = COURSES.find(c => c.id === courseId);
  if (!course) {
    container.innerHTML = '<div class="content-wrapper" style="padding-top:120px"><h2>Curso no encontrado</h2></div>';
    return;
  }

  const user = Auth.getCurrentUser();
  const modules = getModulesByCourse(courseId);
  const progress = getCourseProgress(courseId, user.id);
  const isEnrolled = ENROLLMENTS.some(e => e.courseId === courseId && e.studentId === user.id);
  const totalLessons = modules.reduce((sum, m) => sum + getLessonsByModule(m.id).length, 0);
  const docente = getDocenteName(course.docenteId);
  const docenteAvatar = getDocenteAvatar(course.docenteId);

  // Related courses
  const related = getPublishedCourses().filter(c => c.id !== courseId).slice(0, 6);
  const relatedCards = related.map(c => renderCourseCard(c)).join('');

  // Resources sidebar
  const allResources = modules.flatMap(m =>
    getLessonsByModule(m.id).flatMap(l => getResourcesByLesson(l.id))
  );
  const lessonDriveResources = allResources.filter(r => r.origin === 'drive');
  const globalDriveResources = Store.getState().driveResources || [];
  const driveResources = [...lessonDriveResources, ...globalDriveResources];

  container.innerHTML = `
    ${renderNavbar()}
    <div class="course-detail-page page-container">
      <!-- Hero -->
      <div class="course-detail-hero">
        <div class="course-detail-hero-bg" style="background-image: url('${course.coverImage}')"></div>
        <div class="course-detail-hero-content">
          <div class="course-detail-rating">
            <span class="star">${ICONS.star}</span>
            <strong>${course.rating}</strong>
            <span style="color:var(--text-muted)">(${(course.reviewCount/1000).toFixed(1)}k Reseñas)</span>
            <span style="color:var(--text-muted)">·</span>
            <span>Por ${docente}</span>
          </div>
          <h1 class="course-detail-title">${course.title}</h1>
          <p class="course-detail-desc">${course.description}</p>
          <div class="course-detail-actions">
            <button class="btn btn-primary btn-lg" id="course-action-btn">
              ${ICONS.play} ${isEnrolled ? 'Continuar Curso' : 'Comprar / Inscribirse'}
            </button>
            <button class="btn btn-secondary btn-lg" id="course-list-btn">
              ${ICONS.plus} Mi Lista
            </button>
            <button class="btn btn-icon btn-secondary" title="Compartir">${ICONS.share}</button>
            <button class="btn btn-icon btn-secondary" title="Guardar">${ICONS.bookmark}</button>
          </div>
          <div class="course-detail-meta">
            <span class="course-meta-item"><span class="icon">${ICONS.star}</span> ${course.level}</span>
            <span class="course-meta-item"><span class="icon">${ICONS.clock}</span> ${course.duration}</span>
            <span class="course-meta-item"><span class="icon">${ICONS.video}</span> ${totalLessons} lecciones</span>
          </div>
        </div>
      </div>

      <!-- Content Layout -->
      <div class="layout-sidebar" style="padding-top:var(--space-xl)">
        <div>
          <!-- Tabs -->
          <div class="tabs" id="course-tabs">
            <div class="tab active" data-tab="content">Contenido del Curso</div>
            <div class="tab" data-tab="resources">Recursos</div>
            <div class="tab" data-tab="instructor">Sobre el Docente</div>
          </div>

          <!-- Tab: Content -->
          <div id="tab-content" class="tab-panel">
            ${progress.percentage === 100 ? `
              <div class="card card-body" style="background:linear-gradient(135deg, rgba(46, 204, 113, 0.12), rgba(39, 174, 96, 0.03)); border:1px solid rgba(46, 204, 113, 0.3); display:flex; justify-content:space-between; align-items:center; margin-bottom:var(--space-xl); border-radius:12px; padding:var(--space-md) var(--space-lg); gap:var(--space-md); flex-wrap:wrap">
                <div style="flex:1; min-width:250px">
                  <h3 style="color:#2ecc71; margin:0 0 4px 0; font-size:var(--fs-md); display:flex; align-items:center; gap:6px;">🏆 ¡Curso Completado!</h3>
                  <p style="font-size:var(--fs-xs); color:var(--text-secondary); margin:0">Felicidades, has completado todas las lecciones y recursos prácticos con éxito.</p>
                </div>
                <button class="btn btn-primary btn-sm" id="claim-cert-btn" style="background:#2ecc71; border-color:#27ae60; color:#111; font-weight:700">🎓 Ver Certificado</button>
              </div>
            ` : ''}

            ${progress.total > 0 ? `
              <div style="margin-bottom:var(--space-xl)">
                <div style="display:flex; justify-content:space-between; font-size:var(--fs-sm); margin-bottom:var(--space-sm)">
                  <span>Progreso: <strong>${progress.percentage}% Completado</strong></span>
                  <span style="color:var(--text-muted)">${progress.completed} de ${progress.total} lecciones</span>
                </div>
                <div class="progress-bar">
                  <div class="progress-bar-fill" style="width:${progress.percentage}%"></div>
                </div>
              </div>
            ` : ''}

            ${modules.map((mod, idx) => {
              const lessons = getLessonsByModule(mod.id);
              return `
                <div class="accordion-item ${idx === 0 ? 'open' : ''}" data-accordion>
                  <div class="accordion-header" data-accordion-toggle>
                    <div class="accordion-header-left">
                      <span class="accordion-number">${String(idx + 1).padStart(2, '0')}</span>
                      <div>
                        <div style="font-weight:var(--fw-semibold)">${mod.title}</div>
                        <div style="font-size:var(--fs-xs); color:var(--text-muted)">${lessons.length} lecciones</div>
                      </div>
                    </div>
                    <span class="accordion-chevron">${idx === 0 ? ICONS.chevronUp : ICONS.chevronDown}</span>
                  </div>
                  <div class="accordion-body" ${idx === 0 ? 'style="max-height:1000px"' : ''}>
                    <div class="accordion-content">
                      ${lessons.map(lesson => {
                        const completed = isLessonCompleted(lesson.id, user.id);
                        const resources = getResourcesByLesson(lesson.id);
                        const hasVideo = resources.some(r => r.type === 'video');
                        const hasDrive = resources.some(r => r.origin === 'drive');
                        const types = [];
                        if (hasDrive) types.push(`<span class="lesson-badge lesson-badge-drive">DRIVE</span>`);
                        if (hasVideo) types.push(`<span class="lesson-badge lesson-badge-video">VIDEO</span>`);

                        return `
                          <div class="lesson-item ${completed ? 'completed' : ''}" data-lesson="${lesson.id}" data-course="${courseId}">
                            <span class="lesson-status">
                              ${completed ? ICONS.checkCircle : ICONS.playCircle}
                            </span>
                            <div class="lesson-info">
                              <div class="lesson-title">${lesson.order}. ${lesson.title}</div>
                              <div class="lesson-meta">
                                ${ICONS.clock} ${lesson.duration} ${types.join(' ')}
                              </div>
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

          <!-- Tab: Resources -->
          <div id="tab-resources" class="tab-panel" style="display:none">
            <h3 style="margin-bottom:var(--space-lg)">Recursos de Google Drive</h3>
            ${driveResources.length > 0 ? driveResources.map(r => {
              const iconHtml = r.iconLink ? `<img src="${r.iconLink}" alt="${r.type}" style="width:24px; height:24px; border-radius:4px" />` : `<div class="resource-icon resource-icon-${r.type}">${ICONS.doc}</div>`;
              const typeLabels = { pdf: 'PDF', doc: 'Documento', slides: 'Presentación', sheet: 'Hoja de cálculo', video: 'Video', image: 'Imagen' };
              const dateStr = r.modifiedTime ? new Date(r.modifiedTime).toLocaleDateString('es-ES') : '';
              return `
                <div class="resource-item" style="margin-bottom:var(--space-sm)">
                  ${iconHtml}
                  <div class="resource-info" style="margin-left: 12px;">
                    <div class="resource-name">${r.title}</div>
                    <div class="resource-meta">${typeLabels[r.type] || r.type} · ${r.size || 'Enlace'} ${dateStr ? '· Modificado: ' + dateStr : ''}</div>
                  </div>
                  <div class="resource-actions">
                    <a href="${r.externalUrl}" target="_blank" class="btn btn-outline btn-sm">Abrir en Google Drive</a>
                  </div>
                </div>
              `;
            }).join('') : '<p style="color:var(--text-muted)">No hay recursos disponibles aún.</p>'}
          </div>

          <!-- Tab: Instructor -->
          <div id="tab-instructor" class="tab-panel" style="display:none">
            <div style="display:flex; gap:var(--space-xl); align-items:flex-start">
              <img src="${docenteAvatar}" alt="${docente}" style="width:100px; height:100px; border-radius:50%; object-fit:cover; border:3px solid var(--accent-red)" />
              <div>
                <h3>${docente}</h3>
                <p style="color:var(--accent-red); font-size:var(--fs-sm); font-weight:600; text-transform:uppercase; margin:var(--space-sm) 0">${getDocenteCargo(course.docenteId) || `Experto en ${getCategoryName(course.categoryId)}`}</p>
                <p>${getDocenteBio(course.docenteId)}</p>
              </div>
            </div>
          </div>
        </div>

        <!-- Sidebar -->
        <div class="course-sidebar">
          <div class="course-sidebar-card">
            <h4 class="course-sidebar-title">Acerca de este Curso</h4>
            <h5 style="font-size:var(--fs-sm); color:var(--text-secondary); margin-bottom:var(--space-md)">Objetivos de Aprendizaje</h5>
            <ul class="course-objectives">
              ${course.objectives.map(obj => `
                <li><span class="check" style="color:var(--accent-red)">${ICONS.check}</span> ${obj}</li>
              `).join('')}
            </ul>
            <div style="margin-top:var(--space-lg)">
              <div class="course-info-row">
                <span class="course-info-label">Certificado</span>
                ${progress.percentage === 100 ? `
                  <span class="course-info-value" id="view-certificate-link" style="color:#2ecc71; font-weight:700; cursor:pointer; text-decoration:underline">🎓 Ver Certificado</span>
                ` : `
                  <span class="course-info-value">Al Completar</span>
                `}
              </div>
              <div class="course-info-row">
                <span class="course-info-label">Acceso</span>
                <span class="course-info-value">De por Vida</span>
              </div>
            </div>
            <button class="btn btn-primary" style="width:100%; margin-top:var(--space-lg)" id="sidebar-enroll-btn">
              ${isEnrolled ? 'Continuar Aprendiendo' : 'Comprar / Inscribirse'}
            </button>
            ${isEnrolled ? `<p style="text-align:center; font-size:var(--fs-xs); color:var(--text-muted); margin-top:var(--space-sm)">Viendo Módulo ${progress.completed > 0 ? 1 : 1}, Lección ${progress.completed + 1 > totalLessons ? totalLessons : progress.completed + 1}</p>` : ''}
          </div>

          <div style="margin-top:var(--space-lg)">
            <h5 style="margin-bottom:var(--space-md)">Estadísticas del Curso</h5>
            <div class="course-stats-grid">
              <div class="stat-card">
                <div class="stat-value">${(course.studentCount/1000).toFixed(1)}k</div>
                <div class="stat-label">Estudiantes</div>
              </div>
              <div class="stat-card">
                <div class="stat-value">${course.resourceCount}</div>
                <div class="stat-label">Recursos</div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Related Courses -->
      ${renderCarousel('Amplía tu Visión', relatedCards)}

      ${renderFooter()}
    </div>
  `;

  // Init
  initNavbar();
  initCarousels();

  // Tabs
  document.querySelectorAll('#course-tabs .tab').forEach(tab => {
    tab.addEventListener('click', () => {
      SoundEngine.playClick();
      document.querySelectorAll('#course-tabs .tab').forEach(t => t.classList.remove('active'));
      tab.classList.add('active');
      document.querySelectorAll('.tab-panel').forEach(p => p.style.display = 'none');
      document.getElementById(`tab-${tab.dataset.tab}`).style.display = 'block';
    });
  });

  // Accordion
  document.querySelectorAll('[data-accordion-toggle]').forEach(toggle => {
    toggle.addEventListener('click', () => {
      SoundEngine.playToggle();
      const item = toggle.closest('[data-accordion]');
      const isOpen = item.classList.contains('open');
      item.classList.toggle('open');
      const body = item.querySelector('.accordion-body');
      const chevron = item.querySelector('.accordion-chevron');
      if (isOpen) {
        body.style.maxHeight = '0';
        chevron.innerHTML = ICONS.chevronDown;
      } else {
        body.style.maxHeight = '1000px';
        chevron.innerHTML = ICONS.chevronUp;
      }
    });
  });

  // Lesson click
  document.querySelectorAll('.lesson-item').forEach(item => {
    item.addEventListener('click', () => {
      SoundEngine.playClick();
      if (!isEnrolled) {
        showToast('Debes completar el simulador de pago para acceder a este curso.', 'warning');
        Router.navigate(`/pagos/${courseId}`);
        return;
      }
      const lessonId = item.dataset.lesson;
      Router.navigate(`/lesson/${courseId}/${lessonId}`);
    });
    item.addEventListener('mouseenter', () => SoundEngine.playHover());
  });

  // Action buttons
  document.getElementById('course-action-btn')?.addEventListener('click', () => {
    SoundEngine.playClick();
    if (!isEnrolled) {
      Router.navigate(`/pagos/${courseId}`);
      return;
    }
    const firstModule = modules[0];
    if (firstModule) {
      const firstLesson = getLessonsByModule(firstModule.id)[0];
      if (firstLesson) {
        Router.navigate(`/lesson/${courseId}/${firstLesson.id}`);
        return;
      }
    }
    showToast('Este curso aún no tiene lecciones.', 'info');
  });

  document.getElementById('sidebar-enroll-btn')?.addEventListener('click', () => {
    SoundEngine.playClick();
    if (!isEnrolled) {
      Router.navigate(`/pagos/${courseId}`);
    } else {
      const firstModule = modules[0];
      if (firstModule) {
        const firstLesson = getLessonsByModule(firstModule.id)[0];
        if (firstLesson) Router.navigate(`/lesson/${courseId}/${firstLesson.id}`);
      }
    }
  });

  document.getElementById('course-list-btn')?.addEventListener('click', () => {
    SoundEngine.playClick();
    showToast('Curso añadido a tu lista.', 'success');
  });

  // Helper to show the beautiful printable certificate modal
  function showCertificateModal() {
    SoundEngine.playAchievement();
    const dateStr = new Date().toLocaleDateString('es-ES', { year: 'numeric', month: 'long', day: 'numeric' });
    const uniqueHash = `mf-${courseId.slice(-4)}-${user.id.slice(-4)}`.toUpperCase();
    
    const certHtml = `
      <div class="certificate-container" style="background: #111; color: #fff; padding: var(--space-md); font-family: 'Outfit', sans-serif;">
        <div id="printable-certificate" style="background: #1e1e1e; border: 8px double #d4af37; padding: 40px; border-radius: var(--radius-lg); position: relative; max-width: 650px; margin: 0 auto; text-align: center; color: #f5f5f5; box-shadow: 0 10px 30px rgba(0,0,0,0.5);">
          
          <!-- Outer border -->
          <div style="position: absolute; top: 10px; left: 10px; right: 10px; bottom: 10px; border: 1px solid rgba(212, 175, 55, 0.2); pointer-events: none;"></div>
          
          <!-- Header -->
          <div style="font-size: 28px; font-weight: 800; color: var(--accent-red); margin-bottom: 5px; letter-spacing: 3px;">DALYFLIX</div>
          <div style="font-size: 10px; font-weight: 700; color: #d4af37; text-transform: uppercase; letter-spacing: 5px; margin-bottom: 30px;">Academia de Contenido Premium</div>
          
          <div style="font-size: 13px; color: var(--text-muted); font-style: italic; margin-bottom: 15px;">Se otorga con orgullo el presente diploma de acreditación a:</div>
          
          <!-- Student Name -->
          <div style="font-size: 30px; font-weight: 800; color: #fff; margin-bottom: 20px; border-bottom: 1px solid rgba(255,255,255,0.1); padding-bottom: 10px; font-family: 'Playfair Display', Georgia, serif; letter-spacing: 1px;">
            ${user.name}
          </div>
          
          <div style="font-size: 13px; color: var(--text-secondary); max-width: 480px; margin: 0 auto 20px auto; line-height: 1.6;">
            Por haber completado con éxito, dedicación y de manera sobresaliente todos los módulos académicos y recursos prácticos del programa:
          </div>
          
          <!-- Course Name -->
          <div style="font-size: 22px; font-weight: 700; color: #d4af37; margin-bottom: 35px; text-transform: uppercase; letter-spacing: 1px; font-family: 'Outfit', sans-serif;">
            "${course.title}"
          </div>
          
          <!-- Signature & Date -->
          <div style="display: flex; justify-content: space-between; align-items: flex-end; margin-top: 40px; padding: 0 10px; text-align: left;">
            <div>
              <div style="font-size: 10px; color: var(--text-muted); margin-bottom: 5px;">Fecha de Emisión:</div>
              <div style="font-size: 12px; font-weight: 600; color: #fff;">${dateStr}</div>
            </div>
            
            <div style="text-align: center;">
              <div style="border: 2px solid rgba(212,175,55,0.3); padding: 4px; background: white; display: inline-block; border-radius: 4px; margin-bottom: 5px;">
                <img src="https://api.qrserver.com/v1/create-qr-code/?size=60x60&data=dalyflix-cert-${courseId}-${user.id}" style="width: 45px; height: 45px; display: block;" />
              </div>
              <div style="font-size: 9px; color: var(--text-muted);">Verificación: ${uniqueHash}</div>
            </div>

            <div style="text-align: right;">
              <div style="font-family: 'Brush Script MT', cursive, Georgia, serif; font-size: 22px; color: #d4af37; margin-bottom: -5px; transform: rotate(-3deg); display: inline-block;">${docente}</div>
              <div style="border-top: 1px solid rgba(255,255,255,0.15); width: 150px; margin-top: 5px; padding-top: 5px; font-size: 10px; color: var(--text-secondary); text-align: center;">
                <strong>${docente}</strong><br>Docente Certificador
              </div>
            </div>
          </div>
        </div>

        <div style="display: flex; gap: var(--space-md); justify-content: center; margin-top: var(--space-lg)">
          <button class="btn btn-primary" id="print-cert-btn" style="background:#d4af37; border-color:#b8952b; color:#111; font-weight:700">
            🖨️ Imprimir / Guardar en PDF
          </button>
        </div>
      </div>

      <style>
        @media print {
          /* Hide everything except the certificate sheet */
          body > :not(.modal-overlay) {
            display: none !important;
          }
          .modal-overlay {
            background: none !important;
            padding: 0 !important;
            display: block !important;
            position: absolute !important;
            top: 0 !important;
            left: 0 !important;
            width: 100% !important;
            height: auto !important;
          }
          .modal-container {
            width: 100% !important;
            max-width: 100% !important;
            border: none !important;
            box-shadow: none !important;
            background: none !important;
            margin: 0 !important;
            padding: 0 !important;
          }
          .modal-header, .modal-footer, #print-cert-btn {
            display: none !important;
          }
          #printable-certificate {
            border: 10px double #d4af37 !important;
            box-shadow: none !important;
            background: #1e1e1e !important;
            width: 100% !important;
            max-width: 100% !important;
            box-sizing: border-box !important;
            margin: 0 !important;
            padding: 50px !important;
            -webkit-print-color-adjust: exact !important;
            print-color-adjust: exact !important;
          }
        }
      </style>
    `;

    showModal('Certificado Oficial', certHtml, {
      confirmText: 'Cerrar',
      cancelText: '',
      onConfirm: () => {}
    });

    document.getElementById('print-cert-btn')?.addEventListener('click', () => {
      SoundEngine.playClick();
      window.print();
    });
  }

  // Register certificate event listeners
  document.getElementById('claim-cert-btn')?.addEventListener('click', () => showCertificateModal());
  document.getElementById('view-certificate-link')?.addEventListener('click', () => showCertificateModal());
}
