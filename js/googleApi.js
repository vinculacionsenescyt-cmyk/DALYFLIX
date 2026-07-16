// ============================================
// Google API Integration
// ============================================

import Store from './store.js';

let tokenClient = null;
let accessToken = null;
let gapiInitialized = false;

// Cargar GAPI y Google Identity Services
export async function initGoogleApi() {
  if (gapiInitialized) return true;

  const s = Store.getState().appSettings;
  const apiKey = s.googleApiKey;
  const clientId = s.googleClientId;

  if (!apiKey || !clientId) {
    throw new Error('API Key o Client ID de Google no están configurados.');
  }

  return new Promise((resolve, reject) => {
    try {
      gapi.load('client:picker', async () => {
        try {
          await gapi.client.init({
            apiKey: apiKey,
            discoveryDocs: ['https://www.googleapis.com/discovery/v1/apis/drive/v3/rest'],
          });
          
          tokenClient = google.accounts.oauth2.initTokenClient({
            client_id: clientId,
            scope: 'https://www.googleapis.com/auth/drive.readonly',
            callback: (tokenResponse) => {
              if (tokenResponse.error !== undefined) {
                reject(tokenResponse);
              }
              accessToken = tokenResponse.access_token;
              gapiInitialized = true;
              resolve(true);
            },
          });
          
          gapiInitialized = true;
          resolve(true);
        } catch (err) {
          reject(err);
        }
      });
    } catch (err) {
      reject(err);
    }
  });
}

// Asegurarse de tener un token válido (si expira, se requiere nuevo login silencioso o popup)
async function requireAuth() {
  await initGoogleApi();
  if (!accessToken) {
    return new Promise((resolve, reject) => {
      tokenClient.callback = (tokenResponse) => {
        if (tokenResponse.error) return reject(tokenResponse);
        accessToken = tokenResponse.access_token;
        resolve(accessToken);
      };
      tokenClient.requestAccessToken({ prompt: 'consent' });
    });
  }
  return accessToken;
}

// Abrir Google Picker
export async function showPicker() {
  const token = await requireAuth();
  const apiKey = Store.getState().appSettings.googleApiKey;

  return new Promise((resolve, reject) => {
    const view = new google.picker.DocsView(google.picker.ViewId.FOLDERS)
      .setIncludeFolders(true)
      .setSelectFolderEnabled(true);

    const picker = new google.picker.PickerBuilder()
      .addView(view)
      .setOAuthToken(token)
      .setDeveloperKey(apiKey)
      .setCallback((data) => {
        if (data[google.picker.Response.ACTION] === google.picker.Action.PICKED) {
          const doc = data[google.picker.Response.DOCUMENTS][0];
          resolve({
            id: doc[google.picker.Document.ID],
            name: doc[google.picker.Document.NAME]
          });
        } else if (data[google.picker.Response.ACTION] === google.picker.Action.CANCEL) {
          resolve(null);
        }
      })
      .build();
    
    picker.setVisible(true);
  });
}

// Listar archivos de una carpeta (solo primer nivel o max)
export async function fetchFilesFromFolder(folderId) {
  await requireAuth();

  try {
    const response = await gapi.client.drive.files.list({
      q: `'${folderId}' in parents and trashed = false`,
      fields: 'files(id, name, mimeType, size, modifiedTime, webViewLink, iconLink)',
      pageSize: 100,
    });
    return response.result.files || [];
  } catch (err) {
    console.error('Error fetching files:', err);
    throw err;
  }
}
