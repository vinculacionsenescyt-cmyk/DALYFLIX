// DALYFLIX Neuro-didactic Features Module

class NeuroManager {
  constructor() {
    this.state = JSON.parse(localStorage.getItem('dalyflix_neuro_state')) || {
      studyTimeMinutes: 0,
      completedModules: [],
      badges: []
    };
    
    this.pomodoroInterval = null;
    this.sessionStartTime = Date.now();
    
    this.init();
  }

  init() {
    this.startPomodoro();
    this.renderBadgesPanel();
  }

  startPomodoro() {
    // Check every minute
    this.pomodoroInterval = setInterval(() => {
      const elapsedMinutes = Math.floor((Date.now() - this.sessionStartTime) / 60000);
      
      // Recommend break every 25 minutes
      if (elapsedMinutes > 0 && elapsedMinutes % 25 === 0) {
        this.showPomodoroAlert();
      }
    }, 60000);
  }

  showPomodoroAlert() {
    const alertHtml = `
      <div id="neuro-alert" class="neuro-modal">
        <div class="neuro-modal-content">
          <h3>¡Tiempo de un respiro!</h3>
          <p>Has estado estudiando por 25 minutos. Tu cerebro necesita asimilar la información. Te sugerimos tomar 5 minutos de pausa activa.</p>
          <button id="neuro-alert-close" class="btn btn-primary">Entendido</button>
        </div>
      </div>
    `;
    
    if (!document.getElementById('neuro-alert')) {
      document.body.insertAdjacentHTML('beforeend', alertHtml);
      document.getElementById('neuro-alert-close').addEventListener('click', () => {
        document.getElementById('neuro-alert').remove();
      });
    }
  }

  markModuleComplete(moduleId) {
    if (!this.state.completedModules.includes(moduleId)) {
      this.state.completedModules.push(moduleId);
      this.checkBadges();
      this.saveState();
      this.showCelebration();
    }
  }

  checkBadges() {
    const numCompleted = this.state.completedModules.length;
    
    const badgesDict = [
      { id: 'first_module', name: 'Primer Paso', threshold: 1, icon: '🌟' },
      { id: 'five_modules', name: 'Estudiante Constante', threshold: 5, icon: '🔥' },
      { id: 'ten_modules', name: 'Experto DALYFLIX', threshold: 10, icon: '👑' }
    ];

    badgesDict.forEach(b => {
      if (numCompleted >= b.threshold && !this.state.badges.find(x => x.id === b.id)) {
        this.state.badges.push(b);
        this.showBadgeNotification(b);
      }
    });
  }

  showCelebration() {
    // A subtle animation for completing a module
    const overlay = document.createElement('div');
    overlay.className = 'neuro-celebration';
    overlay.innerHTML = '<h2>¡Módulo Completado! 🎉</h2>';
    document.body.appendChild(overlay);
    
    setTimeout(() => {
      overlay.classList.add('fade-out');
      setTimeout(() => overlay.remove(), 1000);
    }, 2000);
  }

  showBadgeNotification(badge) {
    const notif = document.createElement('div');
    notif.className = 'neuro-badge-notif';
    notif.innerHTML = `<span class="badge-icon">${badge.icon}</span> <div><strong>¡Insignia Desbloqueada!</strong><br/>${badge.name}</div>`;
    document.body.appendChild(notif);

    setTimeout(() => {
      notif.classList.add('fade-out');
      setTimeout(() => notif.remove(), 500);
    }, 4000);
  }

  renderBadgesPanel() {
    // If we are in a profile or dashboard view, render badges
    // We can expose this method to be called from app.js when needed
  }

  saveState() {
    localStorage.setItem('dalyflix_neuro_state', JSON.stringify(this.state));
  }
}

document.addEventListener('DOMContentLoaded', () => {
  window.neuroManager = new NeuroManager();
});
