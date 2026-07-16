// ============================================
// DALYFLIX Authentication Module
// Mock auth system with role-based access
// ============================================

import Store from './store.js';
import { USERS } from './data/mockData.js';
import { getSupabaseClient, isSupabaseConfigured } from './supabaseClient.js';

const Auth = (() => {
  async function login(email, password) {
    if (isSupabaseConfigured()) {
      const supabase = getSupabaseClient();
      if (!supabase) {
        return { success: false, error: 'Supabase no está inicializado.' };
      }

      const { data, error } = await supabase.auth.signInWithPassword({ email, password });
      if (error) {
        return { success: false, error: 'Correo electrónico o contraseña incorrectos en Supabase.' };
      }

      // Obtener el perfil público
      const { data: profile, error: profileErr } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', data.user.id)
        .single();

      if (profileErr || !profile) {
        return { success: false, error: 'No se encontró el perfil de usuario en la base de datos.' };
      }

      if (profile.suspended) {
        return { success: false, error: 'Esta cuenta ha sido suspendida. Contacta al administrador.' };
      }

      Store.setState('currentUser', profile);
      Store.setState('isAuthenticated', true);

      // Cargar datos de la base de datos de Supabase en los arrays de mockData
      const { syncDataFromSupabase } = await import('./data/mockData.js');
      await syncDataFromSupabase();

      return { success: true, user: profile };
    }

    // Modo local / mock
    const user = USERS.find(u =>
      u.email.toLowerCase() === email.toLowerCase() && u.password === password
    );

    if (!user) {
      return { success: false, error: 'Correo electrónico o contraseña incorrectos.' };
    }

    if (user.suspended) {
      return { success: false, error: 'Esta cuenta ha sido suspendida. Contacta al administrador.' };
    }

    const sessionUser = { ...user };
    delete sessionUser.password;

    Store.setState('currentUser', sessionUser);
    Store.setState('isAuthenticated', true);

    return { success: true, user: sessionUser };
  }

  async function register(name, email, password, role = 'student') {
    if (isSupabaseConfigured()) {
      const supabase = getSupabaseClient();
      if (!supabase) {
        return { success: false, error: 'Supabase no está inicializado.' };
      }

      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: {
            name,
            role,
            avatar: 'assets/images/avatar_estudiante.png'
          }
        }
      });

      if (error) {
        return { success: false, error: error.message };
      }

      // Obtener el perfil público creado por el trigger
      let { data: profile, error: profileErr } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', data.user.id)
        .single();

      if (profileErr || !profile) {
        // Fallback si el trigger tarda o falla: insertar directamente
        const newProfile = {
          id: data.user.id,
          name,
          email,
          role,
          avatar: 'assets/images/avatar_estudiante.png',
          suspended: false
        };
        await supabase.from('profiles').insert([newProfile]);
        profile = newProfile;
      }

      Store.setState('currentUser', profile);
      Store.setState('isAuthenticated', true);

      const { syncDataFromSupabase } = await import('./data/mockData.js');
      await syncDataFromSupabase();

      return { success: true, user: profile };
    }

    // Modo local / mock
    const exists = USERS.find(u => u.email.toLowerCase() === email.toLowerCase());
    if (exists) {
      return { success: false, error: 'Ya existe una cuenta con este correo electrónico.' };
    }

    const newUser = {
      id: 'user_' + Date.now(),
      name,
      email,
      password,
      role,
      avatar: 'assets/images/avatar_estudiante.png',
      createdAt: new Date().toISOString(),
      suspended: false
    };

    USERS.push(newUser);

    const sessionUser = { ...newUser };
    delete sessionUser.password;

    Store.setState('currentUser', sessionUser);
    Store.setState('isAuthenticated', true);

    return { success: true, user: sessionUser };
  }

  async function logout() {
    if (isSupabaseConfigured()) {
      const supabase = getSupabaseClient();
      if (supabase) {
        await supabase.auth.signOut();
      }
    }
    Store.clear();
    return true;
  }

  function getCurrentUser() {
    return Store.getState().currentUser;
  }

  function isAuthenticated() {
    return Store.getState().isAuthenticated && Store.getState().currentUser !== null;
  }

  function hasRole(role) {
    const user = getCurrentUser();
    return user && user.role === role;
  }

  function isAdmin() {
    return hasRole('admin');
  }

  function isDocente() {
    return hasRole('teacher');
  }

  function isEstudiante() {
    return hasRole('student');
  }

  function requireAuth(callback) {
    if (!isAuthenticated()) {
      window.location.hash = '#/login';
      return false;
    }
    if (callback) callback();
    return true;
  }

  function requireRole(role, callback) {
    if (!requireAuth()) return false;
    if (!hasRole(role)) {
      window.location.hash = '#/home';
      return false;
    }
    if (callback) callback();
    return true;
  }

  return {
    login,
    register,
    logout,
    getCurrentUser,
    isAuthenticated,
    hasRole,
    isAdmin,
    isDocente,
    isEstudiante,
    requireAuth,
    requireRole
  };
})();

export default Auth;
