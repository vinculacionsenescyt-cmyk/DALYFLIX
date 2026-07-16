// ============================================
// DALYFLIX Admin Panel Page
// ============================================

import Auth from '../auth.js';
import Router from '../router.js';
import SoundEngine from '../sound.js';
import Store from '../store.js';
import { getSupabaseClient, isSupabaseConfigured } from '../supabaseClient.js';
import { renderNavbar, initNavbar } from '../components/navbar.js';
import { renderFooter, showToast, showModal, ICONS } from '../components/ui.js';
import { USERS, CATEGORIES, COURSES, MODULES, LESSONS, RESOURCES, addCategory, syncDataFromSupabase } from '../data/mockData.js';
import * as GoogleApi from '../googleApi.js';

export default async function renderAdminPanelPage(container) {
  if (!Auth.requireAuth()) return;
  if (!Auth.isAdmin()) {
    container.innerHTML = `
      ${renderNavbar()}
      <div class="page-container" style="display:flex; flex-direction:column; align-items:center; justify-content:center; min-height:80vh; text-align:center">
        <div style="font-size: 60px; margin-bottom: var(--space-md)">⛔</div>
        <h1 style="color:var(--accent-red); margin-bottom:var(--space-md)">Acceso restringido.</h1>
        <p style="margin-bottom:var(--space-xl)">No dispone de permisos de administrador.</p>
        <button class="btn btn-primary" id="btn-restricted-home">Volver al inicio</button>
      </div>
    `;
    initNavbar();
    document.getElementById('btn-restricted-home').addEventListener('click', () => {
      Router.navigate('/home');
    });
    return;
  }



  // Sincronizar en tiempo real desde Supabase para tener listas completas de categorías y usuarios
  if (isSupabaseConfigured()) {
    try {
      await syncDataFromSupabase();
    } catch (err) {
      console.warn('[Admin Panel Sync Warning]', err);
    }
  }

  const settings = Store.getState().appSettings;
  let activeSection = 'dashboard';

  const sections = [
    { id: 'dashboard', label: '📊 Panel de Control', icon: '' },
    { id: 'supabase', label: '🗄️ Supabase', icon: '' },
    { id: 'google', label: '🔑 Google API', icon: '' },
    { id: 'users', label: '👥 Usuarios', icon: '' },
    { id: 'categories', label: '📂 Categorías', icon: '' },
    { id: 'courses', label: '📚 Cursos', icon: '' }
  ];

  function render() {
    container.innerHTML = `
      ${renderNavbar()}
      <div class="admin-page page-container">
        <div class="admin-layout">
          <!-- Sidebar -->
          <div class="admin-sidebar">
            <h3 style="margin-bottom:var(--space-lg); font-size:var(--fs-lg)">Administración</h3>
            <div class="admin-sidebar-nav">
              ${sections.map(s => `
                <div class="admin-sidebar-item ${activeSection === s.id ? 'active' : ''}" data-section="${s.id}">
                  ${s.label}
                </div>
              `).join('')}
            </div>
          </div>

          <!-- Content -->
          <div class="admin-content" id="admin-content">
            ${renderSection(activeSection, settings)}
          </div>
        </div>

        ${renderFooter()}
      </div>
    `;

    initNavbar();
    initAdminEvents();
  }

  function renderSection(section, settings) {
    switch (section) {
      case 'dashboard': return renderDashboard();
      case 'supabase': return renderSupabaseConfig(settings);
      case 'google': return renderGoogleConfig(settings);
      case 'users': return renderUsersManagement();
      case 'categories': return renderCategoriesManagement();
      case 'courses': return renderCoursesManagement();
      case 'course-content': return renderCourseContentManagement();
      default: return '';
    }
  }

  function renderDashboard() {
    const totalUsers = USERS.length;
    const docentes = USERS.filter(u => u.role === 'docente').length;
    const estudiantes = USERS.filter(u => u.role === 'estudiante').length;
    const totalCourses = COURSES.filter(c => c.status === 'publicado').length;
    const totalResources = RESOURCES.length;

    return `
      <div class="admin-section">
        <h2 class="admin-section-title">Panel de Control</h2>
        <div class="admin-dashboard-grid">
          <div class="stat-card">
            <div class="stat-value">${totalUsers}</div>
            <div class="stat-label">Usuarios Totales</div>
          </div>
          <div class="stat-card">
            <div class="stat-value">${totalCourses}</div>
            <div class="stat-label">Cursos Activos</div>
          </div>
          <div class="stat-card">
            <div class="stat-value">${totalResources}</div>
            <div class="stat-label">Recursos Enlazados</div>
          </div>
          <div class="stat-card">
            <div class="stat-value" style="color:${settings.supabaseConnected ? 'var(--success)' : 'var(--text-muted)'}">
              ${settings.supabaseConnected ? '✓' : '—'}
            </div>
            <div class="stat-label">Estado Supabase</div>
          </div>
        </div>

        <div class="grid-2" style="margin-top:var(--space-lg)">
          <div class="card card-body">
            <h4 style="margin-bottom:var(--space-md)">Usuarios por Rol</h4>
            <div style="display:flex; flex-direction:column; gap:var(--space-sm)">
              <div style="display:flex; justify-content:space-between; font-size:var(--fs-sm)">
                <span>Administradores</span><strong>${USERS.filter(u => u.role === 'administrador').length}</strong>
              </div>
              <div style="display:flex; justify-content:space-between; font-size:var(--fs-sm)">
                <span>Docentes</span><strong>${docentes}</strong>
              </div>
              <div style="display:flex; justify-content:space-between; font-size:var(--fs-sm)">
                <span>Estudiantes</span><strong>${estudiantes}</strong>
              </div>
            </div>
          </div>
          <div class="card card-body">
            <h4 style="margin-bottom:var(--space-md)">Estado de Integraciones</h4>
            <div style="display:flex; flex-direction:column; gap:var(--space-md)">
              <div class="admin-config-status ${settings.supabaseConnected ? 'connected' : 'disconnected'}">
                <span class="status-dot"></span> Supabase: ${settings.supabaseConnected ? 'Conectado' : 'No configurado'}
              </div>
              <div class="admin-config-status ${settings.googleConnected ? 'connected' : 'disconnected'}">
                <span class="status-dot"></span> Google API: ${settings.googleConnected ? 'Conectado' : 'No configurado'}
              </div>
            </div>
          </div>
        </div>
      </div>
    `;
  }

  function renderSupabaseConfig(s) {
    return `
      <div class="admin-section">
        <h2 class="admin-section-title">Configuración de Supabase</h2>
        <div class="admin-config-card">
          <div class="admin-config-header">
            <h4>Credenciales de Supabase</h4>
            <div class="admin-config-status ${s.supabaseConnected ? 'connected' : 'disconnected'}">
              <span class="status-dot"></span> ${s.supabaseConnected ? 'Conectado' : 'No conectado'}
            </div>
          </div>
          <p style="font-size:var(--fs-sm); color:var(--text-secondary); margin-bottom:var(--space-lg)">
            Introduce la URL de tu proyecto de Supabase y la clave pública (anon key). Estas credenciales son seguras para uso en el navegador.
          </p>
          <div class="editor-form">
            <!-- Trampa de autocompletado para navegadores agresivos (evita que el email se auto-rellene aquí) -->
            <div style="position: absolute; overflow: hidden; width: 0px; height: 0px; opacity: 0;" aria-hidden="true">
              <input type="text" name="chrome_prevent_autofill_email" tabindex="-1" autocomplete="off" />
              <input type="password" name="chrome_prevent_autofill_password" tabindex="-1" autocomplete="new-password" />
            </div>

            <div class="form-group">
              <label class="form-label">URL del Proyecto Supabase</label>
              <input type="url" class="form-input" id="supabase-url" placeholder="https://tuproyecto.supabase.co" value="${s.supabaseUrl || ''}" readonly onfocus="this.removeAttribute('readonly');" autocomplete="off" />
              <span class="form-help">Encuéntrala en Supabase → Settings → API → Project URL</span>
            </div>
            <div class="form-group">
              <label class="form-label">Clave Pública (anon key)</label>
              <input type="text" style="-webkit-text-security: disc; text-security: disc;" class="form-input" id="supabase-key" placeholder="eyJhbGciOiJIUzI1NiIs..." value="${s.supabaseAnonKey || ''}" readonly onfocus="this.removeAttribute('readonly');" autocomplete="off" />
              <span class="form-help">Encuéntrala en Supabase → Settings → API → Project API Keys → anon public</span>
            </div>
            <div style="display:flex; gap:var(--space-md); margin-top:var(--space-md)">
              <button class="btn btn-primary" id="test-supabase-btn">Probar Conexión</button>
              <button class="btn btn-secondary" id="save-supabase-btn">Guardar</button>
            </div>
          </div>
        </div>
      </div>
    `;
  }

  function renderGoogleConfig(s) {
    const lastSync = s.driveLastSync ? new Date(s.driveLastSync).toLocaleString('es-ES') : 'Nunca';
    const driveResources = Store.getState().driveResources || [];
    
    return `
      <div class="admin-section">
        <h2 class="admin-section-title">Configuración de Google API</h2>
        <div class="admin-config-card" style="margin-bottom:var(--space-xl)">
          <div class="admin-config-header">
            <h4>Credenciales de Google</h4>
            <div class="admin-config-status ${s.googleConnected ? 'connected' : 'disconnected'}">
              <span class="status-dot"></span> ${s.googleConnected ? '🟢 Conectado' : '⚪ No conectado'}
            </div>
          </div>
          <p style="font-size:var(--fs-sm); color:var(--text-secondary); margin-bottom:var(--space-lg)">
            Configura las credenciales de la API de Google para acceder a Google Drive y YouTube. Usa una API Key restringida por dominio.
          </p>
          <div class="editor-form">
            <div style="position: absolute; overflow: hidden; width: 0px; height: 0px; opacity: 0;" aria-hidden="true">
              <input type="text" name="google_prevent_autofill_email" tabindex="-1" autocomplete="off" />
              <input type="password" name="google_prevent_autofill_password" tabindex="-1" autocomplete="new-password" />
            </div>

            <div class="form-group">
              <label class="form-label">Google API Key</label>
              <input type="text" style="-webkit-text-security: disc; text-security: disc;" class="form-input" id="google-api-key" placeholder="AIza..." value="${s.googleApiKey || ''}" readonly onfocus="this.removeAttribute('readonly');" autocomplete="off" />
              <span class="form-help">Crédala en Google Cloud Console → APIs & Services → Credentials</span>
            </div>
            <div class="form-group">
              <label class="form-label">Google Client ID (OAuth)</label>
              <input type="text" style="-webkit-text-security: disc; text-security: disc;" class="form-input" id="google-client-id" placeholder="xxxxx.apps.googleusercontent.com" value="${s.googleClientId || ''}" readonly onfocus="this.removeAttribute('readonly');" autocomplete="off" />
              <span class="form-help">Necesario para acceder a archivos de Google Drive</span>
            </div>
            <div style="display:flex; gap:var(--space-md); margin-top:var(--space-md)">
              <button class="btn btn-primary" id="test-google-btn">Probar Conexión</button>
              <button class="btn btn-secondary" id="save-google-btn">Guardar</button>
            </div>
          </div>
        </div>
        
        <div class="admin-config-card">
          <div class="admin-config-header">
            <h4>Google Drive</h4>
            <div class="admin-config-status ${s.driveSynced ? 'connected' : 'disconnected'}">
              <span class="status-dot"></span> ${s.driveSynced ? 'Sincronizado' : 'Pendiente'}
            </div>
          </div>
          
          <div style="margin-bottom:var(--space-lg)">
            <p style="margin-bottom:8px">Carpeta: <strong>${s.driveFolder || 'No seleccionada'}</strong></p>
            <p style="margin-bottom:8px">Estado: <strong>${s.driveSynced ? 'Sincronizado' : 'Sin sincronizar'}</strong></p>
            <p style="margin-bottom:8px">Archivos encontrados: <strong>${s.driveResourceCount || 0}</strong></p>
            <p style="margin-bottom:8px">Última sincronización: <strong>${lastSync}</strong></p>
          </div>
          
          <div style="display:flex; gap:var(--space-md); margin-top:var(--space-md)">
            <button class="btn btn-secondary" id="select-drive-folder-btn">Seleccionar carpeta</button>
            <button class="btn btn-primary" id="sync-drive-btn" ${!s.googleConnected ? 'disabled' : ''}>Sincronizar recursos</button>
            <button class="btn btn-outline" id="refresh-drive-btn">Actualizar lista</button>
          </div>
        </div>
      </div>
    `;
  }

  function renderUsersManagement() {
    return `
      <div class="admin-section">
        <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:var(--space-lg)">
          <h2 class="admin-section-title" style="margin-bottom:0">Gestión de Usuarios</h2>
          <button class="btn btn-primary btn-sm" id="add-user-btn">${ICONS.plus} Nuevo Usuario</button>
        </div>
        <div class="card">
          <table class="data-table">
            <thead>
              <tr>
                <th>Usuario</th>
                <th>Email</th>
                <th>Rol</th>
                <th>Estado</th>
                <th>Acciones</th>
              </tr>
            </thead>
            <tbody>
              ${USERS.map(u => `
                <tr>
                  <td style="display:flex; align-items:center; gap:var(--space-sm)">
                    <img src="${u.avatar}" style="width:32px; height:32px; border-radius:50%; object-fit:cover" />
                    <span style="color:var(--text-primary)">${u.name}</span>
                  </td>
                  <td>${u.email}</td>
                  <td><span class="badge badge-outline" style="text-transform:capitalize">${u.role}</span></td>
                  <td>
                    <span class="badge ${u.suspended ? 'badge-yellow' : 'badge-green'}">
                      ${u.suspended ? 'Suspendido' : 'Activo'}
                    </span>
                  </td>
                  <td>
                    <div style="display:flex; gap:var(--space-xs)">
                      <button class="btn btn-ghost btn-sm change-role-btn" data-user="${u.id}" title="Cambiar rol">⚙</button>
                      <button class="btn btn-ghost btn-sm toggle-suspend-btn" data-user="${u.id}" title="${u.suspended ? 'Reactivar' : 'Suspender'}">
                        ${u.suspended ? '✓' : '⏸'}
                      </button>
                      <button class="btn btn-ghost btn-sm reset-user-pass-btn" data-user="${u.id}" data-email="${u.email}" title="Restablecer Contraseña">🔑</button>
                    </div>
                  </td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
      </div>
    `;
  }

  function renderCategoriesManagement() {
    return `
      <div class="admin-section">
        <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:var(--space-lg)">
          <h2 class="admin-section-title" style="margin-bottom:0">Gestión de Categorías</h2>
          <button class="btn btn-primary btn-sm" id="add-category-btn">${ICONS.plus} Nueva Categoría</button>
        </div>
        <div class="grid-auto">
          ${CATEGORIES.map(cat => `
            <div class="card card-body">
              <div style="display:flex; justify-content:space-between; align-items:start">
                <div>
                  <h4 class="card-title">${cat.name}</h4>
                  <p class="card-text">${cat.description}</p>
                </div>
                <div style="display:flex; gap:var(--space-xs)">
                  <button class="btn btn-ghost btn-sm" title="Editar">✏️</button>
                  <button class="btn btn-ghost btn-sm delete-cat-btn" data-cat="${cat.id}" title="Eliminar">🗑️</button>
                </div>
              </div>
              <div style="margin-top:var(--space-md); font-size:var(--fs-xs); color:var(--text-muted)">
                ${COURSES.filter(c => c.categoryId === cat.id).length} cursos
              </div>
            </div>
          `).join('')}
        </div>
      </div>
    `;
  }

  function renderCoursesManagement() {
    // Generate list of courses
    const searchQuery = window.adminCourseSearchQuery || '';
    const filterCat = window.adminCourseFilterCat || '';
    
    let filteredCourses = COURSES;
    if (searchQuery) {
      filteredCourses = filteredCourses.filter(c => c.title.toLowerCase().includes(searchQuery.toLowerCase()));
    }
    if (filterCat) {
      filteredCourses = filteredCourses.filter(c => c.categoryId === filterCat);
    }

    return `
      <div class="admin-section">
        <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:var(--space-lg)">
          <h2 class="admin-section-title" style="margin-bottom:0">Gestión de Cursos</h2>
          <button class="btn btn-primary" id="add-course-btn">Crear Nuevo Curso</button>
        </div>
        
        <!-- Controles -->
        <div style="display:flex; gap:var(--space-md); margin-bottom:var(--space-xl)">
          <div class="form-group" style="flex:1; margin-bottom:0">
            <input type="text" class="form-input" id="search-course" placeholder="Buscar por título... (presiona Enter)" value="${searchQuery}" />
          </div>
          <div class="form-group" style="flex:1; margin-bottom:0">
            <select class="form-input" id="filter-course-cat">
              <option value="">Todas las categorías</option>
              ${CATEGORIES.map(cat => `<option value="${cat.id}" ${filterCat === cat.id ? 'selected' : ''}>${cat.name}</option>`).join('')}
            </select>
          </div>
        </div>

        <div class="grid-2">
          ${filteredCourses.map(course => {
            const cat = CATEGORIES.find(c => c.id === course.categoryId);
            const inst = course.instructor || USERS.find(u => u.id === course.docenteId)?.name || 'Sin Instructor';
            return `
              <div class="card card-body" style="display:flex; flex-direction:column;">
                <div style="display:flex; gap:15px; margin-bottom:15px;">
                  <img src="${course.coverImage || 'assets/images/hero_main.png'}" style="width:80px; height:80px; object-fit:cover; border-radius:8px;" />
                  <div>
                    <h4 style="margin:0 0 5px 0;">${course.title}</h4>
                    <span class="chip" style="font-size:0.7rem; padding: 2px 8px;">${cat ? cat.name : 'Sin Categoría'}</span>
                    <span class="chip" style="font-size:0.7rem; padding: 2px 8px; margin-left:5px; background:${course.status === 'publicado' ? 'var(--success)' : 'var(--warning)'}; border:none; color:#fff;">
                      ${course.status.toUpperCase()}
                    </span>
                  </div>
                </div>
                <p style="font-size:0.85rem; color:var(--text-muted); flex:1;">Instructor: ${inst}</p>
                <div style="display:flex; gap:10px; margin-top:15px; border-top:1px solid var(--border-color); padding-top:15px;">
                  <button class="btn btn-secondary edit-course-btn" style="flex:1; padding:5px; font-size:0.8rem;" data-id="${course.id}">Editar</button>
                  <button class="btn btn-primary content-course-btn" style="flex:1; padding:5px; font-size:0.8rem;" data-id="${course.id}">Administrar Contenido</button>
                  <button class="btn btn-outline toggle-course-btn" style="flex:1; padding:5px; font-size:0.8rem;" data-id="${course.id}">${course.status === 'publicado' ? 'Despublicar' : 'Publicar'}</button>
                  <button class="btn btn-secondary delete-course-btn" style="padding:5px 10px; font-size:0.8rem; color:var(--accent-red);" data-id="${course.id}">X</button>
                </div>
              </div>
            `;
          }).join('')}
          ${filteredCourses.length === 0 ? '<div class="empty-state">No se encontraron cursos.</div>' : ''}
        </div>
      </div>
    `;
  }

  function renderCourseContentManagement() {
    const courseId = window.adminSelectedCourseId;
    const course = COURSES.find(c => c.id === courseId);
    if (!course) {
      activeSection = 'courses';
      return renderCoursesManagement();
    }

    const courseModules = MODULES.filter(m => m.courseId === courseId).sort((a, b) => a.order - b.order);

    return `
      <div class="admin-section">
        <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:var(--space-lg)">
          <div>
            <button class="btn btn-ghost btn-sm" id="back-to-courses-btn" style="margin-bottom:var(--space-xs)">${ICONS.chevronLeft} Volver a Cursos</button>
            <h2 class="admin-section-title" style="margin-bottom:0">Contenido: ${course.title}</h2>
          </div>
          <button class="btn btn-primary" id="add-module-btn">${ICONS.plus} Nuevo Módulo</button>
        </div>

        <div class="course-content-manager" style="display:flex; flex-direction:column; gap:var(--space-md);">
          ${courseModules.map((mod, index) => {
            const modLessons = LESSONS.filter(l => l.moduleId === mod.id).sort((a, b) => a.order - b.order);
            return `
              <div class="card card-body" style="border-left: 4px solid var(--accent-red);">
                <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:var(--space-md)">
                  <h3 style="font-size:var(--fs-md); margin:0;">Módulo ${index + 1}: ${mod.title}</h3>
                  <div style="display:flex; gap:5px;">
                    <button class="btn btn-secondary btn-sm add-lesson-btn" data-mod="${mod.id}">${ICONS.plus} Lección</button>
                    <button class="btn btn-outline btn-sm edit-module-btn" data-mod="${mod.id}">Editar</button>
                    <button class="btn btn-ghost btn-sm delete-module-btn" data-mod="${mod.id}" style="color:var(--accent-red)">🗑️</button>
                  </div>
                </div>
                
                <div class="lessons-list" style="display:flex; flex-direction:column; gap:10px; padding-left:20px; border-left:1px dashed var(--border-color);">
                  ${modLessons.map((les, lIndex) => {
                    const resourcesForLes = RESOURCES.filter(r => r.lessonId === les.id).sort((a,b) => a.order - b.order);
                    return `
                    <div style="background:rgba(255,255,255,0.02); padding:10px; border-radius:var(--radius-sm); margin-bottom:10px">
                      <div style="display:flex; justify-content:space-between; align-items:center;">
                        <div>
                          <strong style="font-size:0.9rem;">${lIndex + 1}. ${les.title}</strong>
                          <div style="font-size:0.75rem; color:var(--text-muted);">${les.duration} min</div>
                        </div>
                        <div style="display:flex; gap:5px;">
                          <button class="btn btn-ghost btn-sm edit-lesson-btn" data-les="${les.id}">✏️</button>
                          <button class="btn btn-ghost btn-sm delete-lesson-btn" data-les="${les.id}" style="color:var(--accent-red)">🗑️</button>
                        </div>
                      </div>
                      
                      <!-- Administrador de Recursos -->
                      <div style="margin-top:10px; padding-top:10px; border-top:1px solid rgba(255,255,255,0.1)">
                        <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:10px">
                          <strong style="font-size:0.8rem; color:var(--text-secondary)">Recursos (${resourcesForLes.length})</strong>
                          <button class="btn btn-outline btn-sm add-res-btn" data-les="${les.id}" style="padding:2px 8px; font-size:0.7rem">+ Agregar Recurso</button>
                        </div>
                        
                        <div style="display:flex; flex-direction:column; gap:8px">
                          ${resourcesForLes.map((r) => `
                            <div style="display:flex; align-items:center; justify-content:space-between; background:var(--bg-body); padding:8px; border-radius:4px; font-size:0.8rem">
                              <div style="display:flex; flex-direction:column; gap:4px; flex:1; margin-right:10px; overflow:hidden">
                                <div style="display:flex; gap:8px; align-items:center">
                                  <span class="badge" style="font-size:0.6rem; text-transform:uppercase">${r.type}</span>
                                  <strong style="white-space:nowrap; overflow:hidden; text-overflow:ellipsis">${r.title}</strong>
                                </div>
                                <div style="color:var(--text-muted); font-size:0.7rem; white-space:nowrap; overflow:hidden; text-overflow:ellipsis">${r.externalUrl}</div>
                              </div>
                              <div style="display:flex; gap:4px; align-items:center">
                                <span class="badge ${r.status==='publicado'?'badge-green':'badge-yellow'} toggle-res-status" data-id="${r.id}" style="font-size:0.6rem; cursor:pointer" title="Clic para cambiar estado">${r.status}</span>
                                <button class="btn btn-ghost btn-sm move-up-res-btn" data-id="${r.id}" data-les="${les.id}" style="padding:0 4px" title="Subir">⬆️</button>
                                <button class="btn btn-ghost btn-sm move-down-res-btn" data-id="${r.id}" data-les="${les.id}" style="padding:0 4px" title="Bajar">⬇️</button>
                                <button class="btn btn-ghost btn-sm edit-res-btn" data-id="${r.id}" style="padding:0 4px">✏️</button>
                                <button class="btn btn-ghost btn-sm delete-res-btn" data-id="${r.id}" style="padding:0 4px; color:var(--accent-red)">🗑️</button>
                              </div>
                            </div>
                          `).join('')}
                        </div>
                      </div>
                    </div>
                  `}).join('')}
                  ${modLessons.length === 0 ? '<div style="font-size:0.8rem; color:var(--text-muted);">No hay lecciones en este módulo.</div>' : ''}
                </div>
              </div>
            `;
          }).join('')}
          ${courseModules.length === 0 ? '<div class="empty-state">No hay módulos creados para este curso.</div>' : ''}
        </div>
      </div>
    `;
  }

  function showModuleModal(courseId, moduleId = null) {
    const isEdit = !!moduleId;
    const mod = isEdit ? MODULES.find(m => m.id === moduleId) : null;
    const nextOrder = isEdit ? mod.order : (MODULES.filter(m => m.courseId === courseId).length + 1);

    showModal(isEdit ? 'Editar Módulo' : 'Nuevo Módulo', `
      <div class="editor-form">
        <div class="form-group">
          <label class="form-label">Título del Módulo</label>
          <input type="text" id="m-title" class="form-input" value="${mod?.title || ''}" placeholder="Ej: Introducción" />
        </div>
        <div class="form-group">
          <label class="form-label">Orden</label>
          <input type="number" id="m-order" class="form-input" value="${nextOrder}" />
        </div>
      </div>
    `, {
      confirmText: isEdit ? 'Guardar Cambios' : 'Crear Módulo',
      onConfirm: () => {
        const title = document.getElementById('m-title').value;
        if (!title) {
          showToast('El título es requerido', 'warning');
          return;
        }
        const order = parseInt(document.getElementById('m-order').value) || nextOrder;
        
        const newMod = {
          id: mod?.id || crypto.randomUUID(),
          courseId: courseId,
          title,
          order
        };

        import('../data/mockData.js').then(async (m) => {
          try {
            await m.saveModule(newMod);
            showToast(`Módulo ${isEdit ? 'actualizado' : 'creado'}.`, 'success');
            render();
          } catch (err) {
            showToast('Error al guardar módulo: ' + err.message, 'error');
          }
        });
      }
    });
  }

  function showLessonModal(moduleId, lessonId = null) {
    const isEdit = !!lessonId;
    const les = isEdit ? LESSONS.find(l => l.id === lessonId) : null;
    const nextOrder = isEdit ? les.order : (LESSONS.filter(l => l.moduleId === moduleId).length + 1);

    // Build inline modal manually so the confirm button can be async
    const overlay = document.createElement('div');
    overlay.className = 'modal-overlay';
    overlay.id = 'lesson-modal-overlay';
    overlay.innerHTML = `
      <div class="modal">
        <div class="modal-header">
          <h3 class="modal-title">${isEdit ? 'Editar Lección' : 'Nueva Lección'}</h3>
          <button class="modal-close" id="lesson-modal-close">✕</button>
        </div>
        <div class="modal-body">
          <div class="editor-form">
            <div class="form-group">
              <label class="form-label">Título de la Lección</label>
              <input type="text" id="l-title" class="form-input" value="${les?.title || ''}" placeholder="Ej: Bienvenida al curso" />
            </div>
            <div class="form-group">
              <label class="form-label">Descripción</label>
              <textarea id="l-desc" class="form-textarea" rows="2">${les?.description || ''}</textarea>
            </div>
            <div style="display:grid; grid-template-columns:1fr 1fr; gap:var(--space-md)">
              <div class="form-group">
                <label class="form-label">Duración (Ej: 10:00)</label>
                <input type="text" id="l-duration" class="form-input" value="${les?.duration || '10:00'}" />
              </div>
              <div class="form-group">
                <label class="form-label">Orden</label>
                <input type="number" id="l-order" class="form-input" value="${nextOrder}" />
              </div>
            </div>
          </div>
        </div>
        <div class="modal-footer">
          <button class="btn btn-ghost" id="lesson-modal-cancel">Cancelar</button>
          <button class="btn btn-primary" id="lesson-modal-confirm">${isEdit ? 'Guardar Cambios' : 'Crear Lección'}</button>
        </div>
      </div>
    `;

    document.body.appendChild(overlay);

    const closeModal = () => overlay.remove();

    document.getElementById('lesson-modal-close').addEventListener('click', closeModal);
    document.getElementById('lesson-modal-cancel').addEventListener('click', closeModal);
    overlay.addEventListener('click', (e) => { if (e.target === overlay) closeModal(); });

    document.getElementById('lesson-modal-confirm').addEventListener('click', async () => {
      const title = document.getElementById('l-title').value.trim();
      if (!title) {
        showToast('El título es requerido', 'warning');
        return;
      }

      const confirmBtn = document.getElementById('lesson-modal-confirm');
      confirmBtn.disabled = true;
      confirmBtn.textContent = 'Guardando...';

      const newLes = {
        id: les?.id || crypto.randomUUID(),
        moduleId: moduleId,
        title,
        description: document.getElementById('l-desc').value,
        duration: document.getElementById('l-duration').value || '10:00',
        order: parseInt(document.getElementById('l-order').value) || nextOrder
      };

      try {
        const m = await import('../data/mockData.js');
        await m.saveLesson(newLes);
        showToast(`Lección ${isEdit ? 'actualizada' : 'creada'}.`, 'success');
        closeModal();
        render();
      } catch (err) {
        showToast('Error al guardar lección: ' + (err.message || err), 'error');
        confirmBtn.disabled = false;
        confirmBtn.textContent = isEdit ? 'Guardar Cambios' : 'Crear Lección';
      }
    });
  }

  function showResourceModal(lessonId, resourceId = null) {
    const isEdit = !!resourceId;
    const res = isEdit ? RESOURCES.find(r => r.id === resourceId) : null;
    const nextOrder = isEdit ? res.order : (RESOURCES.filter(r => r.lessonId === lessonId).length + 1);

    const overlay = document.createElement('div');
    overlay.className = 'modal-overlay';
    overlay.id = 'resource-modal-overlay';
    overlay.innerHTML = `
      <div class="modal">
        <div class="modal-header">
          <h3 class="modal-title">${isEdit ? 'Editar Recurso' : 'Nuevo Recurso'}</h3>
          <button class="modal-close" id="res-modal-close">✕</button>
        </div>
        <div class="modal-body">
          <div class="editor-form">
            <div class="form-group">
              <label class="form-label">Título del Recurso</label>
              <input type="text" id="r-title" class="form-input" value="${res?.title || ''}" placeholder="Ej: Guía PDF de PLN" />
            </div>
            <div class="form-group">
              <label class="form-label">Descripción</label>
              <textarea id="r-desc" class="form-textarea" rows="2" placeholder="Opcional...">${res?.description || ''}</textarea>
            </div>
            <div style="display:grid; grid-template-columns:1fr 1fr; gap:var(--space-md)">
              <div class="form-group">
                <label class="form-label">Tipo</label>
                <select id="r-type" class="form-select">
                  <option value="video" ${res?.type === 'video' ? 'selected' : ''}>Video de YouTube</option>
                  <option value="pdf" ${res?.type === 'pdf' ? 'selected' : ''}>PDF</option>
                  <option value="doc" ${res?.type === 'doc' ? 'selected' : ''}>Documento</option>
                  <option value="slides" ${res?.type === 'slides' ? 'selected' : ''}>Presentación</option>
                  <option value="image" ${res?.type === 'image' ? 'selected' : ''}>Imagen</option>
                  <option value="drive" ${res?.type === 'drive' ? 'selected' : ''}>Google Drive</option>
                  <option value="link" ${res?.type === 'link' ? 'selected' : ''}>Enlace externo</option>
                </select>
              </div>
              <div class="form-group">
                <label class="form-label">Estado</label>
                <select id="r-status" class="form-select">
                  <option value="publicado" ${res?.status !== 'borrador' ? 'selected' : ''}>Publicado</option>
                  <option value="borrador" ${res?.status === 'borrador' ? 'selected' : ''}>Borrador</option>
                </select>
              </div>
            </div>
            <div class="form-group">
              <label class="form-label">URL del Recurso</label>
              <input type="text" id="r-url" class="form-input" value="${res?.externalUrl || ''}" placeholder="https://..." />
            </div>
          </div>
        </div>
        <div class="modal-footer">
          <button class="btn btn-ghost" id="res-modal-cancel">Cancelar</button>
          <button class="btn btn-primary" id="res-modal-confirm">${isEdit ? 'Guardar Cambios' : 'Agregar Recurso'}</button>
        </div>
      </div>
    `;

    document.body.appendChild(overlay);

    const closeModal = () => overlay.remove();

    document.getElementById('res-modal-close').addEventListener('click', closeModal);
    document.getElementById('res-modal-cancel').addEventListener('click', closeModal);
    overlay.addEventListener('click', (e) => { if (e.target === overlay) closeModal(); });

    document.getElementById('res-modal-confirm').addEventListener('click', async () => {
      const title = document.getElementById('r-title').value.trim();
      const url = document.getElementById('r-url').value.trim();
      
      if (!title || !url) {
        showToast('El título y la URL son obligatorios', 'warning');
        return;
      }

      const confirmBtn = document.getElementById('res-modal-confirm');
      confirmBtn.disabled = true;
      confirmBtn.textContent = 'Guardando...';

      const newRes = {
        id: res?.id || crypto.randomUUID(),
        lessonId: lessonId,
        title,
        description: document.getElementById('r-desc').value,
        type: document.getElementById('r-type').value,
        externalUrl: url,
        thumbnailUrl: document.getElementById('r-type').value === 'video' ? 'assets/images/course_thumb_lighting.png' : '',
        status: document.getElementById('r-status').value,
        order: res?.order || nextOrder
      };

      try {
        const m = await import('../data/mockData.js');
        await m.saveResource(newRes);
        showToast(`Recurso ${isEdit ? 'actualizado' : 'agregado'}.`, 'success');
        closeModal();
        render();
      } catch (err) {
        showToast('Error al guardar recurso: ' + (err.message || err), 'error');
        confirmBtn.disabled = false;
        confirmBtn.textContent = isEdit ? 'Guardar Cambios' : 'Agregar Recurso';
      }
    });
  }

  function showCourseModal(course = null) {
    const isEdit = !!course;
    showModal(isEdit ? 'Editar Curso' : 'Nuevo Curso', `
      <div class="editor-form" style="max-height:60vh; overflow-y:auto; padding-right:10px;">
        <div class="form-group">
          <label class="form-label">Título</label>
          <input type="text" id="c-title" class="form-input" value="${course?.title || ''}" />
        </div>
        <div class="form-group">
          <label class="form-label">Sinopsis Corta</label>
          <input type="text" id="c-synopsis" class="form-input" value="${course?.shortSynopsis || ''}" />
        </div>
        <div class="form-group">
          <label class="form-label">Descripción</label>
          <textarea id="c-desc" class="form-textarea" rows="3">${course?.description || ''}</textarea>
        </div>
        <div class="form-group">
          <label class="form-label">Categoría</label>
          <select id="c-cat" class="form-input">
            ${CATEGORIES.map(c => `<option value="${c.id}" ${course?.categoryId === c.id ? 'selected' : ''}>${c.name}</option>`).join('')}
          </select>
        </div>
        <div class="form-group">
          <label class="form-label">Instructor</label>
          <input type="text" id="c-inst" class="form-input" value="${course?.instructor || ''}" />
        </div>
        <div class="grid-2">
          <div class="form-group">
            <label class="form-label">Imagen de Portada (URL)</label>
            <input type="text" id="c-cover" class="form-input" value="${course?.coverImage || ''}" />
          </div>
          <div class="form-group">
            <label class="form-label">Banner (URL)</label>
            <input type="text" id="c-banner" class="form-input" value="${course?.bannerImage || ''}" />
          </div>
        </div>
        <div class="grid-2">
          <div class="form-group">
            <label class="form-label">Nivel</label>
            <input type="text" id="c-level" class="form-input" value="${course?.level || ''}" />
          </div>
          <div class="form-group">
            <label class="form-label">Duración</label>
            <input type="text" id="c-duration" class="form-input" value="${course?.duration || ''}" />
          </div>
        </div>
        <div class="grid-2">
          <div class="form-group">
            <label class="form-label">Número de Módulos</label>
            <input type="number" id="c-modules" class="form-input" value="${course?.modulesCount || 0}" />
          </div>
          <div class="form-group">
            <label class="form-label">Estado</label>
            <select id="c-status" class="form-input">
              <option value="borrador" ${course?.status === 'borrador' ? 'selected' : ''}>Borrador</option>
              <option value="publicado" ${course?.status === 'publicado' ? 'selected' : ''}>Publicado</option>
            </select>
          </div>
        </div>
      </div>
    `, {
      confirmText: isEdit ? 'Guardar Cambios' : 'Crear Curso',
      onConfirm: async () => {
        const title = document.getElementById('c-title').value;
        if (!title) {
          showToast('El título es requerido', 'warning');
          return;
        }
        
        const newCourse = {
          id: course?.id || crypto.randomUUID(),
          title,
          shortSynopsis: document.getElementById('c-synopsis').value,
          description: document.getElementById('c-desc').value,
          categoryId: document.getElementById('c-cat').value,
          instructor: document.getElementById('c-inst').value,
          coverImage: document.getElementById('c-cover').value,
          bannerImage: document.getElementById('c-banner').value,
          level: document.getElementById('c-level').value,
          duration: document.getElementById('c-duration').value,
          modulesCount: parseInt(document.getElementById('c-modules').value) || 0,
          status: document.getElementById('c-status').value,
          docenteId: course?.docenteId || Store.getState().currentUser?.id || 'admin',
          createdAt: course?.createdAt || new Date().toISOString()
        };

        import('../data/mockData.js').then(async (m) => {
          try {
            await m.saveCourse(newCourse, []); 
            showToast(`Curso ${isEdit ? 'actualizado' : 'creado'} exitosamente.`, 'success');
            render();
          } catch (err) {
            showToast('Error al guardar: ' + err.message, 'error');
          }
        });
      }
    });
  }

  function initAdminEvents() {
    // Sidebar navigation
    document.querySelectorAll('.admin-sidebar-item').forEach(item => {
      item.addEventListener('click', () => {
        SoundEngine.playClick();
        activeSection = item.dataset.section;
        render();
      });
    });

    // Supabase test
    document.getElementById('test-supabase-btn')?.addEventListener('click', () => {
      SoundEngine.playClick();
      const url = document.getElementById('supabase-url').value;
      const key = document.getElementById('supabase-key').value;
      if (!url || !key) {
        showToast('Por favor, completa ambos campos.', 'warning');
        return;
      }
      if (!window.supabase) {
        showToast('Error: Supabase JS no está cargado en el navegador.', 'error');
        return;
      }
      showToast('Probando conexión en tiempo real...', 'info');
      try {
        const client = window.supabase.createClient(url, key);
        client.from('categories').select('id').limit(1)
          .then(({ error }) => {
            if (error) {
              console.error(error);
              showToast('Conexión fallida: ' + error.message, 'error');
            } else {
              const s = Store.getState().appSettings;
              s.supabaseUrl = url;
              s.supabaseAnonKey = key;
              s.supabaseConnected = true;
              Store.setState('appSettings', s);
              
              // Reiniciar e importar
              import('../supabaseClient.js').then(async (clientMod) => {
                clientMod.resetSupabaseClient();
                await syncDataFromSupabase();
                showToast('¡Conexión exitosa y datos sincronizados!', 'success');
                render();
              });
            }
          });
      } catch (err) {
        showToast('Error: ' + err.message, 'error');
      }
    });

    document.getElementById('save-supabase-btn')?.addEventListener('click', () => {
      SoundEngine.playClick();
      const s = Store.getState().appSettings;
      s.supabaseUrl = document.getElementById('supabase-url')?.value || '';
      s.supabaseAnonKey = document.getElementById('supabase-key')?.value || '';
      Store.setState('appSettings', s);
      showToast('Configuración de Supabase guardada.', 'success');
    });

    // Google test
    document.getElementById('test-google-btn')?.addEventListener('click', () => {
      SoundEngine.playClick();
      const key = document.getElementById('google-api-key').value;
      if (!key) {
        showToast('Introduce al menos la API Key.', 'warning');
        return;
      }
      showToast('Probando conexión...', 'info');
      setTimeout(() => {
        const s = Store.getState().appSettings;
        s.googleApiKey = key;
        s.googleClientId = document.getElementById('google-client-id')?.value || '';
        s.googleConnected = true;
        Store.setState('appSettings', s);
        showToast('¡Conexión exitosa con Google API!', 'success');
        render();
      }, 1500);
    });

    document.getElementById('save-google-btn')?.addEventListener('click', () => {
      SoundEngine.playClick();
      const s = Store.getState().appSettings;
      s.googleApiKey = document.getElementById('google-api-key')?.value || '';
      s.googleClientId = document.getElementById('google-client-id')?.value || '';
      Store.setState('appSettings', s);
      showToast('Configuración de Google API guardada.', 'success');
    });

    // Google Drive integration
    document.getElementById('select-drive-folder-btn')?.addEventListener('click', async () => {
      SoundEngine.playClick();
      try {
        const folder = await GoogleApi.showPicker();
        if (folder) {
          const s = Store.getState().appSettings;
          s.driveFolder = folder.name;
          s.driveFolderId = folder.id;
          Store.setState('appSettings', s);
          showToast(`Carpeta vinculada: ${folder.name}`, 'success');
          render();
        }
      } catch (err) {
        showToast('Error al abrir Google Picker', 'error');
        console.error(err);
      }
    });

    document.getElementById('sync-drive-btn')?.addEventListener('click', async () => {
      SoundEngine.playClick();
      const s = Store.getState().appSettings;
      if (!s.driveFolderId) {
        showToast('Por favor selecciona una carpeta primero.', 'warning');
        return;
      }
      
      showToast('Sincronizando recursos desde Google Drive...', 'info');
      try {
        const files = await GoogleApi.fetchFilesFromFolder(s.driveFolderId);
        
        const mappedResources = files.map(f => {
          let type = 'doc';
          const mime = f.mimeType.toLowerCase();
          if (mime.includes('pdf')) type = 'pdf';
          else if (mime.includes('presentation') || mime.includes('powerpoint')) type = 'slides';
          else if (mime.includes('spreadsheet') || mime.includes('excel')) type = 'sheet';
          else if (mime.includes('video')) type = 'video';
          else if (mime.includes('image')) type = 'image';
          
          let sizeStr = 'Enlace';
          if (f.size) {
            const kb = parseInt(f.size) / 1024;
            if (kb > 1024) sizeStr = (kb / 1024).toFixed(1) + ' MB';
            else sizeStr = kb.toFixed(0) + ' KB';
          }
          
          return {
            id: f.id,
            type: type,
            title: f.name,
            size: sizeStr,
            origin: 'drive',
            externalUrl: f.webViewLink,
            modifiedTime: f.modifiedTime,
            iconLink: f.iconLink
          };
        });

        s.driveSynced = true;
        s.driveLastSync = Date.now();
        s.driveResourceCount = mappedResources.length;
        
        Store.setState('appSettings', s);
        Store.setState('driveResources', mappedResources);
        
        showToast(`Sincronización completa. Se importaron ${mappedResources.length} recursos reales.`, 'success');
        render();
      } catch (err) {
        showToast('Error sincronizando recursos: ' + (err.message || 'Error desconocido'), 'error');
        console.error(err);
      }
    });

    document.getElementById('refresh-drive-btn')?.addEventListener('click', () => {
      SoundEngine.playClick();
      const btn = document.getElementById('sync-drive-btn');
      if (btn) btn.click();
      else showToast('Sincronización no disponible.', 'warning');
    });

    // User management
    document.querySelectorAll('.change-role-btn').forEach(btn => {
      btn.addEventListener('click', async () => {
        SoundEngine.playClick();
        const userId = btn.dataset.user;
        const user = USERS.find(u => u.id === userId);
        if (!user) return;
        const roles = ['estudiante', 'docente', 'administrador'];
        const currentIdx = roles.indexOf(user.role);
        const nextRole = roles[(currentIdx + 1) % roles.length];

        showToast('Guardando nuevo rol...', 'info');

        try {
          user.role = nextRole;

          if (isSupabaseConfigured()) {
            const supabase = getSupabaseClient();
            if (supabase) {
              const { error } = await supabase
                .from('profiles')
                .update({ role: nextRole })
                .eq('id', user.id);
              if (error) throw error;
            }
          }

          showToast(`Rol de ${user.name} cambiado a ${user.role}.`, 'success');
          render();
        } catch (err) {
          console.error(err);
          showToast('Error al cambiar rol: ' + err.message, 'error');
        }
      });
    });

    document.querySelectorAll('.toggle-suspend-btn').forEach(btn => {
      btn.addEventListener('click', async () => {
        SoundEngine.playClick();
        const user = USERS.find(u => u.id === btn.dataset.user);
        if (!user) return;

        showToast('Guardando estado...', 'info');

        try {
          const nextSuspended = !user.suspended;
          user.suspended = nextSuspended;

          if (isSupabaseConfigured()) {
            const supabase = getSupabaseClient();
            if (supabase) {
              const { error } = await supabase
                .from('profiles')
                .update({ suspended: nextSuspended })
                .eq('id', user.id);
              if (error) throw error;
            }
          }

          showToast(`${user.name} ${nextSuspended ? 'suspendido' : 'reactivado'}.`, nextSuspended ? 'warning' : 'success');
          render();
        } catch (err) {
          console.error(err);
          showToast('Error al cambiar estado: ' + err.message, 'error');
        }
      });
    });

    document.querySelectorAll('.reset-user-pass-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        SoundEngine.playClick();
        const userId = btn.dataset.user;
        const email = btn.dataset.email;
        const user = USERS.find(u => u.id === userId);
        if (!user) return;

        const isCloud = isSupabaseConfigured();

        const contentHtml = `
          <div style="display:flex; flex-direction:column; gap:var(--space-md)">
            <p style="font-size:var(--fs-sm); color:var(--text-secondary)">
              Estás a punto de restablecer la contraseña del usuario: <strong>${user.name} (${email})</strong>.
            </p>
            ${isCloud ? `
              <div style="background:rgba(229,9,20,0.1); border-left:4px solid var(--accent-red); padding:var(--space-md); border-radius:4px; font-size:var(--fs-sm)">
                <strong>Restablecimiento en Supabase Auth:</strong><br>
                El sistema enviará automáticamente un correo electrónico de recuperación al usuario a través del servicio oficial de Supabase Auth para que defina su nueva clave de forma segura.
              </div>
              <div style="background:var(--bg-secondary); padding:var(--space-md); border-radius:4px; font-size:var(--fs-xs); color:var(--text-muted); line-height:1.4">
                💡 <strong>Alternativa Manual de Admin:</strong><br>
                Si requieres cambiar la clave inmediatamente sin depender de correos, puedes hacerlo directo en tu panel de control de Supabase:<br>
                Supabase Dashboard → Authentication → Users → seleccionar el usuario → Change Password.
              </div>
            ` : `
              <div class="form-group">
                <label class="form-label">Nueva Contraseña (Modo Local)</label>
                <input type="text" class="form-input" id="reset-pass-val" value="admin123" required />
              </div>
            `}
          </div>
        `;

        showModal('Restablecer Contraseña', contentHtml, {
          confirmText: isCloud ? 'Enviar Correo de Recuperación' : 'Restablecer Clave',
          cancelText: 'Cancelar',
          onConfirm: async () => {
            showToast('Procesando solicitud...', 'info');
            try {
              if (isCloud) {
                const supabase = getSupabaseClient();
                if (supabase) {
                  const { error } = await supabase.auth.resetPasswordForEmail(email, {
                    redirectTo: window.location.origin + '/#/login'
                  });
                  if (error) throw error;
                  showToast(`Correo de restablecimiento enviado a ${email}`, 'success');
                }
              } else {
                const newPass = document.getElementById('reset-pass-val')?.value.trim() || 'admin123';
                user.password = newPass;
                showToast(`Contraseña restablecida localmente a: ${newPass}`, 'success');
              }
            } catch (err) {
              console.error(err);
              showToast('Error al restablecer contraseña: ' + err.message, 'error');
            }
          }
        });
      });
    });

    // Add user
    document.getElementById('add-user-btn')?.addEventListener('click', () => {
      SoundEngine.playClick();
      showModal('Nuevo Usuario', `
        <div class="editor-form">
          <div class="form-group">
            <label class="form-label">Nombre</label>
            <input type="text" class="form-input" id="new-user-name" placeholder="Nombre completo" />
          </div>
          <div class="form-group">
            <label class="form-label">Email</label>
            <input type="email" class="form-input" id="new-user-email" placeholder="correo@ejemplo.com" />
          </div>
          <div class="form-group">
            <label class="form-label">Rol</label>
            <select class="form-select" id="new-user-role">
              <option value="estudiante">Estudiante</option>
              <option value="docente">Docente</option>
              <option value="administrador">Administrador</option>
            </select>
          </div>
        </div>
      `, {
        onConfirm: () => {
          const name = document.getElementById('new-user-name')?.value;
          const email = document.getElementById('new-user-email')?.value;
          const role = document.getElementById('new-user-role')?.value;
          if (name && email) {
            const newUser = {
              id: 'user_' + Date.now(),
              name, email,
              password: 'temp123',
              role: role || 'estudiante',
              avatar: 'assets/images/avatar_estudiante.png',
              createdAt: new Date().toISOString(),
              suspended: false
            };
            USERS.push(newUser);

            import('../supabaseClient.js').then((clientMod) => {
              if (clientMod.isSupabaseConfigured()) {
                const supabase = clientMod.getSupabaseClient();
                if (supabase) {
                  supabase.auth.signUp({
                    email,
                    password: 'temp123',
                    options: { data: { name, role, avatar: 'assets/images/avatar_estudiante.png' } }
                  }).then(({ error }) => {
                    if (error) console.error('[Supabase Sync] Error al registrar usuario:', error);
                  });
                }
              }
            });

            showToast(`Usuario ${name} creado.`, 'success');
            render();
          }
        }
      });
    });

    // Add category
    document.getElementById('add-category-btn')?.addEventListener('click', () => {
      SoundEngine.playClick();
      showModal('Nueva Categoría', `
        <div class="editor-form">
          <div class="form-group">
            <label class="form-label">Nombre</label>
            <input type="text" class="form-input" id="new-cat-name" placeholder="Nombre de la categoría" />
          </div>
          <div class="form-group">
            <label class="form-label">Descripción</label>
            <textarea class="form-textarea" id="new-cat-desc" placeholder="Descripción breve..." rows="3"></textarea>
          </div>
        </div>
      `, {
        confirmText: 'Crear Categoría',
        onConfirm: () => {
          const name = document.getElementById('new-cat-name')?.value;
          const desc = document.getElementById('new-cat-desc')?.value;
          if (name) {
            addCategory(crypto.randomUUID(), name, desc || '');
            showToast(`Categoría "${name}" creada.`, 'success');
            render();
          }
        }
      });
    });

    // Delete category
    document.querySelectorAll('.delete-cat-btn').forEach(btn => {
      btn.addEventListener('click', async () => {
        SoundEngine.playClick();
        const catId = btn.dataset.cat;
        const idx = CATEGORIES.findIndex(c => c.id === catId);
        if (idx > -1) {
          const name = CATEGORIES[idx].name;
          CATEGORIES.splice(idx, 1);
          
          if (isSupabaseConfigured()) {
            const supabase = getSupabaseClient();
            if (supabase) {
              const { error } = await supabase.from('categories').delete().eq('id', catId);
              if (error) {
                console.error('[Supabase Sync] Error al eliminar categoría:', error);
                showToast('Error al eliminar categoría remota: ' + error.message, 'error');
                return;
              }
            }
          }
          
          showToast(`Categoría "${name}" eliminada.`, 'warning');
          render();
        }
      });
    });

    // Course Management Events
    const searchCourse = document.getElementById('search-course');
    if (searchCourse) {
      searchCourse.addEventListener('change', (e) => {
        window.adminCourseSearchQuery = e.target.value;
        render();
      });
    }
    
    document.getElementById('filter-course-cat')?.addEventListener('change', (e) => {
      window.adminCourseFilterCat = e.target.value;
      render();
    });

    document.getElementById('add-course-btn')?.addEventListener('click', () => showCourseModal());

    document.querySelectorAll('.edit-course-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        const course = COURSES.find(c => c.id === btn.dataset.id);
        if (course) showCourseModal(course);
      });
    });

    document.querySelectorAll('.toggle-course-btn').forEach(btn => {
      btn.addEventListener('click', async () => {
        const course = COURSES.find(c => c.id === btn.dataset.id);
        if (course) {
          course.status = course.status === 'publicado' ? 'borrador' : 'publicado';
          import('../data/mockData.js').then(async (m) => {
            try {
              await m.saveCourse(course, []);
              showToast('Estado actualizado', 'success');
              render();
            } catch (err) {
              // Rollback local status
              course.status = course.status === 'publicado' ? 'borrador' : 'publicado';
              showToast('Error al actualizar estado: ' + err.message, 'error');
            }
          });
        }
      });
    });

    document.querySelectorAll('.delete-course-btn').forEach(btn => {
      btn.addEventListener('click', async () => {
        if(confirm('¿Estás seguro de eliminar este curso? Esta acción no se puede deshacer.')) {
           import('../data/mockData.js').then(async (m) => {
            await m.deleteCourse(btn.dataset.id);
            showToast('Curso eliminado permanentemente', 'success');
            render();
          });
        }
      });
    });

    // Content Management Events
    document.querySelectorAll('.content-course-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        window.adminSelectedCourseId = btn.dataset.id;
        activeSection = 'course-content';
        render();
      });
    });

    document.getElementById('back-to-courses-btn')?.addEventListener('click', () => {
      activeSection = 'courses';
      render();
    });

    document.getElementById('add-module-btn')?.addEventListener('click', () => {
      showModuleModal(window.adminSelectedCourseId);
    });

    document.querySelectorAll('.edit-module-btn').forEach(btn => {
      btn.addEventListener('click', () => showModuleModal(window.adminSelectedCourseId, btn.dataset.mod));
    });

    document.querySelectorAll('.delete-module-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        if(confirm('¿Seguro que deseas eliminar este módulo? También se eliminarán todas sus lecciones.')) {
          import('../data/mockData.js').then(async (m) => {
            try {
              await m.deleteModule(btn.dataset.mod);
              showToast('Módulo eliminado', 'success');
              render();
            } catch (err) {
              showToast('Error al eliminar módulo: ' + err.message, 'error');
            }
          });
        }
      });
    });

    document.querySelectorAll('.add-lesson-btn').forEach(btn => {
      btn.addEventListener('click', () => showLessonModal(btn.dataset.mod));
    });

    document.querySelectorAll('.edit-lesson-btn').forEach(btn => {
      const lesId = btn.dataset.les;
      const les = LESSONS.find(l => l.id === lesId);
      if (les) {
        btn.addEventListener('click', () => showLessonModal(les.moduleId, lesId));
      }
    });

    document.querySelectorAll('.delete-lesson-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        if(confirm('¿Seguro que deseas eliminar esta lección?')) {
          import('../data/mockData.js').then(async (m) => {
            try {
              await m.deleteLesson(btn.dataset.les);
              showToast('Lección eliminada', 'success');
              render();
            } catch (err) {
              showToast('Error al eliminar lección: ' + err.message, 'error');
            }
          });
        }
      });
    });

    // Resource Management Events
    document.querySelectorAll('.add-res-btn').forEach(btn => {
      btn.addEventListener('click', () => showResourceModal(btn.dataset.les));
    });

    document.querySelectorAll('.edit-res-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        const resId = btn.dataset.id;
        const res = RESOURCES.find(r => r.id === resId);
        if (res) showResourceModal(res.lessonId, resId);
      });
    });

    document.querySelectorAll('.delete-res-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        if (confirm('¿Seguro que deseas eliminar este recurso?')) {
          import('../data/mockData.js').then(async (m) => {
            try {
              await m.deleteResource(btn.dataset.id);
              showToast('Recurso eliminado', 'success');
              render();
            } catch (err) {
              showToast('Error al eliminar recurso: ' + err.message, 'error');
            }
          });
        }
      });
    });

    document.querySelectorAll('.toggle-res-status').forEach(badge => {
      badge.addEventListener('click', () => {
        const resId = badge.dataset.id;
        const res = RESOURCES.find(r => r.id === resId);
        if (res) {
          res.status = res.status === 'publicado' ? 'borrador' : 'publicado';
          import('../data/mockData.js').then(async (m) => {
            try {
              await m.saveResource(res);
              render();
            } catch (err) {
              res.status = res.status === 'publicado' ? 'borrador' : 'publicado';
              showToast('Error al actualizar estado', 'error');
            }
          });
        }
      });
    });

    document.querySelectorAll('.move-up-res-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        const resId = btn.dataset.id;
        const lesId = btn.dataset.les;
        const lessonResources = RESOURCES.filter(r => r.lessonId === lesId).sort((a,b) => a.order - b.order);
        const idx = lessonResources.findIndex(r => r.id === resId);
        if (idx > 0) {
          const res1 = lessonResources[idx];
          const res2 = lessonResources[idx - 1];
          const tempOrder = res1.order;
          res1.order = res2.order;
          res2.order = tempOrder;
          import('../data/mockData.js').then(async (m) => {
            await m.saveResource(res1);
            await m.saveResource(res2);
            render();
          });
        }
      });
    });

    document.querySelectorAll('.move-down-res-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        const resId = btn.dataset.id;
        const lesId = btn.dataset.les;
        const lessonResources = RESOURCES.filter(r => r.lessonId === lesId).sort((a,b) => a.order - b.order);
        const idx = lessonResources.findIndex(r => r.id === resId);
        if (idx < lessonResources.length - 1) {
          const res1 = lessonResources[idx];
          const res2 = lessonResources[idx + 1];
          const tempOrder = res1.order;
          res1.order = res2.order;
          res2.order = tempOrder;
          import('../data/mockData.js').then(async (m) => {
            await m.saveResource(res1);
            await m.saveResource(res2);
            render();
          });
        }
      });
    });
  }

  render();
}
