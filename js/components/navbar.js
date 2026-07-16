// ============================================
// DALYFLIX Navbar Component
// ============================================

import Auth from '../auth.js';
import Router from '../router.js';
import SoundEngine from '../sound.js';
import Store from '../store.js';

const ICONS = {
  search: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>`,
  bell: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.73 21a2 2 0 0 1-3.46 0"/></svg>`,
  user: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>`,
  settings: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06A1.65 1.65 0 0 0 4.68 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06A1.65 1.65 0 0 0 9 4.68a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z"/></svg>`,
  logout: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/></svg>`,
  volume: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M19.07 4.93a10 10 0 0 1 0 14.14M15.54 8.46a5 5 0 0 1 0 7.07"/></svg>`,
  volumeOff: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><line x1="23" y1="9" x2="17" y2="15"/><line x1="17" y1="9" x2="23" y2="15"/></svg>`
};

export function renderNavbar() {
  const user = Auth.getCurrentUser();
  if (!user) return '';

  const isAdmin = Auth.isAdmin();
  const isDocente = Auth.isDocente();
  const currentPath = Router.getCurrentRoute();

  const navLinks = [];
  navLinks.push({ path: '/home', label: 'Inicio' });
  navLinks.push({ path: '/courses', label: 'Cursos' });
  navLinks.push({ path: '/categories', label: 'Categorías' });
  navLinks.push({ path: '/library', label: 'Mi Lista' });
  if (isDocente) {
    navLinks.push({ path: '/editor', label: 'Crear Curso' });
  }
  if (isAdmin) {
    navLinks.push({ path: '/admin', label: 'Admin' });
  }

  return `
    <nav class="navbar" id="main-navbar">
      <a class="navbar-brand" data-nav="/home">DALYFLIX</a>
      <div class="navbar-nav">
        ${navLinks.map(link => `
          <a data-nav="${link.path}" class="${currentPath === link.path ? 'active' : ''}">${link.label}</a>
        `).join('')}
      </div>
      <div class="navbar-right">
        <div class="navbar-search">
          <span class="search-icon">${ICONS.search}</span>
          <input type="text" placeholder="Buscar cursos..." id="navbar-search-input" value="${Store.getState().searchQuery || ''}" autocomplete="off" />
        </div>
        <button class="navbar-icon-btn" id="notification-btn" title="Notificaciones">
          ${ICONS.bell}
          <span class="badge-dot"></span>
        </button>
        <div style="position:relative" id="avatar-container">
          <img src="${user.avatar}" alt="${user.name}" class="navbar-avatar" id="navbar-avatar" />
          <div class="avatar-dropdown" id="avatar-dropdown" style="display:none">
            <div style="padding: var(--space-md); border-bottom: 1px solid var(--border-color); display: flex; align-items: center; gap: var(--space-sm)">
              <img src="${user.avatar}" alt="" style="width:32px; height:32px; border-radius:50%; object-fit:cover;" />
              <div>
                <div style="font-size: var(--fs-sm); font-weight: 600">${user.name}</div>
                <div style="font-size: var(--fs-xs); color: var(--text-muted); text-transform: capitalize">${user.role}</div>
              </div>
            </div>
            <button class="avatar-dropdown-item" data-nav="/profile">${ICONS.user} Mi Perfil</button>
            ${(isAdmin || isDocente) ? `<button class="avatar-dropdown-item" data-nav="/analytics"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 3v18h18"/><path d="M18 17V9"/><path d="M13 17V5"/><path d="M8 17v-3"/></svg> Métricas y Analíticas</button>` : ''}
            ${isAdmin ? `<button class="avatar-dropdown-item" data-nav="/admin">${ICONS.settings} Configuración</button>` : ''}
            <button class="avatar-dropdown-item" id="toggle-sound">
              ${SoundEngine.isEnabled() ? ICONS.volume : ICONS.volumeOff}
              <span id="sound-label">${SoundEngine.isEnabled() ? 'Sonido: Activado' : 'Sonido: Desactivado'}</span>
            </button>
            <div class="avatar-dropdown-divider"></div>
            <button class="avatar-dropdown-item" id="logout-btn">${ICONS.logout} Cerrar Sesión</button>
          </div>
        </div>
      </div>
    </nav>
  `;
}

export function initNavbar() {
  const navbar = document.getElementById('main-navbar');
  if (!navbar) return;

  // Scroll effect
  let lastScroll = 0;
  window.addEventListener('scroll', () => {
    const scrolled = window.scrollY > 50;
    navbar.classList.toggle('scrolled', scrolled);
    lastScroll = window.scrollY;
  });

  // Navigation links
  navbar.querySelectorAll('[data-nav]').forEach(el => {
    el.addEventListener('click', (e) => {
      e.preventDefault();
      SoundEngine.playClick();
      Router.navigate(el.dataset.nav);
    });
    el.addEventListener('mouseenter', () => SoundEngine.playHover());
  });

  // Avatar dropdown
  const avatar = document.getElementById('navbar-avatar');
  const dropdown = document.getElementById('avatar-dropdown');
  const container = document.getElementById('avatar-container');

  if (avatar && dropdown) {
    avatar.addEventListener('click', (e) => {
      e.stopPropagation();
      SoundEngine.playClick();
      const isVisible = dropdown.style.display !== 'none';
      dropdown.style.display = isVisible ? 'none' : 'block';
    });

    document.addEventListener('click', (e) => {
      if (container && !container.contains(e.target)) {
        dropdown.style.display = 'none';
      }
    });
  }

  // Logout
  const logoutBtn = document.getElementById('logout-btn');
  if (logoutBtn) {
    logoutBtn.addEventListener('click', async () => {
      SoundEngine.playClick();
      await Auth.logout();
      Router.navigate('/login');
    });
  }

  // Toggle sound
  const toggleSoundBtn = document.getElementById('toggle-sound');
  if (toggleSoundBtn) {
    toggleSoundBtn.addEventListener('click', () => {
      const isEnabled = SoundEngine.isEnabled();
      SoundEngine.setEnabled(!isEnabled);
      SoundEngine.playToggle();
      const label = document.getElementById('sound-label');
      if (label) {
        label.textContent = !isEnabled ? 'Sonido: Activado' : 'Sonido: Desactivado';
      }
    });
  }

  // Search with Real-Time Filtering
  const searchInput = document.getElementById('navbar-search-input');
  if (searchInput) {
    searchInput.addEventListener('input', (e) => {
      const val = e.target.value;
      Store.setState('searchQuery', val);

      const currentPath = Router.getCurrentRoute();
      if (currentPath === '/home' || currentPath === '/courses' || currentPath === '/categories') {
        const appContainer = document.getElementById('app');
        if (appContainer) {
          import('../pages/home.js').then((homeMod) => {
            homeMod.default(appContainer).then(() => {
              const newInput = document.getElementById('navbar-search-input');
              if (newInput) {
                newInput.focus();
                newInput.setSelectionRange(newInput.value.length, newInput.value.length);
              }
            });
          });
        }
      }
    });

    searchInput.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        e.preventDefault();
        SoundEngine.playClick();
        Router.navigate('/home');
      }
    });
  }

  // Notification
  const notifBtn = document.getElementById('notification-btn');
  if (notifBtn) {
    notifBtn.addEventListener('click', () => {
      SoundEngine.playNotification();
    });
  }
}
