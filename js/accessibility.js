// DALYFLIX Accessibility Module - Premium Center

class AccessibilityManager {
  constructor() {
    this.defaultSettings = {
      dyslexicFont: false,
      highContrast: false,
      largeText: false,
      reducedMotion: false,
      visibleFocus: false,
      colorblindMode: 'off',
      lightTheme: false,
      soundEnabled: true
    };
    
    this.settings = JSON.parse(localStorage.getItem('dalyflix_accessibility')) || { ...this.defaultSettings };
    this.injectColorblindSVG();
    this.init();
  }

  injectColorblindSVG() {
    if (document.getElementById('a11y-svg-filters')) return;
    const svg = `
      <svg id="a11y-svg-filters" style="display: none;" xmlns="http://www.w3.org/2000/svg">
        <filter id="a11y-filter-protanopia">
          <feColorMatrix type="matrix" values="0.567,0.433,0,0,0 0.558,0.442,0,0,0 0,0.242,0.758,0,0 0,0,0,1,0"/>
        </filter>
        <filter id="a11y-filter-deuteranopia">
          <feColorMatrix type="matrix" values="0.625,0.375,0,0,0 0.7,0.3,0,0,0 0,0.3,0.7,0,0 0,0,0,1,0"/>
        </filter>
        <filter id="a11y-filter-tritanopia">
          <feColorMatrix type="matrix" values="0.95,0.05,0,0,0 0,0.433,0.567,0,0 0,0.475,0.525,0,0 0,0,0,1,0"/>
        </filter>
        <filter id="a11y-filter-achromatopsia">
          <feColorMatrix type="matrix" values="0.299,0.587,0.114,0,0 0.299,0.587,0.114,0,0 0.299,0.587,0.114,0,0 0,0,0,1,0"/>
        </filter>
      </svg>
    `;
    document.body.insertAdjacentHTML('beforeend', svg);
  }

  init() {
    this.applySettings();
    this.renderMenu();
  }

  applySettings() {
    const root = document.documentElement;
    
    // Large Text
    if (this.settings.largeText) {
      document.body.classList.add('a11y-large-text');
    } else {
      document.body.classList.remove('a11y-large-text');
    }

    // High Contrast
    if (this.settings.highContrast) {
      document.body.classList.add('a11y-high-contrast');
    } else {
      document.body.classList.remove('a11y-high-contrast');
    }

    // Reduced Motion
    if (this.settings.reducedMotion) {
      document.documentElement.classList.add('a11y-reduced-motion');
      // console log removed
    } else {
      document.documentElement.classList.remove('a11y-reduced-motion');
      // console log removed
    }

    // Dyslexic Font
    if (this.settings.dyslexicFont) {
      document.body.classList.add('a11y-dyslexic-font');
    } else {
      document.body.classList.remove('a11y-dyslexic-font');
    }

    // Visible Focus
    if (this.settings.visibleFocus) {
      document.documentElement.classList.add('a11y-visible-focus');
      // console log removed
    } else {
      document.documentElement.classList.remove('a11y-visible-focus');
      // console log removed
    }

    // Theme (Light/Dark)
    if (this.settings.lightTheme) {
      document.documentElement.classList.add('theme-light');
      // console log removed
    } else {
      document.documentElement.classList.remove('theme-light');
      // console log removed
    }

    // Colorblindness
    document.body.classList.remove('a11y-cb-protanopia', 'a11y-cb-deuteranopia', 'a11y-cb-tritanopia', 'a11y-cb-achromatopsia');
    if (this.settings.colorblindMode !== 'off') {
      document.body.classList.add(`a11y-cb-${this.settings.colorblindMode}`);
    }
    // console log removed

    // Sound
    if (window.SoundEngine) {
      window.SoundEngine.setEnabled(this.settings.soundEnabled !== false);
    }

    localStorage.setItem('dalyflix_accessibility', JSON.stringify(this.settings));
  }

  toggleSetting(key, value = null) {
    if (value !== null) {
      this.settings[key] = value;
    } else {
      this.settings[key] = !this.settings[key];
    }
    this.applySettings();
    this.updateMenuUI();
  }

  resetSettings() {
    this.settings = { ...this.defaultSettings };
    this.applySettings();
    this.updateMenuUI();
  }

  renderMenu() {
    const menuHtml = `
      <div id="a11y-menu-container" class="a11y-menu-hidden">
        <button id="a11y-toggle-btn" aria-label="Centro de Accesibilidad">
          <svg viewBox="0 0 24 24" width="28" height="28" fill="currentColor">
            <path d="M12 2c1.1 0 2 .9 2 2s-.9 2-2 2-2-.9-2-2 .9-2 2-2zm9 7h-6v13h-2v-6h-2v6H9V9H3V7h18v2z"/>
          </svg>
        </button>
        <div id="a11y-panel">
          <div class="a11y-panel-header">
            <h3>Centro de Accesibilidad</h3>
            <p>Personaliza tu experiencia DALYFLIX</p>
          </div>
          
          <div class="a11y-panel-body">
            
            <!-- Tema Claro -->
            <div class="a11y-setting-row">
              <div class="a11y-setting-info">
                <strong>Modo Claro</strong>
                <span>Invierte los colores oscuros de la plataforma.</span>
              </div>
              <label class="a11y-switch">
                <input type="checkbox" id="a11y-light-theme" ${this.settings.lightTheme ? 'checked' : ''}>
                <span class="a11y-slider"></span>
              </label>
            </div>

            <!-- Dislexia -->
            <div class="a11y-setting-row">
              <div class="a11y-setting-info">
                <strong>Modo Dislexia</strong>
                <span>Fuente adaptada para mejor legibilidad.</span>
              </div>
              <label class="a11y-switch">
                <input type="checkbox" id="a11y-dyslexic-font" ${this.settings.dyslexicFont ? 'checked' : ''}>
                <span class="a11y-slider"></span>
              </label>
            </div>

            <!-- Alto Contraste -->
            <div class="a11y-setting-row">
              <div class="a11y-setting-info">
                <strong>Alto Contraste</strong>
                <span>Aumenta el contraste de elementos oscuros.</span>
              </div>
              <label class="a11y-switch">
                <input type="checkbox" id="a11y-high-contrast" ${this.settings.highContrast ? 'checked' : ''}>
                <span class="a11y-slider"></span>
              </label>
            </div>

            <!-- Texto Grande -->
            <div class="a11y-setting-row">
              <div class="a11y-setting-info">
                <strong>Texto Grande</strong>
                <span>Incrementa el tamaño base de la letra.</span>
              </div>
              <label class="a11y-switch">
                <input type="checkbox" id="a11y-large-text" ${this.settings.largeText ? 'checked' : ''}>
                <span class="a11y-slider"></span>
              </label>
            </div>

            <!-- Sonido Global -->
            <div class="a11y-setting-row">
              <div class="a11y-setting-info">
                <strong>Efectos de Sonido</strong>
                <span>Habilita los audios interactivos.</span>
              </div>
              <label class="a11y-switch">
                <input type="checkbox" id="a11y-sound-enabled" ${this.settings.soundEnabled !== false ? 'checked' : ''}>
                <span class="a11y-slider"></span>
              </label>
            </div>

            <!-- Menos Animaciones -->
            <div class="a11y-setting-row">
              <div class="a11y-setting-info">
                <strong>Menos Animaciones</strong>
                <span>Desactiva efectos visuales y transiciones.</span>
              </div>
              <label class="a11y-switch">
                <input type="checkbox" id="a11y-reduced-motion" ${this.settings.reducedMotion ? 'checked' : ''}>
                <span class="a11y-slider"></span>
              </label>
            </div>

            <!-- Foco Visible -->
            <div class="a11y-setting-row">
              <div class="a11y-setting-info">
                <strong>Foco Visible</strong>
                <span>Resalta navegación con teclado (Tab).</span>
              </div>
              <label class="a11y-switch">
                <input type="checkbox" id="a11y-visible-focus" ${this.settings.visibleFocus ? 'checked' : ''}>
                <span class="a11y-slider"></span>
              </label>
            </div>

            <!-- Daltonismo -->
            <div class="a11y-setting-column">
              <div class="a11y-setting-info">
                <strong>Filtros de Daltonismo</strong>
                <span>Ajusta la paleta de colores de la pantalla.</span>
              </div>
              <select id="a11y-colorblind-mode" class="a11y-select" style="margin-bottom:8px">
                <option value="off" ${this.settings.colorblindMode === 'off' ? 'selected' : ''}>Ninguno / Vista normal</option>
                <option value="protanopia" ${this.settings.colorblindMode === 'protanopia' ? 'selected' : ''}>Protanopía (Rojo-Débil)</option>
                <option value="deuteranopia" ${this.settings.colorblindMode === 'deuteranopia' ? 'selected' : ''}>Deuteranopía (Verde-Débil)</option>
                <option value="tritanopia" ${this.settings.colorblindMode === 'tritanopia' ? 'selected' : ''}>Tritanopía (Azul-Débil)</option>
                <option value="achromatopsia" ${this.settings.colorblindMode === 'achromatopsia' ? 'selected' : ''}>Acromatopsia (Monocromático)</option>
              </select>
              <button id="a11y-test-color-btn" class="a11y-btn-reset" style="font-size:0.8rem; background:var(--accent-red); color:white; border:none; padding:4px 8px; border-radius:4px; margin-top:4px; cursor:pointer;">Verificar Filtro Visual</button>
            </div>
            
          </div>
          
          <div class="a11y-panel-footer">
            <button id="a11y-reset-btn" class="a11y-btn-reset">Restablecer Configuración</button>
          </div>
        </div>
      </div>
    `;

    document.body.insertAdjacentHTML('beforeend', menuHtml);

    // Events
    document.getElementById('a11y-toggle-btn').addEventListener('click', () => {
      document.getElementById('a11y-menu-container').classList.toggle('a11y-menu-hidden');
    });

    document.getElementById('a11y-light-theme').addEventListener('change', () => this.toggleSetting('lightTheme'));
    document.getElementById('a11y-dyslexic-font').addEventListener('change', () => this.toggleSetting('dyslexicFont'));
    document.getElementById('a11y-high-contrast').addEventListener('change', () => this.toggleSetting('highContrast'));
    document.getElementById('a11y-large-text').addEventListener('change', () => this.toggleSetting('largeText'));
    document.getElementById('a11y-sound-enabled').addEventListener('change', () => this.toggleSetting('soundEnabled'));
    document.getElementById('a11y-reduced-motion').addEventListener('change', () => this.toggleSetting('reducedMotion'));
    document.getElementById('a11y-visible-focus').addEventListener('change', () => this.toggleSetting('visibleFocus'));
    
    document.getElementById('a11y-colorblind-mode').addEventListener('change', (e) => {
      this.toggleSetting('colorblindMode', e.target.value);
    });

    document.getElementById('a11y-test-color-btn').addEventListener('click', () => {
      // Create a test rainbow element to verify the filter
      let testModal = document.getElementById('a11y-test-modal');
      if (!testModal) {
        testModal = document.createElement('div');
        testModal.id = 'a11y-test-modal';
        testModal.style.position = 'fixed';
        testModal.style.top = '50%';
        testModal.style.left = '50%';
        testModal.style.transform = 'translate(-50%, -50%)';
        testModal.style.padding = '20px';
        testModal.style.background = '#fff';
        testModal.style.borderRadius = '12px';
        testModal.style.boxShadow = '0 10px 30px rgba(0,0,0,0.5)';
        testModal.style.zIndex = '99999';
        testModal.style.textAlign = 'center';
        
        testModal.innerHTML = `
          <h3 style="color:#333; margin-top:0;">Verificación de Daltonismo</h3>
          <p style="color:#666; font-size:12px; margin-bottom:15px">Observa cómo cambian estos colores al alternar filtros:</p>
          <div style="display:flex; width:300px; height:60px; border-radius:8px; overflow:hidden; margin:0 auto 20px auto;">
            <div style="flex:1; background:#FF0000;" title="Rojo Puro"></div>
            <div style="flex:1; background:#00FF00;" title="Verde Puro"></div>
            <div style="flex:1; background:#0000FF;" title="Azul Puro"></div>
            <div style="flex:1; background:#FFFF00;" title="Amarillo"></div>
          </div>
          <button id="a11y-close-test-btn" style="background:#333; color:white; border:none; padding:8px 16px; border-radius:6px; cursor:pointer;">Cerrar Prueba</button>
        `;
        document.body.appendChild(testModal);
        
        document.getElementById('a11y-close-test-btn').addEventListener('click', () => {
          testModal.remove();
        });
      }
      
      const selectEl = document.getElementById('a11y-colorblind-mode');
      const text = selectEl.options[selectEl.selectedIndex].text;
      const toast = document.createElement('div');
      toast.style.position = 'fixed';
      toast.style.bottom = '20px';
      toast.style.right = '20px';
      toast.style.background = 'var(--accent-red)';
      toast.style.color = 'white';
      toast.style.padding = '10px 20px';
      toast.style.borderRadius = '8px';
      toast.style.zIndex = '999999';
      toast.innerHTML = `Filtro aplicado: <strong>${text}</strong>`;
      document.body.appendChild(toast);
      setTimeout(() => toast.remove(), 2500);
    });

    document.getElementById('a11y-reset-btn').addEventListener('click', () => {
      this.resetSettings();
    });
  }

  updateMenuUI() {
    document.getElementById('a11y-light-theme').checked = this.settings.lightTheme;
    document.getElementById('a11y-dyslexic-font').checked = this.settings.dyslexicFont;
    document.getElementById('a11y-high-contrast').checked = this.settings.highContrast;
    document.getElementById('a11y-large-text').checked = this.settings.largeText;
    document.getElementById('a11y-sound-enabled').checked = this.settings.soundEnabled !== false;
    document.getElementById('a11y-reduced-motion').checked = this.settings.reducedMotion;
    document.getElementById('a11y-visible-focus').checked = this.settings.visibleFocus;
    document.getElementById('a11y-colorblind-mode').value = this.settings.colorblindMode;
  }
}

document.addEventListener('DOMContentLoaded', () => {
  window.a11yManager = new AccessibilityManager();
});
