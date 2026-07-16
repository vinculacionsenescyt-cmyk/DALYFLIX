// ============================================
// DALYFLIX SPA Router
// Hash-based routing with animated transitions
// ============================================

import SoundEngine from './sound.js';

const Router = (() => {
  const routes = {};
  let currentRoute = null;
  let appContainer = null;

  function register(path, handler) {
    routes[path] = handler;
  }

  function setContainer(el) {
    appContainer = el;
  }

  async function navigate(path, pushState = true) {
    if (currentRoute === path) return;

    // Play whoosh sound on navigation
    SoundEngine.playWhoosh();

    // Fade out current content
    if (appContainer && appContainer.children.length > 0) {
      appContainer.classList.add('page-exit-active');
      await new Promise(r => setTimeout(r, 200));
    }

    currentRoute = path;

    if (pushState) {
      window.location.hash = path;
    }

    // Find matching route
    let handler = null;
    let params = {};

    for (const [routePath, routeHandler] of Object.entries(routes)) {
      const match = matchRoute(routePath, path);
      if (match) {
        handler = routeHandler;
        params = match.params;
        break;
      }
    }

    if (!handler) {
      handler = routes['/404'] || routes['/login'];
    }

    if (handler && appContainer) {
      appContainer.innerHTML = '';
      appContainer.classList.remove('page-exit-active');
      appContainer.classList.add('page-enter');

      await handler(appContainer, params);

      // Trigger enter animation
      requestAnimationFrame(() => {
        appContainer.classList.remove('page-enter');
        appContainer.classList.add('page-enter-active');
        setTimeout(() => {
          appContainer.classList.remove('page-enter-active');
        }, 350);
      });

      // Scroll to top
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }

  function matchRoute(pattern, path) {
    // Convert route pattern to regex: /course/:id → /course/([^/]+)
    const paramNames = [];
    const regexStr = pattern.replace(/:([^/]+)/g, (_, name) => {
      paramNames.push(name);
      return '([^/]+)';
    });

    const regex = new RegExp(`^${regexStr}$`);
    const match = path.match(regex);

    if (match) {
      const params = {};
      paramNames.forEach((name, i) => {
        params[name] = match[i + 1];
      });
      return { params };
    }
    return null;
  }

  function init() {
    // Listen for hash changes
    window.addEventListener('hashchange', () => {
      const path = window.location.hash.slice(1) || '/login';
      navigate(path, false);
    });

    // Handle initial route
    const initialPath = window.location.hash.slice(1) || '/login';
    navigate(initialPath, false);
  }

  function getCurrentRoute() {
    return currentRoute;
  }

  return {
    register,
    navigate,
    init,
    setContainer,
    getCurrentRoute
  };
})();

export default Router;
