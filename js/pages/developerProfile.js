// ============================================
// DALYFLIX Developer Profile Page
// ============================================

import { renderNavbar } from '../components/navbar.js';

export default async function renderDeveloperProfile(container) {
  const navbarHtml = renderNavbar();

  const profileHtml = `
    <div class="page-container" style="padding-top: var(--navbar-height); min-height: 100vh;">
      ${navbarHtml}
      
      <main class="profile-main" style="max-width: 800px; margin: var(--space-4xl) auto; padding: 0 var(--space-xl);">
        <div class="card" style="background: var(--bg-card); border-top: 4px solid var(--accent-red); box-shadow: 0 10px 30px rgba(0,0,0,0.5);">
          <div class="card-body" style="padding: var(--space-3xl) var(--space-2xl); text-align: center;">
            
            <div style="margin-bottom: var(--space-xl);">
              <div style="width: 120px; height: 120px; border-radius: 50%; background: var(--bg-tertiary); margin: 0 auto; display: flex; align-items: center; justify-content: center; border: 3px solid var(--accent-red); font-size: 3rem; font-weight: bold; color: white;">
                DR
              </div>
            </div>
            
            <h1 style="font-size: 2.5rem; font-family: var(--font-display); letter-spacing: 1px; color: var(--text-primary); margin-bottom: var(--space-xs);">Dalila Rodríguez</h1>
            <p style="font-size: var(--fs-md); color: var(--accent-red); font-weight: var(--fw-semibold); margin-bottom: var(--space-xl);">Ingeniera de Software & Diseñadora UX/UI</p>
            
            <div style="text-align: left; margin-bottom: var(--space-xl); color: var(--text-secondary); line-height: 1.6;">
              <p style="margin-bottom: var(--space-md);">
                Hola, soy Dalila Rodríguez, la responsable técnica y creativa detrás de <strong>DALYFLIX</strong>. Especializada en la intersección entre desarrollo web de alto rendimiento y experiencias de usuario accesibles.
              </p>
              <p>
                Mi enfoque se centra en construir plataformas digitales inclusivas. Para este proyecto, implementé principios de <strong>Neurodidáctica</strong> y metodologías de diseño <strong>Desktop-First</strong> que permiten a los estudiantes mantener el foco y evitar la fatiga visual mediante gamificación y herramientas de accesibilidad (Alto contraste, modos de lectura para dislexia, filtros de daltonismo).
              </p>
            </div>
            
            <div style="display: flex; gap: var(--space-lg); justify-content: center; margin-top: var(--space-2xl); flex-wrap: wrap;">
              <a href="mailto:contacto@dalilarodriguez.com" class="btn btn-primary" style="text-decoration: none;">Contactar por Correo</a>
              <a href="#" class="btn btn-secondary" style="text-decoration: none;">
                <svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor" style="margin-right: 6px; vertical-align: middle;">
                  <path d="M19 0h-14c-2.761 0-5 2.239-5 5v14c0 2.761 2.239 5 5 5h14c2.762 0 5-2.239 5-5v-14c0-2.761-2.238-5-5-5zm-11 19h-3v-11h3v11zm-1.5-12.268c-.966 0-1.75-.79-1.75-1.764s.784-1.764 1.75-1.764 1.75.79 1.75 1.764-.783 1.764-1.75 1.764zm13.5 12.268h-3v-5.604c0-3.368-4-3.113-4 0v5.604h-3v-11h3v1.765c1.396-2.586 7-2.777 7 2.476v6.759z"/>
                </svg>
                LinkedIn
              </a>
              <a href="#" class="btn btn-secondary" style="text-decoration: none;">
                <svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor" style="margin-right: 6px; vertical-align: middle;">
                  <path d="M12 0c-6.626 0-12 5.373-12 12 0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23.957-.266 1.983-.399 3.003-.404 1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576 4.765-1.589 8.199-6.086 8.199-11.386 0-6.627-5.373-12-12-12z"/>
                </svg>
                GitHub
              </a>
              <a href="#/home" class="btn btn-outline" style="text-decoration: none;">Volver al Catálogo</a>
            </div>
            
          </div>
        </div>
      </main>
      
      <!-- Minimal footer -->
      <div style="text-align: center; padding: var(--space-xl); color: var(--text-muted); font-size: var(--fs-xs);">
        &copy; 2026 DALYFLIX by Dalila Rodríguez
      </div>
    </div>
  `;

  container.innerHTML = profileHtml;
  
  // Activate Navbar behavior if exists (scrolling)
  const nav = document.querySelector('.navbar');
  if (nav) {
    window.addEventListener('scroll', () => {
      if (window.scrollY > 20) nav.classList.add('scrolled');
      else nav.classList.remove('scrolled');
    });
  }
}
