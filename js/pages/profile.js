// ============================================
// DALYFLIX Profile Page
// ============================================

import Auth from '../auth.js';
import Router from '../router.js';
import SoundEngine from '../sound.js';
import Store from '../store.js';
import { getSupabaseClient, isSupabaseConfigured } from '../supabaseClient.js';
import { renderNavbar, initNavbar } from '../components/navbar.js';
import { renderFooter, showToast, showModal, ICONS } from '../components/ui.js';

export default async function renderProfilePage(container) {
  if (!Auth.requireAuth()) return;
  const user = Auth.getCurrentUser();

  const roleBadgeClass = user.role === 'administrador' ? 'badge-red' :
                          user.role === 'docente' ? 'badge-yellow' : 'badge-green';

  let selectedAvatar = user.avatar;

  container.innerHTML = `
    ${renderNavbar()}
    <div class="profile-page page-container">
      <div class="profile-avatar-section">
        <div class="profile-avatar-wrapper" id="change-avatar-trigger" style="position:relative; cursor:pointer;" title="Haga clic para cambiar avatar">
          <img src="${user.avatar}" alt="${user.name}" class="profile-avatar-img" id="profile-display-avatar" />
          <div class="avatar-edit-overlay" style="position:absolute; bottom:0; left:0; right:0; background:rgba(0,0,0,0.65); color:white; font-size:var(--fs-xs); text-align:center; padding:6px 0; border-bottom-left-radius:12px; border-bottom-right-radius:12px; font-weight:600; text-transform:uppercase; letter-spacing:0.5px;">
            ✏️ Editar
          </div>
        </div>
        <div class="profile-avatar-info">
          <h2>${user.name}</h2>
          <span class="badge ${roleBadgeClass} profile-avatar-role" style="text-transform:capitalize">${user.role}</span>
          <p style="font-size:var(--fs-sm); color:var(--text-muted); margin-top:var(--space-sm)">${user.email}</p>
        </div>
      </div>

      <div class="profile-section">
        <h3 class="profile-section-title">Información Personal</h3>
        <div class="editor-form">
          <div style="display:grid; grid-template-columns:1fr 1fr; gap:var(--space-lg)">
            <div class="form-group">
              <label class="form-label">Nombre</label>
              <input type="text" class="form-input" value="${user.name}" id="profile-name" required />
            </div>
            <div class="form-group">
              <label class="form-label">Correo Electrónico</label>
              <input type="email" class="form-input" value="${user.email}" id="profile-email" readonly style="opacity:0.6" />
            </div>
          </div>
          <button class="btn btn-primary" id="save-profile-btn" style="margin-top:var(--space-md)">Guardar Cambios</button>
        </div>
      </div>

      <div class="profile-section">
        <h3 class="profile-section-title">Cambiar Contraseña</h3>
        <div class="editor-form">
          <div class="form-group">
            <label class="form-label">Contraseña Actual</label>
            <input type="password" class="form-input" id="current-password" placeholder="••••••••" />
          </div>
          <div style="display:grid; grid-template-columns:1fr 1fr; gap:var(--space-lg)">
            <div class="form-group">
              <label class="form-label">Nueva Contraseña</label>
              <input type="password" class="form-input" id="new-password" placeholder="••••••••" />
            </div>
            <div class="form-group">
              <label class="form-label">Confirmar Contraseña</label>
              <input type="password" class="form-input" id="confirm-password" placeholder="••••••••" />
            </div>
          </div>
          <button class="btn btn-secondary" id="change-password-btn" style="margin-top:var(--space-md)">Cambiar Contraseña</button>
        </div>
      </div>

      <div class="profile-section">
        <h3 class="profile-section-title">Preferencias</h3>
        <div style="display:flex; flex-direction:column; gap:var(--space-md)">
          <label class="form-checkbox">
            <input type="checkbox" id="pref-sound" ${SoundEngine.isEnabled() ? 'checked' : ''} />
            Efectos de sonido activados
          </label>
          <label class="form-checkbox">
            <input type="checkbox" checked />
            Recibir notificaciones por correo
          </label>
          <label class="form-checkbox">
            <input type="checkbox" checked />
            Mostrar progreso en el catálogo
          </label>
        </div>
      </div>

      <div style="text-align:center; margin-top:var(--space-2xl); padding-bottom:var(--space-3xl)">
        <button class="btn btn-ghost" style="color:var(--accent-red)" id="logout-profile-btn">
          Cerrar Sesión
        </button>
      </div>

      ${renderFooter()}
    </div>
  `;

  initNavbar();

  // Avatar select popup modal
  document.getElementById('change-avatar-trigger')?.addEventListener('click', () => {
    SoundEngine.playClick();
    
    const preDesignedAvatars = [
      { name: 'Estudiante (Verde)', url: 'assets/images/avatar_estudiante.png' },
      { name: 'Docente (Oro)', url: 'assets/images/avatar_docente.png' },
      { name: 'Administrador (Rojo)', url: 'assets/images/avatar_admin.png' }
    ];

    const contentHtml = `
      <div style="display:flex; flex-direction:column; gap:var(--space-md);">
        <p style="font-size:var(--fs-sm); color:var(--text-secondary)">Selecciona un avatar oficial o introduce una URL personalizada:</p>
        <div style="display:flex; gap:var(--space-md); justify-content:center; margin-bottom:var(--space-md)">
          ${preDesignedAvatars.map(a => `
            <div class="avatar-option ${selectedAvatar === a.url ? 'selected' : ''}" data-url="${a.url}" style="cursor:pointer; border:2px solid ${selectedAvatar === a.url ? 'var(--accent-red)' : 'transparent'}; border-radius:12px; padding:6px; transition:all 0.2s; text-align:center; background:var(--bg-secondary)">
              <img src="${a.url}" alt="${a.name}" style="width:70px; height:70px; border-radius:12px; object-fit:cover; display:block; margin-bottom:4px;" />
              <span style="font-size:10px; color:var(--text-muted)">${a.name.split(' ')[0]}</span>
            </div>
          `).join('')}
        </div>
        <div class="form-group" style="margin-top:var(--space-sm)">
          <label class="form-label" style="font-size:var(--fs-xs)">O pega una URL de imagen personalizada:</label>
          <input type="url" class="form-input" id="custom-avatar-url" placeholder="https://ejemplo.com/foto.jpg" value="${preDesignedAvatars.some(a => a.url === selectedAvatar) ? '' : selectedAvatar}" />
        </div>
      </div>
    `;

    const { overlay } = showModal('Selecciona tu Avatar', contentHtml, {
      confirmText: 'Seleccionar',
      cancelText: 'Cancelar',
      onConfirm: () => {
        const customUrl = document.getElementById('custom-avatar-url')?.value.trim();
        const selectedOpt = document.querySelector('.avatar-option.selected');
        let finalUrl = user.avatar;

        if (customUrl) {
          finalUrl = customUrl;
        } else if (selectedOpt) {
          finalUrl = selectedOpt.dataset.url;
        }

        selectedAvatar = finalUrl;
        const displayImg = document.getElementById('profile-display-avatar');
        if (displayImg) displayImg.src = finalUrl;
        showToast('Avatar seleccionado. Haz clic en "Guardar Cambios" para guardar de forma permanente.', 'info');
      }
    });

    // Handle avatar option clicks
    const modalEl = document.getElementById('active-modal');
    if (modalEl) {
      modalEl.querySelectorAll('.avatar-option').forEach(opt => {
        opt.addEventListener('click', () => {
          SoundEngine.playToggle();
          modalEl.querySelectorAll('.avatar-option').forEach(o => {
            o.style.borderColor = 'transparent';
            o.classList.remove('selected');
          });
          opt.style.borderColor = 'var(--accent-red)';
          opt.classList.add('selected');
          
          const customInput = document.getElementById('custom-avatar-url');
          if (customInput) customInput.value = '';
        });
      });
    }
  });

  // Save profile changes (to Store, LocalStorage and Supabase)
  document.getElementById('save-profile-btn')?.addEventListener('click', async () => {
    SoundEngine.playClick();
    const name = document.getElementById('profile-name')?.value.trim();
    if (!name) {
      showToast('Por favor, introduce tu nombre.', 'warning');
      return;
    }

    showToast('Guardando cambios en tu perfil...', 'info');

    try {
      // 1. Update globally
      user.name = name;
      user.avatar = selectedAvatar;
      Store.setState('currentUser', user);

      // 2. Update in Supabase if configured, otherwise update local mock data
      if (isSupabaseConfigured()) {
        const supabase = getSupabaseClient();
        if (supabase) {
          const { error } = await supabase
            .from('profiles')
            .update({
              name: name,
              avatar: selectedAvatar
            })
            .eq('id', user.id);

          if (error) throw error;
        }
      } else {
        const { USERS, saveUsersToLocalStorage } = await import('../data/mockData.js');
        const localUser = USERS.find(u => u.id === user.id);
        if (localUser) {
          localUser.name = name;
          localUser.avatar = selectedAvatar;
          saveUsersToLocalStorage();
        }
      }

      showToast('¡Perfil actualizado con éxito!', 'success', 'Éxito');
      // Redirigir a Home suavemente
      setTimeout(() => Router.navigate('/home'), 1000);
    } catch (err) {
      console.error('[Profile Update Error]', err);
      showToast('Error al actualizar perfil: ' + err.message, 'error');
    }
  });

  // Change password
  document.getElementById('change-password-btn')?.addEventListener('click', async () => {
    SoundEngine.playClick();
    const currentPass = document.getElementById('current-password')?.value;
    const newPass = document.getElementById('new-password')?.value;
    const confirmPass = document.getElementById('confirm-password')?.value;

    if (!currentPass || !newPass) {
      showToast('Introduce la contraseña actual y la nueva contraseña.', 'warning');
      return;
    }
    if (newPass !== confirmPass) {
      showToast('Las contraseñas no coinciden.', 'error');
      return;
    }

    showToast('Actualizando contraseña...', 'info');

    try {
      if (isSupabaseConfigured()) {
        const supabase = getSupabaseClient();
        if (supabase) {
          const { error } = await supabase.auth.updateUser({
            password: newPass
          });
          if (error) throw error;
        }
      } else {
        // Mock Mode: update local USERS pass
        const { USERS, saveUsersToLocalStorage } = await import('../data/mockData.js');
        const localUser = USERS.find(u => u.id === user.id);
        if (localUser) {
          localUser.password = newPass;
          saveUsersToLocalStorage();
        }
      }

      showToast('Contraseña actualizada exitosamente.', 'success');
      
      // Clear inputs
      document.getElementById('current-password').value = '';
      document.getElementById('new-password').value = '';
      document.getElementById('confirm-password').value = '';
    } catch (err) {
      console.error('[Password Update Error]', err);
      showToast('Error al cambiar contraseña: ' + err.message, 'error');
    }
  });

  // Sound toggle
  document.getElementById('pref-sound')?.addEventListener('change', (e) => {
    SoundEngine.setEnabled(e.target.checked);
    SoundEngine.playToggle();
  });

  // Logout
  document.getElementById('logout-profile-btn')?.addEventListener('click', async () => {
    SoundEngine.playClick();
    await Auth.logout();
    Router.navigate('/login');
  });
}
