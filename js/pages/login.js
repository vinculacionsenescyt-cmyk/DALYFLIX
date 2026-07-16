// ============================================
// DALYFLIX Login Page
// ============================================

import Auth from '../auth.js';
import Router from '../router.js';
import SoundEngine from '../sound.js';
import Store from '../store.js';
import { showToast } from '../components/ui.js';

export default async function renderLoginPage(container) {
  // If already authenticated, redirect
  if (Auth.isAuthenticated()) {
    Router.navigate('/home');
    return;
  }

  const isRecovery = window.location.href.includes('type=recovery') || window.location.hash.includes('type=recovery');

  if (isRecovery) {
    container.innerHTML = `
      <div class="login-page" id="login-page">
        <div class="login-bg"></div>
        <div class="login-header">
          <div class="login-logo">DALYFLIX</div>
        </div>
        <div class="login-container">
          <div class="login-card">
            <div>
              <h2 class="login-title">Nueva Contraseña</h2>
              <p style="font-size:var(--fs-sm); color:var(--text-secondary); margin-bottom:var(--space-lg); line-height:1.4">
                Has accedido mediante un enlace de recuperación de Supabase. Ingresa tu nueva contraseña para actualizar tu cuenta.
              </p>
              <form class="login-form" id="recovery-form">
                <div class="form-group">
                  <input type="password" class="form-input" id="recovery-password" placeholder="Nueva contraseña" required minlength="6" autocomplete="new-password" />
                </div>
                <div class="form-group">
                  <input type="password" class="form-input" id="recovery-confirm" placeholder="Confirmar nueva contraseña" required minlength="6" autocomplete="new-password" />
                </div>
                <div id="recovery-error" style="display:none" class="form-error"></div>
                <button type="submit" class="btn btn-primary login-btn" id="recovery-submit">
                  Guardar y Entrar
                </button>
              </form>
              <div style="margin-top:var(--space-lg); text-align:center">
                <a href="#/login" class="login-signup" style="font-size:var(--fs-xs); color:var(--text-muted)">Cancelar y volver al inicio</a>
              </div>
            </div>
          </div>
        </div>
        <div class="login-footer">
          <div class="footer-content">
            <span class="footer-brand" style="font-size:1rem">DALYFLIX</span>
            <div style="display:flex; flex-direction:column; gap: 4px;">
              <p class="footer-copy">© 2026 DALYFLIX. Recuperación de Credenciales.</p>
              <p style="font-size:var(--fs-xs); color:var(--text-muted); margin:0;">
                Responsable, Diseñadora y Desarrolladora: <strong><a href="#/developer" style="color: inherit; text-decoration: underline;">Dalila Rodríguez</a></strong>
              </p>
            </div>
          </div>
        </div>
      </div>
    `;

    // Reset password submission handler
    const recoveryForm = document.getElementById('recovery-form');
    recoveryForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const newPass = document.getElementById('recovery-password').value;
      const confirmPass = document.getElementById('recovery-confirm').value;
      const errorEl = document.getElementById('recovery-error');

      if (newPass !== confirmPass) {
        errorEl.textContent = 'Las contraseñas no coinciden.';
        errorEl.style.display = 'block';
        SoundEngine.playError();
        return;
      }

      errorEl.style.display = 'none';
      const submitBtn = document.getElementById('recovery-submit');
      submitBtn.disabled = true;
      submitBtn.textContent = 'Actualizando...';

      try {
        const clientMod = await import('../supabaseClient.js');
        if (!clientMod.isSupabaseConfigured()) {
          throw new Error('Supabase no está configurado.');
        }
        const supabase = clientMod.getSupabaseClient();
        if (!supabase) {
          throw new Error('No se pudo inicializar el cliente de Supabase.');
        }

        // 1. Update user password in Supabase
        const { error } = await supabase.auth.updateUser({ password: newPass });
        if (error) throw error;

        // 2. Fetch the active user details
        const { data: { user }, error: userErr } = await supabase.auth.getUser();
        if (userErr || !user) throw new Error('No se pudo recuperar la información del usuario.');

        // 3. Get profile details from profiles table
        const { data: profile, error: profileErr } = await supabase
          .from('profiles')
          .select('*')
          .eq('id', user.id)
          .single();

        if (profileErr || !profile) {
          throw new Error('No se encontró el perfil de usuario asociado en la base de datos.');
        }

        // 4. Log in into the Store
        Store.setState('currentUser', profile);
        Store.setState('isAuthenticated', true);

        // 5. Sync database data
        const { syncDataFromSupabase } = await import('../data/mockData.js');
        await syncDataFromSupabase();

        showToast('¡Contraseña actualizada con éxito!', 'success', 'Acceso Concedido', () => SoundEngine.playTaDum());
        
        // Redirect home after ta-dum sound finishes
        setTimeout(() => {
          window.location.hash = '#/home';
        }, 2200);
      } catch (err) {
        console.error(err);
        errorEl.textContent = 'Error: ' + err.message;
        errorEl.style.display = 'block';
        submitBtn.disabled = false;
        submitBtn.textContent = 'Guardar y Entrar';
        SoundEngine.playError();
      }
    });

    return;
  }

  container.innerHTML = `
    <div class="login-page" id="login-page">
      <div class="login-bg"></div>
      <div class="login-header">
        <div class="login-logo">DALYFLIX</div>
      </div>
      <div class="login-container">
        <div class="login-card">
          <div id="login-form-container">
            <h2 class="login-title">Iniciar Sesión</h2>
            <form class="login-form" id="login-form">
              <div class="form-group">
                <input type="email" class="form-input" id="login-email" placeholder="Correo electrónico" required autocomplete="email" />
              </div>
              <div class="form-group">
                <input type="password" class="form-input" id="login-password" placeholder="Contraseña" required autocomplete="current-password" />
              </div>
              <div id="login-error" style="display:none" class="form-error"></div>
              <button type="submit" class="btn btn-primary login-btn" id="login-submit">
                Iniciar Sesión
              </button>
              <div class="login-options">
                <label class="form-checkbox">
                  <input type="checkbox" /> Recordarme
                </label>
                <a href="#" id="forgot-password">¿Necesitas ayuda?</a>
              </div>
            </form>
            <p class="login-signup">
              ¿Nuevo en DALYFLIX? <a href="#" id="show-register">Regístrate ahora.</a>
            </p>
          </div>
          <div id="register-form-container" style="display:none">
            <h2 class="login-title">Crear Cuenta</h2>
            <form class="login-form" id="register-form">
              <div class="form-group">
                <input type="text" class="form-input" id="reg-name" placeholder="Nombre completo" required />
              </div>
              <div class="form-group">
                <input type="email" class="form-input" id="reg-email" placeholder="Correo electrónico" required />
              </div>
              <div class="form-group">
                <input type="password" class="form-input" id="reg-password" placeholder="Contraseña" required minlength="6" />
              </div>
              <div class="form-group">
                <label class="form-label">Selecciona tu rol</label>
                <div class="login-role-select" id="role-select">
                  <button type="button" class="login-role-option selected" data-role="student">Estudiante</button>
                  <button type="button" class="login-role-option" data-role="teacher">Docente</button>
                  <button type="button" class="login-role-option" data-role="admin">Administrador</button>
                </div>
              </div>
              <div class="form-group" id="admin-key-container" style="display:none; margin-top: var(--space-md);">
                <input type="password" class="form-input" id="reg-admin-key" placeholder="Clave Maestra de Administrador" />
              </div>
              <div id="register-error" style="display:none" class="form-error"></div>
              <button type="submit" class="btn btn-primary login-btn" id="register-submit">
                Crear Cuenta
              </button>
            </form>
            <p class="login-signup">
              ¿Ya tienes cuenta? <a href="#" id="show-login">Inicia sesión.</a>
            </p>
          </div>
          <div class="login-divider">o</div>
          <div style="text-align:center">
            <p style="font-size:var(--fs-xs); color:var(--text-muted); margin-bottom:var(--space-md)">Usuarios de demostración:</p>
            <div style="display:flex; gap:var(--space-sm); justify-content:center; flex-wrap:wrap">
              <button class="btn btn-outline btn-sm demo-login" data-email="admin@dalyflix.edu" data-pass="admin123">Admin</button>
              <button class="btn btn-outline btn-sm demo-login" data-email="docente@dalyflix.edu" data-pass="docente123">Docente</button>
              <button class="btn btn-outline btn-sm demo-login" data-email="estudiante@dalyflix.edu" data-pass="estudiante123">Estudiante</button>
            </div>
            
            <div style="margin-top:var(--space-md); border-top:1px dashed var(--border-color); padding-top:var(--space-md)">
              <button class="btn btn-ghost btn-sm" id="reset-config-btn" style="font-size:var(--fs-xs); color:var(--accent-red); width:100%; display:flex; align-items:center; justify-content:center; gap:4px">
                ⚙️ Restablecer a Modo Local (Sin Supabase)
              </button>
            </div>
          </div>
        </div>
      </div>
      <div class="login-footer">
        <div class="footer-content">
          <span class="footer-brand" style="font-size:1rem">DALYFLIX</span>
          <div class="footer-links">
            <a href="#">FAQ</a>
            <a href="#">Centro de Ayuda</a>
            <a href="#">Términos de Uso</a>
            <a href="#">Privacidad</a>
          </div>
          <div style="display:flex; flex-direction:column; gap: 4px; text-align:right;">
            <p class="footer-copy">© 2026 DALYFLIX. Plataforma Educativa Premium.</p>
            <p style="font-size:var(--fs-xs); color:var(--text-muted); margin:0;">
              Responsable, Diseñadora y Desarrolladora: <strong><a href="#/developer" style="color: inherit; text-decoration: underline;">Dalila Rodríguez</a></strong>
            </p>
          </div>
        </div>
      </div>
    </div>
  `;

  // Play ta-dum on first visit
  setTimeout(() => SoundEngine.playTaDum(), 300);

  // Reset config button
  document.getElementById('reset-config-btn')?.addEventListener('click', (e) => {
    e.preventDefault();
    SoundEngine.playToggle();
    const settings = Store.getState().appSettings;
    settings.supabaseConnected = false;
    settings.supabaseUrl = '';
    settings.supabaseAnonKey = '';
    Store.setState('appSettings', settings);

    import('../supabaseClient.js').then((clientMod) => {
      clientMod.resetSupabaseClient();
      showToast('Se ha desactivado Supabase. Iniciando en Modo Local (offline)...', 'info', 'Modo Local');
      setTimeout(() => window.location.reload(), 1500);
    });
  });

  // Login form
  const loginForm = document.getElementById('login-form');
  loginForm.addEventListener('submit', (e) => {
    e.preventDefault();
    handleLogin();
  });

  document.getElementById('forgot-password')?.addEventListener('click', (e) => {
    e.preventDefault();
    SoundEngine.playClick();
    const emailInput = document.getElementById('login-email').value;
    if (!emailInput) {
      showToast('Por favor, ingresa tu correo electrónico para recuperar tu contraseña.', 'warning', 'Correo Requerido');
      return;
    }
    showToast('Si el correo está registrado, recibirás instrucciones para recuperar tu contraseña.', 'info', 'Recuperación Iniciada');
  });

  // Register form
  const registerForm = document.getElementById('register-form');
  registerForm.addEventListener('submit', (e) => {
    e.preventDefault();
    handleRegister();
  });

  // Toggle forms
  document.getElementById('show-register').addEventListener('click', (e) => {
    e.preventDefault();
    SoundEngine.playClick();
    document.getElementById('login-form-container').style.display = 'none';
    document.getElementById('register-form-container').style.display = 'block';
  });

  document.getElementById('show-login').addEventListener('click', (e) => {
    e.preventDefault();
    SoundEngine.playClick();
    document.getElementById('login-form-container').style.display = 'block';
    document.getElementById('register-form-container').style.display = 'none';
  });

  // Demo login buttons
  document.querySelectorAll('.demo-login').forEach(btn => {
    btn.addEventListener('click', () => {
      SoundEngine.playClick();
      document.getElementById('login-email').value = btn.dataset.email;
      document.getElementById('login-password').value = btn.dataset.pass;
      document.getElementById('login-form-container').style.display = 'block';
      document.getElementById('register-form-container').style.display = 'none';
      setTimeout(handleLogin, 200);
    });
    btn.addEventListener('mouseenter', () => SoundEngine.playHover());
  });
}

async function handleLogin() {
  const email = document.getElementById('login-email').value.trim();
  const password = document.getElementById('login-password').value;
  const errorEl = document.getElementById('login-error');

  if (!email || !password) {
    errorEl.textContent = 'Por favor, completa todos los campos.';
    errorEl.style.display = 'block';
    SoundEngine.playError();
    return;
  }

  const result = await Auth.login(email, password);

  if (result.success) {
    showToast(`¡Bienvenido/a, ${result.user.name}!`, 'success', 'Sesión Iniciada');
    
    // Reproducir la animación completa tipo Netflix y el sonido
    const overlay = document.createElement('div');
    overlay.id = 'intro-overlay';
    overlay.innerHTML = '<div class="intro-logo">DALYFLIX</div>';
    document.body.appendChild(overlay);
    SoundEngine.playTaDum();
    
    setTimeout(() => {
      overlay.classList.add('fade-out');
      setTimeout(() => {
        overlay.remove();
        Router.navigate('/home');
      }, 800);
    }, 2500); // Darle tiempo a la animación netflixIntro para terminar (2.5s)
  } else {
    errorEl.textContent = result.error;
    errorEl.style.display = 'block';
    SoundEngine.playError();
  }
}

async function handleRegister() {
  const name = document.getElementById('reg-name').value.trim();
  const email = document.getElementById('reg-email').value.trim();
  const password = document.getElementById('reg-password').value;
  const role = document.querySelector('#role-select .login-role-option.selected')?.dataset.role || 'student';
  const errorEl = document.getElementById('register-error');

  if (!name || !email || !password) {
    errorEl.textContent = 'Por favor, completa todos los campos.';
    errorEl.style.display = 'block';
    SoundEngine.playError();
    return;
  }

  if (role === 'admin') {
    const adminKey = document.getElementById('reg-admin-key').value;
    if (adminKey !== 'admin123' && adminKey !== 'dalyflix') {
      errorEl.textContent = 'Clave de Administrador incorrecta.';
      errorEl.style.display = 'block';
      SoundEngine.playError();
      return;
    }
  }

  const result = await Auth.register(name, email, password, role);

  if (result.success) {
    showToast(`¡Cuenta creada! Bienvenido/a, ${result.user.name}`, 'success');
    
    // Reproducir la animación completa tipo Netflix y el sonido
    const overlay = document.createElement('div');
    overlay.id = 'intro-overlay';
    overlay.innerHTML = '<div class="intro-logo">DALYFLIX</div>';
    document.body.appendChild(overlay);
    SoundEngine.playTaDum();
    
    setTimeout(() => {
      overlay.classList.add('fade-out');
      setTimeout(() => {
        overlay.remove();
        Router.navigate('/home');
      }, 800);
    }, 2500);
  } else {
    errorEl.textContent = result.error;
    errorEl.style.display = 'block';
    SoundEngine.playError();
  }
}
