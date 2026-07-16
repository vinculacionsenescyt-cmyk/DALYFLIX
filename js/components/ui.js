// ============================================
// DALYFLIX Hero, Carousel, CourseCard, Footer, Modal, Toast Components
// ============================================

import Router from '../router.js';
import SoundEngine from '../sound.js';
import Auth from '../auth.js';
import { getDocenteName, getCategoryName, getCourseProgress, getModulesByCourse } from '../data/mockData.js';

// ── SVG Icons ──
const ICONS = {
  play: `<svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor"><polygon points="5 3 19 12 5 21 5 3"/></svg>`,
  info: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><line x1="12" y1="16" x2="12" y2="12"/><line x1="12" y1="8" x2="12.01" y2="8"/></svg>`,
  chevronLeft: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="15 18 9 12 15 6"/></svg>`,
  chevronRight: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="9 18 15 12 9 6"/></svg>`,
  chevronDown: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="6 9 12 15 18 9"/></svg>`,
  chevronUp: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="18 15 12 9 6 15"/></svg>`,
  star: `<svg width="14" height="14" viewBox="0 0 24 24" fill="#f5c518" stroke="#f5c518" stroke-width="1"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>`,
  video: `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polygon points="23 7 16 12 23 17 23 7"/><rect x="1" y="5" width="15" height="14" rx="2" ry="2"/></svg>`,
  doc: `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/></svg>`,
  chart: `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="18" y1="20" x2="18" y2="10"/><line x1="12" y1="20" x2="12" y2="4"/><line x1="6" y1="20" x2="6" y2="14"/></svg>`,
  check: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polyline points="20 6 9 17 4 12"/></svg>`,
  close: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>`,
  plus: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>`,
  arrowRight: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="5" y1="12" x2="19" y2="12"/><polyline points="12 5 19 12 12 19"/></svg>`,
  clock: `<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>`,
  lock: `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="11" width="18" height="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>`,
  playCircle: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><polygon points="10 8 16 12 10 16 10 8" fill="currentColor"/></svg>`,
  checkCircle: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="var(--success)" stroke-width="2"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/></svg>`,
  bookmark: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z"/></svg>`,
  share: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><line x1="8.59" y1="13.51" x2="15.42" y2="17.49"/><line x1="15.41" y1="6.51" x2="8.59" y2="10.49"/></svg>`,
};

export { ICONS };

// ── HERO BANNER ──
export function renderHero(course) {
  if (!course) {
    return `
      <div class="hero" id="hero-banner" style="background: var(--bg-secondary)">
        <div class="hero-content" style="padding-top: var(--space-3xl)">
          <h1 class="hero-title">¡Bienvenido/a a DALYFLIX!</h1>
          <p class="hero-description">Explora los cursos interactivos de la maestría o ingresa al Panel de Administración si eres administrador.</p>
        </div>
      </div>
    `;
  }
  const docente = getDocenteName(course.docenteId);
  const modules = getModulesByCourse(course.id);
  
  return `
    <div class="hero" id="hero-banner">
      <div class="hero-bg" style="background-image: url('${course.coverImage}')"></div>
      <div class="hero-content">
        <div style="display: flex; gap: 8px; margin-bottom: 12px; flex-wrap: wrap;">
          ${(course.badges || []).map(b => `<span class="hero-badge" style="background: var(--accent-red); color: white; padding: 4px 8px; font-size: 10px; font-weight: bold; border-radius: 4px; text-transform: uppercase; letter-spacing: 1px;">${b}</span>`).join('')}
          ${(!course.badges || course.badges.length === 0) ? `<span class="hero-badge">EXCLUSIVO DALYFLIX</span>` : ''}
        </div>
        <h1 class="hero-title">${course.title}</h1>
        
        <div style="display: flex; gap: 15px; align-items: center; font-size: var(--fs-sm); font-weight: 600; margin-bottom: 15px; color: var(--text-dim);">
          <span style="color: #f5c518;">★★★★★ ${course.rating}</span>
          <span>${course.duration}</span>
          <span>${modules.length} módulos</span>
          <span>${course.level}</span>
          <span style="border: 1px solid var(--text-dim); padding: 1px 6px; border-radius: 4px; font-size: 11px;">Certificación</span>
        </div>
        
        <p class="hero-description">${course.description}</p>
        <p style="color: var(--text-secondary); margin-bottom: var(--space-xl); font-size: var(--fs-sm);"><strong>Instructor:</strong> ${docente}</p>
        
        <div class="hero-actions">
          <button class="btn btn-primary btn-lg" data-course="${course.id}" id="hero-play-btn">
            ${ICONS.play} Comenzar Curso
          </button>
          <button class="btn btn-secondary btn-lg" data-course="${course.id}" id="hero-info-btn">
            ${ICONS.info} Más Información
          </button>
        </div>
      </div>
    </div>
  `;
}

export function initHero(featuredCourses = []) {
  const playBtn = document.getElementById('hero-play-btn');
  const infoBtn = document.getElementById('hero-info-btn');
  
  const setupBtnListeners = (playEl, infoEl) => {
    if (playEl) {
      playEl.onclick = () => {
        SoundEngine.playClick();
        Router.navigate(`/course/${playEl.dataset.course}`);
      };
    }
    if (infoEl) {
      infoEl.onclick = () => {
        SoundEngine.playClick();
        Router.navigate(`/course/${infoEl.dataset.course}`);
      };
    }
  };

  setupBtnListeners(playBtn, infoBtn);

  if (featuredCourses.length <= 1) return;

  // Slideshow logic
  let currentIndex = 0;
  const heroBanner = document.getElementById('hero-banner');
  if (!heroBanner) return;

  const bgEl = heroBanner.querySelector('.hero-bg');
  const titleEl = heroBanner.querySelector('.hero-title');
  const descEl = heroBanner.querySelector('.hero-description');
  const actionsEl = heroBanner.querySelector('.hero-actions');

  if (window.heroSlideshowInterval) {
    clearInterval(window.heroSlideshowInterval);
  }
}

// ── COURSE CARD ──
export function renderCourseCard(course, options = {}) {
  const { showProgress = false, studentId = null, size = 'normal' } = options;
  let progressHtml = '';

  if (showProgress && studentId) {
    const progress = getCourseProgress(course.id, studentId);
    progressHtml = `
      <div class="course-card-progress">
        <div class="course-card-progress-fill" style="width: ${progress.percentage}%"></div>
      </div>
    `;
  }

  const contentIcon = course.contentType === 'video' ? ICONS.video :
                      course.contentType === 'documental' ? ICONS.doc : ICONS.chart;

  return `
    <div class="course-card" data-course-id="${course.id}" data-nav="/course/${course.id}" ${size === 'large' ? 'style="width: 400px"' : ''}>
      ${progressHtml}
      
      <div style="position: absolute; top: 10px; right: 10px; z-index: 20; display: flex; flex-direction: column; gap: 4px; align-items: flex-end;">
        ${(course.badges || []).map(b => `<span style="background: var(--accent-red); color: white; padding: 2px 6px; font-size: 10px; font-weight: bold; border-radius: 4px; text-transform: uppercase;">${b}</span>`).join('')}
      </div>

      <img src="${course.coverImage}" alt="${course.title}" class="course-card-image" loading="lazy" />
      <div class="course-card-overlay">
        <h4 style="font-size: var(--fs-md); margin-bottom: var(--space-xs); line-height: 1.2">${course.title}</h4>
        <div style="display: flex; justify-content: space-between; align-items: center; font-size: var(--fs-xs); color: var(--text-dim)">
          <span style="display:flex; align-items:center; gap:4px">
            <span style="color:#f5c518">${ICONS.star}</span> ${course.rating}
          </span>
          <span style="display:flex; align-items:center; gap:4px">
            ${contentIcon} ${course.level}
          </span>
        </div>
      </div>
    </div>
  `;
}

// ── CAROUSEL ──
export function renderCarousel(title, items, options = {}) {
  const { linkText = '', linkPath = '' } = options;
  const id = 'carousel-' + title.replace(/\s/g, '-').toLowerCase();

  return `
    <div class="section">
      <div class="section-header">
        <h2 class="section-title">${title}</h2>
        ${linkText ? `<a class="section-link" data-nav="${linkPath}">${linkText} ${ICONS.arrowRight}</a>` : ''}
      </div>
      <div class="carousel-container" id="${id}">
        <button class="carousel-btn carousel-btn-prev" data-carousel="${id}" data-dir="prev">${ICONS.chevronLeft}</button>
        <div class="carousel-track">
          ${items}
        </div>
        <button class="carousel-btn carousel-btn-next" data-carousel="${id}" data-dir="next">${ICONS.chevronRight}</button>
      </div>
    </div>
  `;
}

export function initCarousels() {
  document.querySelectorAll('.carousel-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      SoundEngine.playClick();
      const containerId = btn.dataset.carousel;
      const container = document.getElementById(containerId);
      if (!container) return;
      const track = container.querySelector('.carousel-track');
      const scrollAmount = 300;
      if (btn.dataset.dir === 'next') {
        track.scrollBy({ left: scrollAmount, behavior: 'smooth' });
      } else {
        track.scrollBy({ left: -scrollAmount, behavior: 'smooth' });
      }
    });
  });

  // Course card hover and click
  document.querySelectorAll('.course-card').forEach(card => {
    card.addEventListener('mouseenter', () => SoundEngine.playHover());
    card.addEventListener('click', () => {
      SoundEngine.playClick();
      const nav = card.dataset.nav;
      if (nav) Router.navigate(nav);
    });
  });

  // Section links
  document.querySelectorAll('.section-link[data-nav]').forEach(el => {
    el.addEventListener('click', (e) => {
      e.preventDefault();
      SoundEngine.playClick();
      Router.navigate(el.dataset.nav);
    });
  });
}

// ── FOOTER ──
export function renderFooter() {
  return `
    <footer class="footer">
      <div class="footer-content">
        <div>
          <span class="footer-brand">DALYFLIX</span>
          <p class="footer-copy" style="margin-top:var(--space-sm)">© 2026 DALYFLIX. Plataforma Educativa Premium.</p>
          <p style="margin-top:var(--space-xs); font-size:var(--fs-xs); color:var(--text-muted);">
            Responsable, Diseñadora y Desarrolladora: <strong><a href="#/developer" style="color: inherit; text-decoration: underline;">Dalila Rodríguez</a></strong>
          </p>
        </div>
        <div class="footer-links">
          <a href="#">Centro de Ayuda</a>
          <a href="#">Términos de Uso</a>
          <a href="#">Privacidad</a>
          <a href="#">Contacto</a>
        </div>
      </div>
    </footer>
  `;
}

// ── MODAL ──
export function showModal(title, contentHtml, options = {}) {
  const { onConfirm, confirmText = 'Confirmar', cancelText = 'Cancelar', showFooter = true } = options;

  const overlay = document.createElement('div');
  overlay.className = 'modal-overlay';
  overlay.id = 'active-modal';
  overlay.innerHTML = `
    <div class="modal">
      <div class="modal-header">
        <h3 class="modal-title">${title}</h3>
        <button class="modal-close" id="modal-close-btn">${ICONS.close}</button>
      </div>
      <div class="modal-body">${contentHtml}</div>
      ${showFooter ? `
        <div class="modal-footer">
          <button class="btn btn-ghost" id="modal-cancel-btn">${cancelText}</button>
          <button class="btn btn-primary" id="modal-confirm-btn">${confirmText}</button>
        </div>
      ` : ''}
    </div>
  `;

  document.body.appendChild(overlay);

  const close = () => {
    SoundEngine.playClick();
    overlay.remove();
  };

  overlay.querySelector('#modal-close-btn').addEventListener('click', close);
  if (showFooter) {
    overlay.querySelector('#modal-cancel-btn').addEventListener('click', close);
    overlay.querySelector('#modal-confirm-btn').addEventListener('click', () => {
      if (onConfirm) onConfirm();
      close();
    });
  }

  overlay.addEventListener('click', (e) => {
    if (e.target === overlay) close();
  });

  return { close, overlay };
}

// ── TOAST ──
let toastContainer = null;

export function showToast(message, type = 'info', title = '', soundOverride = null) {
  if (!toastContainer) {
    toastContainer = document.createElement('div');
    toastContainer.className = 'toast-container';
    document.body.appendChild(toastContainer);
  }

  const toastIcons = {
    success: `<span style="color:var(--success)">${ICONS.checkCircle}</span>`,
    error: `<span style="color:var(--accent-red)">${ICONS.close}</span>`,
    warning: `<span style="color:var(--warning)">${ICONS.info}</span>`,
    info: `<span style="color:var(--info)">${ICONS.info}</span>`
  };

  const titleMap = {
    success: 'Éxito',
    error: 'Error',
    warning: 'Advertencia',
    info: 'Información'
  };

  const toast = document.createElement('div');
  toast.className = `toast toast-${type}`;
  toast.innerHTML = `
    <span class="toast-icon">${toastIcons[type] || toastIcons.info}</span>
    <div class="toast-content">
      <div class="toast-title">${title || titleMap[type]}</div>
      <div class="toast-message">${message}</div>
    </div>
    <button class="toast-close">${ICONS.close}</button>
  `;

  toastContainer.appendChild(toast);

  // Sound
  if (soundOverride) {
    if (soundOverride !== 'silent') {
      soundOverride();
    }
  } else {
    if (type === 'success') SoundEngine.playAchievement();
    else if (type === 'error') SoundEngine.playError();
    else SoundEngine.playNotification();
  }

  // Close button
  toast.querySelector('.toast-close').addEventListener('click', () => {
    toast.classList.add('exit');
    setTimeout(() => toast.remove(), 300);
  });

  // Auto dismiss
  setTimeout(() => {
    if (toast.parentNode) {
      toast.classList.add('exit');
      setTimeout(() => toast.remove(), 300);
    }
  }, 4000);
}
