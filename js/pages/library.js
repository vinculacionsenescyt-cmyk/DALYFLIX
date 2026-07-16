// ============================================
// DALYFLIX Library Page — Mi Biblioteca
// ============================================

import Auth from '../auth.js';
import Router from '../router.js';
import SoundEngine from '../sound.js';
import { renderNavbar, initNavbar } from '../components/navbar.js';
import { renderCourseCard, renderCarousel, initCarousels, renderFooter, ICONS } from '../components/ui.js';
import {
  getEnrolledCourses, getCourseProgress, getModulesByCourse,
  getLessonsByModule, getResourcesByLesson, RESOURCES
} from '../data/mockData.js';

export default async function renderLibraryPage(container) {
  if (!Auth.requireAuth()) return;
  const user = Auth.getCurrentUser();
  const enrolled = getEnrolledCourses(user.id);

  // Gather all resources from enrolled courses
  const allResources = [];
  enrolled.forEach(course => {
    const modules = getModulesByCourse(course.id);
    modules.forEach(mod => {
      const lessons = getLessonsByModule(mod.id);
      lessons.forEach(lesson => {
        const resources = getResourcesByLesson(lesson.id);
        resources.forEach(r => {
          allResources.push({ ...r, courseName: course.title });
        });
      });
    });
  });

  const enrolledCards = enrolled.map(c =>
    renderCourseCard(c, { showProgress: true, studentId: user.id, size: 'large' })
  ).join('');

  container.innerHTML = `
    ${renderNavbar()}
    <div class="library-page page-container">
      <div class="library-header">
        <h1 class="library-title">Mi Biblioteca</h1>
        <div class="library-search-bar">
          <div class="library-search-input">
            <div class="navbar-search" style="width:100%">
              <span class="search-icon">${ICONS.search || `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>`}</span>
              <input type="text" placeholder="Buscar en tus cursos y archivos..." class="form-input" id="library-search" style="padding-left:2.2rem" />
            </div>
          </div>
          <div class="library-filters" id="library-filters">
            <button class="chip active" data-filter="all">Todos</button>
            <button class="chip" data-filter="video">${ICONS.video} Video</button>
            <button class="chip" data-filter="pdf">${ICONS.doc} PDF</button>
            <button class="chip" data-filter="doc">${ICONS.doc} Docs</button>
            <button class="chip" data-filter="slides">${ICONS.doc} Slides</button>
          </div>
        </div>
      </div>

      ${enrolled.length > 0 ? renderCarousel('Mis Cursos', enrolledCards, { linkText: 'Ver Todos', linkPath: '/home' }) : `
        <div class="empty-state">
          <div class="empty-state-icon">📚</div>
          <div class="empty-state-title">No tienes cursos inscritos</div>
          <div class="empty-state-text">Explora el catálogo y comienza a aprender hoy.</div>
          <button class="btn btn-primary" style="margin-top:var(--space-lg)" data-nav="/home">Explorar Cursos</button>
        </div>
      `}

      <div class="section">
        <div class="section-header">
          <h2 class="section-title">Mis Archivos</h2>
        </div>
        <div class="library-files-list" id="files-list">
          ${allResources.length > 0 ? allResources.map(r => {
            const iconClass = `resource-icon-${r.type}`;
            const typeLabels = { pdf: 'PDF', doc: 'Documento', slides: 'Presentación', sheet: 'Hoja de Cálculo', video: 'Video' };
            const originLabel = r.origin === 'drive' ? 'Google Drive' : 'Plataforma';
            const actionBtn = r.type === 'video' ?
              `<a href="${r.externalUrl}" target="_blank" class="btn btn-primary btn-sm">${ICONS.play} Ver Ahora</a>` :
              `<a href="${r.externalUrl}" target="_blank" class="btn btn-primary btn-sm">⬇ Descargar</a>`;

            return `
              <div class="resource-item" data-type="${r.type}">
                <div class="resource-icon ${iconClass}">
                  ${r.type === 'video' ? ICONS.video : ICONS.doc}
                </div>
                <div class="resource-info">
                  <div class="resource-name">${r.title}</div>
                  <div class="resource-meta">${r.size || (r.duration || '')} · ${r.courseName}</div>
                </div>
                <div class="resource-actions">
                  <span class="badge badge-outline" style="font-size:0.65rem">${originLabel}</span>
                  <a href="${r.externalUrl}" target="_blank" class="btn btn-outline btn-sm btn-icon" title="Vista previa">👁</a>
                  ${actionBtn}
                </div>
              </div>
            `;
          }).join('') : `
            <div class="empty-state" style="padding:var(--space-2xl)">
              <div class="empty-state-title">No hay archivos disponibles</div>
              <div class="empty-state-text">Los archivos de tus cursos aparecerán aquí.</div>
            </div>
          `}
        </div>

        ${allResources.length > 5 ? `
          <div style="text-align:center; margin-top:var(--space-xl)">
            <button class="btn btn-outline" id="load-more-btn">Cargar Más ${ICONS.chevronDown}</button>
          </div>
        ` : ''}
      </div>

      ${renderFooter()}
    </div>
  `;

  initNavbar();
  initCarousels();

  // Filter chips
  document.querySelectorAll('#library-filters .chip').forEach(chip => {
    chip.addEventListener('click', () => {
      SoundEngine.playClick();
      document.querySelectorAll('#library-filters .chip').forEach(c => c.classList.remove('active'));
      chip.classList.add('active');
      const filter = chip.dataset.filter;
      document.querySelectorAll('#files-list .resource-item').forEach(item => {
        if (filter === 'all' || item.dataset.type === filter) {
          item.style.display = 'flex';
        } else {
          item.style.display = 'none';
        }
      });
    });
  });

  // Search
  document.getElementById('library-search')?.addEventListener('input', (e) => {
    const query = e.target.value.toLowerCase();
    document.querySelectorAll('#files-list .resource-item').forEach(item => {
      const name = item.querySelector('.resource-name')?.textContent.toLowerCase() || '';
      item.style.display = name.includes(query) ? 'flex' : 'none';
    });
  });

  // Nav links
  document.querySelectorAll('[data-nav]').forEach(el => {
    el.addEventListener('click', (e) => {
      e.preventDefault();
      SoundEngine.playClick();
      Router.navigate(el.dataset.nav);
    });
  });
}
