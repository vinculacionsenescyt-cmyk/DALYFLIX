// ============================================
// DALYFLIX Analytics Panel
// ============================================

import Auth from '../auth.js';
import Router from '../router.js';
import Store from '../store.js';
import { renderNavbar, initNavbar } from '../components/navbar.js';
import { renderFooter, ICONS } from '../components/ui.js';
import { COURSES, USERS } from '../data/mockData.js';

export default async function renderAnalyticsPanelPage(container) {
  if (!Auth.requireAuth()) return;
  
  // Proteccion de ruta
  if (!Auth.isAdmin() && !Auth.isDocente()) {
    container.innerHTML = `
      ${renderNavbar()}
      <div class="page-container" style="display:flex; flex-direction:column; align-items:center; justify-content:center; min-height:80vh; text-align:center">
        <div style="font-size: 60px; margin-bottom: var(--space-md)">⛔</div>
        <h1 style="color:var(--accent-red); margin-bottom:var(--space-md)">Acceso restringido.</h1>
        <p style="margin-bottom:var(--space-xl)">No dispone de permisos para ver analíticas y métricas.</p>
        <button class="btn btn-primary" id="btn-restricted-home">Volver al inicio</button>
      </div>
    `;
    initNavbar();
    document.getElementById('btn-restricted-home').addEventListener('click', () => {
      Router.navigate('/home');
    });
    return;
  }

  // Generar datos simulados si no hay en Store
  let analyticsData = [];
  const state = Store.getState();
  const students = USERS.filter(u => u.role === 'student');

  COURSES.forEach(course => {
    students.forEach(student => {
      // Data simulada: algunos tienen 100%, otros 40%, etc.
      // Se puede reemplazar con data real desde supabase
      const idStr = (student.id + course.id);
      let hash = 0;
      for(let i=0; i<idStr.length; i++) hash = ((hash << 5) - hash) + idStr.charCodeAt(i);
      
      const seed = Math.abs(hash);
      const isEnrolled = (seed % 100) > 30; // 70% chance of being enrolled in this mock
      
      if (isEnrolled) {
        const progress = seed % 101; // 0 to 100
        const accesses = (seed % 50) + 1; // 1 to 50
        const notasParciales = ((seed % 50) + 50) / 10; // 5.0 to 9.9
        const notaFinal = progress === 100 ? (((seed % 30) + 70) / 10).toFixed(1) : 'N/A';
        
        analyticsData.push({
          studentName: student.name,
          studentEmail: student.email,
          courseName: course.title,
          progress: progress,
          accesses: accesses,
          notasParciales: notasParciales.toFixed(1),
          notaFinal: notaFinal
        });
      }
    });
  });

  const totalAccesos = analyticsData.reduce((acc, curr) => acc + curr.accesses, 0);
  const totalEstudiantesActivos = new Set(analyticsData.map(d => d.studentEmail)).size;
  const promediosCompletados = analyticsData.filter(d => d.notaFinal !== 'N/A').map(d => parseFloat(d.notaFinal));
  const promedioGeneral = promediosCompletados.length ? (promediosCompletados.reduce((a,b)=>a+b,0) / promediosCompletados.length).toFixed(1) : '0.0';

  container.innerHTML = `
    ${renderNavbar()}
    <div class="page-container" style="padding-top:120px; min-height:80vh;">
      <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:var(--space-xl)">
        <h1 style="font-size:var(--fs-2xl); font-family:var(--font-display);">Panel de Analíticas y Métricas</h1>
      </div>

      <!-- Tarjetas de Resumen -->
      <div style="display:grid; grid-template-columns:repeat(auto-fit, minmax(250px, 1fr)); gap:var(--space-md); margin-bottom:var(--space-xl)">
        <div class="card card-body" style="text-align:center;">
          <h3 style="color:var(--text-secondary); margin-bottom:var(--space-xs); font-size:var(--fs-sm)">Estudiantes Activos</h3>
          <div style="font-size:3rem; font-weight:bold; color:var(--text-primary)">${totalEstudiantesActivos}</div>
        </div>
        <div class="card card-body" style="text-align:center;">
          <h3 style="color:var(--text-secondary); margin-bottom:var(--space-xs); font-size:var(--fs-sm)">Total de Accesos</h3>
          <div style="font-size:3rem; font-weight:bold; color:var(--text-primary)">${totalAccesos}</div>
        </div>
        <div class="card card-body" style="text-align:center;">
          <h3 style="color:var(--text-secondary); margin-bottom:var(--space-xs); font-size:var(--fs-sm)">Promedio General (Final)</h3>
          <div style="font-size:3rem; font-weight:bold; color:var(--accent-red)">${promedioGeneral}</div>
        </div>
      </div>

      <!-- Tabla de Datos -->
      <div class="card">
        <div style="padding:var(--space-md); border-bottom:1px solid var(--border-color)">
          <h2 style="font-size:var(--fs-lg)">Desempeño por Estudiante y Curso</h2>
        </div>
        <div style="overflow-x:auto;">
          <table style="width:100%; border-collapse:collapse; text-align:left;">
            <thead>
              <tr style="background-color:rgba(255,255,255,0.05);">
                <th style="padding:var(--space-sm) var(--space-md); border-bottom:1px solid var(--border-color)">Estudiante</th>
                <th style="padding:var(--space-sm) var(--space-md); border-bottom:1px solid var(--border-color)">Curso</th>
                <th style="padding:var(--space-sm) var(--space-md); border-bottom:1px solid var(--border-color)">Accesos</th>
                <th style="padding:var(--space-sm) var(--space-md); border-bottom:1px solid var(--border-color)">Progreso</th>
                <th style="padding:var(--space-sm) var(--space-md); border-bottom:1px solid var(--border-color)">Notas Parciales</th>
                <th style="padding:var(--space-sm) var(--space-md); border-bottom:1px solid var(--border-color)">Nota Final</th>
              </tr>
            </thead>
            <tbody>
              ${analyticsData.map(d => `
                <tr style="border-bottom:1px solid rgba(255,255,255,0.05);">
                  <td style="padding:var(--space-sm) var(--space-md);">
                    <div style="font-weight:bold">${d.studentName}</div>
                    <div style="font-size:var(--fs-xs); color:var(--text-muted)">${d.studentEmail}</div>
                  </td>
                  <td style="padding:var(--space-sm) var(--space-md); font-size:var(--fs-sm); color:var(--text-secondary)">${d.courseName}</td>
                  <td style="padding:var(--space-sm) var(--space-md);">${d.accesses}</td>
                  <td style="padding:var(--space-sm) var(--space-md);">
                    <div style="display:flex; align-items:center; gap:8px;">
                      <div style="flex-grow:1; background:rgba(255,255,255,0.1); height:6px; border-radius:3px; overflow:hidden;">
                        <div style="width:${d.progress}%; background:${d.progress === 100 ? '#4CAF50' : 'var(--accent-red)'}; height:100%;"></div>
                      </div>
                      <span style="font-size:var(--fs-xs)">${d.progress}%</span>
                    </div>
                  </td>
                  <td style="padding:var(--space-sm) var(--space-md);">${d.notasParciales}</td>
                  <td style="padding:var(--space-sm) var(--space-md); font-weight:bold; color:${d.notaFinal !== 'N/A' ? 'var(--text-primary)' : 'var(--text-muted)'}">${d.notaFinal}</td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
      </div>
    </div>
    ${renderFooter()}
  `;

  initNavbar();
}
