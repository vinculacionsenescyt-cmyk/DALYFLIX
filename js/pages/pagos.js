// ============================================
// DALYFLIX Payments Page (Mock DeUna!)
// ============================================

import Auth from '../auth.js';
import Router from '../router.js';
import SoundEngine from '../sound.js';
import { renderNavbar, initNavbar } from '../components/navbar.js';
import { renderFooter, showToast, ICONS } from '../components/ui.js';
import { COURSES, ENROLLMENTS, enrollStudent } from '../data/mockData.js';

export default async function renderPagosPage(container, params) {
  if (!Auth.requireAuth()) return;

  const courseId = params.courseId;
  const course = COURSES.find(c => c.id === courseId);
  const user = Auth.getCurrentUser();

  if (!course) {
    container.innerHTML = '<div class="content-wrapper" style="padding-top:120px"><h2>Curso no encontrado</h2></div>';
    return;
  }

  // Si ya está inscrito, redirigir al curso
  const isEnrolled = ENROLLMENTS.some(e => e.courseId === courseId && e.studentId === user.id);
  if (isEnrolled) {
    Router.navigate(`/course/${courseId}`);
    return;
  }

  container.innerHTML = `
    ${renderNavbar()}
    <div class="page-container" style="padding-top: calc(var(--navbar-height) + var(--space-2xl))">
      <div class="content-wrapper" style="max-width: 800px; margin: 0 auto">
        <h1 style="font-size: var(--fs-3xl); margin-bottom: var(--space-xl); text-align: center">Completar Inscripción</h1>
        
        <div style="display: grid; grid-template-columns: 1fr 1fr; gap: var(--space-2xl); background: var(--bg-card); border: 1px solid var(--border-subtle); border-radius: var(--radius-xl); padding: var(--space-2xl)">
          
          <!-- Detalle del Curso -->
          <div>
            <h3 style="margin-bottom: var(--space-lg); color: var(--text-secondary)">Resumen del Pedido</h3>
            <div style="border-radius: var(--radius-lg); overflow: hidden; margin-bottom: var(--space-md)">
              <img src="${course.coverImage}" alt="${course.title}" style="width: 100%; aspect-ratio: 16/9; object-fit: cover" />
            </div>
            <h4 style="font-size: var(--fs-lg); margin-bottom: var(--space-xs)">${course.title}</h4>
            <p style="font-size: var(--fs-sm); color: var(--text-muted); margin-bottom: var(--space-md)">Por ${user.name}</p>
            
            <div style="display: flex; justify-content: space-between; align-items: center; padding-top: var(--space-md); border-top: 1px solid var(--border-subtle)">
              <span style="font-size: var(--fs-md)">Total:</span>
              <span style="font-size: var(--fs-xl); font-weight: var(--fw-bold); color: var(--accent-red)">$49.99</span>
            </div>
          </div>

          <!-- Metodo de Pago -->
          <div style="display: flex; flex-direction: column; justify-content: center; align-items: center; border-left: 1px solid var(--border-subtle); padding-left: var(--space-2xl)">
            <h3 style="margin-bottom: var(--space-lg)">Paga con DeUna!</h3>
            <div style="background: white; padding: var(--space-md); border-radius: var(--radius-lg); margin-bottom: var(--space-xl)">
              <!-- Placeholder for DeUna QR Code from pagos.png -->
              <img src="assets/images/pagos.png" alt="Código QR DeUna!" style="width: 200px; height: 200px; object-fit: contain; filter: none" onerror="this.src='https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=dalyflix-payment-${courseId}'"/>
            </div>
            <p style="font-size: var(--fs-sm); color: var(--text-muted); text-align: center; margin-bottom: var(--space-xl)">Escanea el código QR con tu app DeUna! para completar la compra.</p>
            
            <button class="btn btn-primary btn-lg" id="confirm-payment-btn" style="width: 100%">
              Simular Pago Exitoso
            </button>
            <button class="btn btn-ghost" id="cancel-payment-btn" style="width: 100%; margin-top: var(--space-sm)">
              Cancelar
            </button>
          </div>
        </div>
      </div>
    </div>
    ${renderFooter()}
  `;

  initNavbar();

  document.getElementById('confirm-payment-btn')?.addEventListener('click', () => {
    SoundEngine.playAchievement();
    enrollStudent(courseId, user.id);
    
    showToast('¡Pago exitoso! Te has inscrito en el curso.', 'success', 'Inscripción Completada');
    
    // Redirect to course after brief delay
    setTimeout(() => {
      Router.navigate(`/course/${courseId}`);
    }, 2000);
  });

  document.getElementById('cancel-payment-btn')?.addEventListener('click', () => {
    SoundEngine.playClick();
    Router.navigate(`/course/${courseId}`);
  });
}
