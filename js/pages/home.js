import Auth from '../auth.js';
import { renderNavbar, initNavbar } from '../components/navbar.js';
import { renderHero, initHero, renderCourseCard, renderCarousel, initCarousels, renderFooter, ICONS } from '../components/ui.js';
import { COURSES, CATEGORIES, getEnrolledCourses, getPublishedCourses, getCourseProgress, syncDataFromSupabase, getCategoryName } from '../data/mockData.js';
import { isSupabaseConfigured } from '../supabaseClient.js';
import Store from '../store.js';

export default async function renderHomePage(container) {
  if (!Auth.requireAuth()) return;

  // Sincronizar dinámicamente con Supabase al abrir el catálogo para tener la versión en caliente
  if (isSupabaseConfigured()) {
    try {
      await syncDataFromSupabase();
    } catch (err) {
      console.warn('[Home Catalog Sync Warning]', err);
    }
  }

  const user = Auth.getCurrentUser();
  const published = getPublishedCourses();
  const enrolled = getEnrolledCourses(user.id);

  // SEARCH FILTERING logic
  const query = Store.getState().searchQuery?.toLowerCase().trim() || '';
  if (query) {
    const filteredCourses = published.filter(c =>
      c.title.toLowerCase().includes(query) ||
      c.description.toLowerCase().includes(query) ||
      getCategoryName(c.categoryId).toLowerCase().includes(query)
    );

    const resultsCards = filteredCourses.map(c => renderCourseCard(c)).join('');

    container.innerHTML = `
      ${renderNavbar()}
      <div class="home-page page-container" style="padding-top: var(--navbar-height); padding-bottom: var(--space-xl)">
        <div class="section" style="max-width: var(--max-width); margin: 0 auto; padding-top: var(--space-xl)">
          <div class="section-header" style="margin-bottom: var(--space-xl); display: flex; justify-content: space-between; align-items: center;">
            <div>
              <h1 style="font-size: var(--fs-2xl); font-weight: 800; margin-bottom: var(--space-xs); background: linear-gradient(45deg, var(--text-primary), var(--text-muted)); -webkit-background-clip: text; -webkit-text-fill-color: transparent;">Resultados de búsqueda</h1>
              <p style="color: var(--text-muted)">Mostrando resultados para "${Store.getState().searchQuery}"</p>
            </div>
            <button class="btn btn-ghost btn-sm" id="clear-search-btn" style="border: 1px solid var(--border-color); border-radius: var(--radius-md);">Limpiar búsqueda</button>
          </div>
          
          ${filteredCourses.length > 0 ? `
            <div class="grid-auto">
              ${resultsCards}
            </div>
          ` : `
            <div style="background: rgba(255,255,255,0.01); border: 1.5px dashed rgba(255,255,255,0.08); border-radius: var(--radius-xl); padding: var(--space-3xl) var(--space-xl); text-align: center; backdrop-filter: blur(10px); max-width: 600px; margin: var(--space-2xl) auto;">
              <div style="font-size: 3rem; margin-bottom: var(--space-md)">🔍</div>
              <h3 style="font-size: var(--fs-lg); font-weight: 700; color: var(--text-primary); margin-bottom: var(--space-xs)">No se encontraron resultados</h3>
              <p style="color: var(--text-muted); font-size: var(--fs-sm); max-width: 400px; margin: 0 auto; line-height: 1.5;">No encontramos coincidencias para tu búsqueda. Prueba escribiendo otras palabras clave como "IA", "Diseño", o "Iluminación".</p>
            </div>
          `}
        </div>
        ${renderFooter()}
      </div>
    `;

    initNavbar();
    document.getElementById('clear-search-btn')?.addEventListener('click', () => {
      Store.setState('searchQuery', '');
      const appContainer = document.getElementById('app');
      if (appContainer) renderHomePage(appContainer);
    });
    initCarousels(); // bind hover and click listeners to cards
    return;
  }

  const heroCourse = published[0];

  // Build "Continuar aprendiendo" cards
  const continueCards = enrolled.map(c =>
    renderCourseCard(c, { showProgress: true, studentId: user.id })
  ).join('');

  // Build "Recomendados para ti" cards (courses not enrolled, max 5, not hero)
  const recommendedCourses = published
    .filter(c => !enrolled.some(e => e.id === c.id) && c.id !== heroCourse?.id)
    .sort(() => 0.5 - Math.random()) // Randomize slightly for variety
    .slice(0, 5);
  const recommendedCards = recommendedCourses.map(c => renderCourseCard(c)).join('');

  // Build "Nuevos cursos" cards (max 5)
  const newCourses = [...published]
    .sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0))
    .slice(0, 5);
  const newCards = newCourses.map(c => renderCourseCard(c)).join('');

  // Build "Más populares" cards (max 5)
  const popularCourses = [...published]
    .sort((a, b) => (b.studentCount || 0) - (a.studentCount || 0))
    .slice(0, 5);
  const popularCards = popularCourses.map(c => renderCourseCard(c)).join('');

  // Build dynamic carousels for EACH category in the database!
  const categoryCarouselsHtml = CATEGORIES.map(cat => {
    const catCourses = published.filter(c => c.categoryId === cat.id);
    let catCards = '';
    
    if (catCourses.length > 0) {
      catCards = catCourses.map(c => renderCourseCard(c)).join('');
    } else {
      // Tarjeta interactiva premium si la categoría aún no tiene contenidos
      catCards = `
        <div class="course-card-placeholder" style="flex: 0 0 calc(20% - var(--space-md)); min-width: 220px; aspect-ratio: 16/9; background: rgba(255,255,255,0.02); border: 1.5px dashed rgba(255,255,255,0.1); border-radius: var(--radius-md); display: flex; flex-direction: column; justify-content: center; align-items: center; padding: var(--space-md); text-align: center; color: var(--text-muted); cursor: pointer; transition: all 0.2s;" onclick="window.location.hash='#/editor'">
          <div style="font-size: var(--fs-xl); margin-bottom: 6px;">🎬</div>
          <div style="font-size: var(--fs-xs); font-weight: 700; color: var(--text-secondary);">Próximamente</div>
          <div style="font-size: 10px; color: var(--text-muted); margin-top: 2px;">Cursos de ${cat.name}</div>
        </div>
      `;
    }
    return renderCarousel(cat.name, catCards);
  }).join('');

  container.innerHTML = `
    ${renderNavbar()}
    <div class="home-page page-container">
      ${renderHero(heroCourse)}

      ${enrolled.length > 0 ? renderCarousel('Continuar aprendiendo', continueCards) : ''}
      ${recommendedCards ? renderCarousel('Recomendados para ti', recommendedCards) : ''}
      
      <!-- Carruseles Dinámicos de Categorías Oficiales -->
      ${categoryCarouselsHtml}

      ${renderCarousel('Nuevos cursos', newCards)}
      ${renderCarousel('Más populares', popularCards)}

      ${renderFooter()}
    </div>
  `;

  initNavbar();
  initHero(published.slice(0, 5));
  initCarousels();
}
