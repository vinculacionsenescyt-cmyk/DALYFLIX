// ============================================
// DALYFLIX Supabase Client Module
// Handles initialization and client retrieval
// ============================================

import Store from './store.js';

let supabaseInstance = null;

export function getSupabaseClient() {
  if (supabaseInstance) return supabaseInstance;

  const state = Store.getState();
  const { supabaseUrl, supabaseAnonKey, supabaseConnected } = state.appSettings;

  if (supabaseUrl && supabaseAnonKey && supabaseConnected) {
    try {
      if (window.supabase) {
        supabaseInstance = window.supabase.createClient(supabaseUrl, supabaseAnonKey);
        return supabaseInstance;
      } else {
        console.error('[Supabase Client] La librería global de Supabase no está cargada.');
      }
    } catch (e) {
      console.error('[Supabase Client] Error al inicializar el cliente de Supabase:', e);
    }
  }
  return null;
}

export function isSupabaseConfigured() {
  const state = Store.getState();
  return !!(
    state.appSettings.supabaseUrl &&
    state.appSettings.supabaseAnonKey &&
    state.appSettings.supabaseConnected
  );
}

export function resetSupabaseClient() {
  supabaseInstance = null;
}
