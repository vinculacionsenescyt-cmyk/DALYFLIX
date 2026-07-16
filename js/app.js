// ============================================
// DALYFLIX Application Entry Point
// ============================================

import Router from './router.js';
import SoundEngine from './sound.js';
import Store from './store.js';
// Auth import removed

// Pages
import renderLoginPage from './pages/login.js';
import renderHomePage from './pages/home.js';
import renderCourseDetailPage from './pages/courseDetail.js';
import renderLessonPlayerPage from './pages/lessonPlayer.js';
import renderLibraryPage from './pages/library.js';
import renderCourseEditorPage from './pages/courseEditor.js';
import renderAdminPanelPage from './pages/adminPanel.js?v=2';
import renderProfilePage from './pages/profile.js';
import renderPagosPage from './pages/pagos.js';
import renderAnalyticsPanelPage from './pages/analyticsPanel.js';

import renderDeveloperProfile from './pages/developerProfile.js';

// ── Initialize Application ──
function init() {
  // Initialize sound engine
  SoundEngine.init();


  // Restore sound preference
  const state = Store.getState();
  SoundEngine.setEnabled(state.soundEnabled !== false);

  // Sincronizar datos con Supabase al iniciar si está configurado
  import('./data/mockData.js').then(async (dataMod) => {
    try {
      await dataMod.syncDataFromSupabase();
    } catch(err) {
      // Silenced
    }
    // Start router
    Router.init();
  });

  // Set up router container
  const appContainer = document.getElementById('app');
  Router.setContainer(appContainer);

  // Register routes
  Router.register('/login', renderLoginPage);
  Router.register('/home', renderHomePage);
  Router.register('/courses', renderHomePage);
  Router.register('/categories', renderHomePage);
  Router.register('/course/:id', renderCourseDetailPage);
  Router.register('/lesson/:courseId/:lessonId', renderLessonPlayerPage);
  Router.register('/library', renderLibraryPage);
  Router.register('/editor', renderCourseEditorPage);
  Router.register('/admin', renderAdminPanelPage);
  Router.register('/analytics', renderAnalyticsPanelPage);
  Router.register('/profile', renderProfilePage);
  Router.register('/pagos/:courseId', renderPagosPage);
  Router.register('/developer', renderDeveloperProfile);

  // Handle intro animation
  const introOverlay = document.getElementById('intro-overlay');
  const startBtn = document.getElementById('start-btn');
  const startScreen = document.getElementById('start-screen');
  const introLogoAnim = document.getElementById('intro-logo-anim');
  
  if (introOverlay && startBtn) {
    startBtn.addEventListener('click', () => {
      // Play interaction sound and Ta-Dum
      SoundEngine.playClick();
      SoundEngine.playTaDum();
      
      // Hide start screen, show animation
      startScreen.style.display = 'none';
      introLogoAnim.style.display = 'block';
      
      setTimeout(() => {
        introOverlay.classList.add('fade-out');
        setTimeout(() => {
          introOverlay.remove();
        }, 800);
      }, 2500);
    });
  }

  // Router.init() is now called after syncDataFromSupabase() resolves.
}

// Wait for DOM
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', init);
} else {
  init();
}
