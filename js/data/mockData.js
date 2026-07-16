// ============================================
// DALYFLIX Mock Data
// Demo data for all entities
// ============================================

import { getSupabaseClient, isSupabaseConfigured } from '../supabaseClient.js';

// ── USERS ──
const savedUsers = localStorage.getItem('dalyflix_users');
export const USERS = savedUsers ? JSON.parse(savedUsers) : [
  {
    id: 'user_manuel',
    name: 'Manuel Reyes',
    email: 'manuel.reyes.w@gmail.com',
    password: 'admin123',
    role: 'admin',
    avatar: 'assets/images/avatar_admin.png',
    createdAt: '2026-05-30T12:00:00Z',
    suspended: false
  },
  {
    id: 'user_admin',
    name: 'Dr. Carlos Mendoza',
    email: 'admin@dalyflix.edu',
    password: 'admin123',
    role: 'admin',
    avatar: 'assets/images/avatar_admin.png',
    createdAt: '2026-01-15T10:00:00Z',
    suspended: false
  },
  {
    id: 'user_docente',
    name: 'Ing. Dalila Rodríguez Carrión, Mgtr.',
    email: 'docente@dalyflix.edu',
    password: 'docente123',
    role: 'teacher',
    avatar: 'assets/images/docente_dalila.png',
    cargo: 'Docente del curso Procesamiento del Lenguaje Natural aplicado a la Educación',
    bio: 'Ingeniera en Marketing y Magíster en Educación, con experiencia en innovación educativa, transformación digital y aplicación de herramientas de Inteligencia Artificial en procesos de enseñanza-aprendizaje. Este curso fue diseñado para fortalecer las competencias docentes en el uso del Procesamiento del Lenguaje Natural (PLN), promoviendo estrategias pedagógicas innovadoras y el uso responsable de tecnologías emergentes.',
    createdAt: 1673308800000,
    suspended: false
  },
  {
    id: 'user_estudiante',
    name: 'María García',
    email: 'estudiante@dalyflix.edu',
    password: 'estudiante123',
    role: 'student',
    avatar: 'assets/images/avatar_estudiante.png',
    createdAt: '2026-03-01T10:00:00Z',
    suspended: false
  },
  {
    id: 'user_docente2',
    name: 'Prof. Julián Reed',
    email: 'julian@dalyflix.edu',
    password: 'docente123',
    role: 'teacher',
    avatar: 'assets/images/avatar_admin.png',
    createdAt: '2026-02-15T10:00:00Z',
    suspended: false
  },
  {
    id: 'user_est2',
    name: 'Andrés López',
    email: 'andres@dalyflix.edu',
    password: 'estudiante123',
    role: 'student',
    avatar: 'assets/images/avatar_admin.png',
    createdAt: '2026-03-15T10:00:00Z',
    suspended: false
  }
];

export function saveUsersToLocalStorage() {
  localStorage.setItem('dalyflix_users', JSON.stringify(USERS));
}

// ── CATEGORIES ──
export const CATEGORIES = [
  { id: '11111111-1111-4111-a111-111111111101', name: 'Cinematografía', description: 'Arte y técnica de la filmación' },
  { id: '11111111-1111-4111-a111-111111111102', name: 'Inteligencia Artificial', description: 'IA aplicada a la educación' },
  { id: '11111111-1111-4111-a111-111111111103', name: 'Narrativa Visual', description: 'Contar historias a través de la imagen' },
  { id: '11111111-1111-4111-a111-111111111104', name: 'Post-Producción', description: 'Edición, color y efectos visuales' },
  { id: '11111111-1111-4111-a111-111111111105', name: 'Diseño Sonoro', description: 'Audio y música para medios' },
  { id: '11111111-1111-4111-a111-111111111106', name: 'Tecnología Educativa', description: 'Herramientas digitales para la enseñanza' },
  { id: '11111111-1111-4111-a111-111111111107', name: 'Procesamiento del Lenguaje Natural (PLN)', description: 'Modelos de lenguaje en la educación' }
];

export const COURSES = [
  {
    id: '22222222-2222-4222-a222-222222222208', title: 'Procesamiento del Lenguaje Natural aplicado a la Educación',
    description: 'Aprende cómo usar LLMs como ChatGPT y Claude en la docencia. Crea experiencias educativas, personaliza el aprendizaje y evalúa éticamente usando IA.',
    categoryId: '11111111-1111-4111-a111-111111111107', level: 'Intermedio', coverImage: 'assets/images/course_pln_hero.png',
    docenteId: 'user_docente', status: 'publicado', contentType: 'mixto', rating: 4.9,
    reviewCount: 42, studentCount: 156, resourceCount: 30, duration: '20 horas',
    badges: ['Destacado', 'IA', 'Educación', 'Nuevo'],
    objectives: [
      'Comprender los fundamentos del PLN.',
      'Aplicar herramientas de IA en contextos educativos.',
      'Diseñar actividades apoyadas en PLN.',
      'Promover el uso ético de la Inteligencia Artificial.'
    ]
  },
  {
    id: '22222222-2222-4222-a222-222222222201', title: 'Masterclass de Cinematografía',
    description: 'Aprende los secretos de la iluminación, composición y narrativa visual con los directores de fotografía más premiados de la industria. Domina el arte de contar historias a través de la lente.',
    categoryId: '11111111-1111-4111-a111-111111111101', level: 'Avanzado', coverImage: 'assets/images/hero_main.png',
    docenteId: 'user_docente', status: 'publicado', contentType: 'mixto', rating: 4.9,
    reviewCount: 2100, studentCount: 12500, resourceCount: 142, duration: '12h 30m',
    objectives: ['Dominar la teoría del color y su impacto psicológico', 'Controlar sombras para un efecto dramático', 'Flujos de trabajo eficientes de iluminación en set']
  },
  {
    id: '22222222-2222-4222-a222-222222222202', title: 'Dominando la Narrativa Visual',
    description: 'Descubre los secretos estructurales detrás de una narración convincente. Aprende a controlar el ritmo, construir tensión y crear arcos que mantengan al público cautivado.',
    categoryId: '11111111-1111-4111-a111-111111111103', level: 'Intermedio', coverImage: 'assets/images/course_narrative.png',
    docenteId: 'user_docente', status: 'publicado', contentType: 'documental', rating: 4.8,
    reviewCount: 1500, studentCount: 8700, resourceCount: 98, duration: '9h 45m',
    objectives: ['Estructurar historias con arcos narrativos sólidos', 'Crear personajes memorables y multidimensionales', 'Dominar técnicas de ritmo y tensión narrativa']
  },
  {
    id: '22222222-2222-4222-a222-222222222203', title: 'IA Aplicada a la Educación',
    description: 'Explora cómo la inteligencia artificial está transformando el panorama educativo. Desde chatbots pedagógicos hasta sistemas de evaluación adaptativos.',
    categoryId: '11111111-1111-4111-a111-111111111102', level: 'Intermedio', coverImage: 'assets/images/course_ai.png',
    docenteId: 'user_docente2', status: 'publicado', contentType: 'video', rating: 4.7,
    reviewCount: 980, studentCount: 6200, resourceCount: 76, duration: '8h 20m',
    objectives: ['Comprender los fundamentos de la IA en educación', 'Implementar herramientas de IA en el aula', 'Diseñar experiences de aprendizaje adaptativo']
  },
  {
    id: '22222222-2222-4222-a222-222222222204', title: 'Iluminación Cinematográfica Avanzada',
    description: 'Domina las técnicas de iluminación que usan los directores de fotografía galardonados. Desde iluminación de tres puntos hasta esquemas complejos de múltiples fuentes.',
    categoryId: '11111111-1111-4111-a111-111111111101', level: 'Avanzado', coverImage: 'assets/images/course_lighting.png',
    docenteId: 'user_docente', status: 'publicado', contentType: 'video', rating: 4.9,
    reviewCount: 2100, studentCount: 12500, resourceCount: 142, duration: '12h 30m',
    objectives: ['Dominar la teoría del color y su impacto psicológico', 'Controlar sombras para un efecto dramático', 'Flujos de trabajo eficientes de iluminación en set']
  },
  {
    id: '22222222-2222-4222-a222-222222222205', title: 'Edición y Post-Producción Pro',
    description: 'Aprende técnicas avanzadas de edición de video, corrección de color y composición visual usando herramientas profesionales de la industria.',
    categoryId: '11111111-1111-4111-a111-111111111104', level: 'Avanzado', coverImage: 'assets/images/course_editing.png',
    docenteId: 'user_docente2', status: 'publicado', contentType: 'mixto', rating: 4.6,
    reviewCount: 750, studentCount: 5400, resourceCount: 89, duration: '15h 00m',
    objectives: ['Flujos de trabajo profesionales de edición no-lineal', 'Corrección de color y gradación cinematográfica', 'Composición y efectos visuales básicos']
  },
  {
    id: '22222222-2222-4222-a222-222222222206', title: 'Diseño Sonoro para Cine',
    description: 'Descubre el poder del sonido en la narrativa cinematográfica. Desde foley y diseño de ambientes hasta mezcla en formato surround.',
    categoryId: '11111111-1111-4111-a111-111111111105', level: 'Intermedio', coverImage: 'assets/images/course_sound.png',
    docenteId: 'user_docente', status: 'publicado', contentType: 'video', rating: 4.8,
    reviewCount: 620, studentCount: 4100, resourceCount: 67, duration: '10h 15m',
    objectives: ['Crear paisajes sonoros inmersivos', 'Técnicas de foley y grabación de campo', 'Mezcla de audio para cine y streaming']
  },
  {
    id: '22222222-2222-4222-a222-222222222207', title: 'Efectos Visuales y Composición',
    description: 'Sumérgete en el mundo de los VFX. Desde pantalla verde hasta tracking y composición avanzada para producciones cinematográficas.',
    categoryId: '11111111-1111-4111-a111-111111111104', level: 'Avanzado', coverImage: 'assets/images/course_vfx.png',
    docenteId: 'user_docente2', status: 'publicado', contentType: 'video', rating: 4.5,
    reviewCount: 430, studentCount: 3200, resourceCount: 55, duration: '14h 45m',
    objectives: ['Técnicas de composición con pantalla verde', 'Tracking 3D y matchmoving', 'Integración de CGI en metraje real']
  }
];

export const MODULES = [
  { id: '33333333-3333-4333-a333-333333333101', courseId: '22222222-2222-4222-a222-222222222201', title: 'Los Fundamentos de la Luz', order: 1 },
  { id: '33333333-3333-4333-a333-333333333102', courseId: '22222222-2222-4222-a222-222222222201', title: 'Teoría del Color y Geles', order: 2 },
  { id: '33333333-3333-4333-a333-333333333103', courseId: '22222222-2222-4222-a222-222222222201', title: 'Iluminación Práctica en Locación', order: 3 },
  { id: '33333333-3333-4333-a333-333333333201', courseId: '22222222-2222-4222-a222-222222222202', title: 'Estructura Narrativa', order: 1 },
  { id: '33333333-3333-4333-a333-333333333202', courseId: '22222222-2222-4222-a222-222222222202', title: 'Desarrollo de Personajes', order: 2 },
  { id: '33333333-3333-4333-a333-333333333301', courseId: '22222222-2222-4222-a222-222222222203', title: 'Fundamentos de IA', order: 1 },
  { id: '33333333-3333-4333-a333-333333333302', courseId: '22222222-2222-4222-a222-222222222203', title: 'IA en el Aula', order: 2 },
  { id: '33333333-3333-4333-a333-333333333401', courseId: '22222222-2222-4222-a222-222222222204', title: 'Los Fundamentos de la Luz', order: 1 },
  { id: '33333333-3333-4333-a333-333333333402', courseId: '22222222-2222-4222-a222-222222222204', title: 'Temperatura de Color y Geles', order: 2 },
  { id: '33333333-3333-4333-a333-333333333403', courseId: '22222222-2222-4222-a222-222222222204', title: 'Iluminación Práctica en Locación', order: 3 },
  { id: '33333333-3333-4333-a333-333333333501', courseId: '22222222-2222-4222-a222-222222222205', title: 'Flujos de Edición', order: 1 },
  { id: '33333333-3333-4333-a333-333333333502', courseId: '22222222-2222-4222-a222-222222222205', title: 'Corrección de Color', order: 2 },
  { id: '33333333-3333-4333-a333-333333333601', courseId: '22222222-2222-4222-a222-222222222206', title: 'Paisajes Sonoros', order: 1 },
  { id: '33333333-3333-4333-a333-333333333602', courseId: '22222222-2222-4222-a222-222222222206', title: 'Mezcla de Audio', order: 2 },
  { id: '33333333-3333-4333-a333-333333333701', courseId: '22222222-2222-4222-a222-222222222207', title: 'Composición Digital', order: 1 },
  { id: '33333333-3333-4333-a333-333333333801', courseId: '22222222-2222-4222-a222-222222222208', title: 'Introducción al Procesamiento del Lenguaje Natural', order: 1 },
  { id: '33333333-3333-4333-a333-333333333802', courseId: '22222222-2222-4222-a222-222222222208', title: 'Aplicaciones del PLN en la Educación', order: 2 },
  { id: '33333333-3333-4333-a333-333333333803', courseId: '22222222-2222-4222-a222-222222222208', title: 'Herramientas de Inteligencia Artificial para el PLN', order: 3 },
  { id: '33333333-3333-4333-a333-333333333804', courseId: '22222222-2222-4222-a222-222222222208', title: 'Ética y uso responsable de la Inteligencia Artificial', order: 4 },
  { id: '33333333-3333-4333-a333-333333333805', courseId: '22222222-2222-4222-a222-222222222208', title: 'Proyecto Integrador', order: 5 }
];

export const LESSONS = [
  { id: '44444444-4444-4444-a444-444444441100', moduleId: '33333333-3333-4333-a333-333333333101', title: 'Visión General del Curso y Configuración', description: 'Bienvenida al curso y configuración del entorno de trabajo.', order: 0, duration: '05:30' },
  { id: '44444444-4444-4444-a444-444444441101', moduleId: '33333333-3333-4333-a333-333333333101', title: 'Introducción a la Iluminación de Tres Puntos', description: 'Domina la técnica fundamental de la iluminación cinematográfica.', order: 1, duration: '45:00' },
  { id: '44444444-4444-4444-a444-444444441102', moduleId: '33333333-3333-4333-a333-333333333101', title: 'Manipulando Sombras y Contraste', description: 'Aprende a usar las sombras como elemento narrativo.', order: 2, duration: '32:15' },
  { id: '44444444-4444-4444-a444-444444441103', moduleId: '33333333-3333-4333-a333-333333333101', title: 'Ley del Inverso del Cuadrado Aplicada', description: 'Comprende cómo la distancia afecta la intensidad de la luz.', order: 3, duration: '28:00' },
  { id: '44444444-4444-4444-a444-444444441201', moduleId: '33333333-3333-4333-a333-333333333102', title: 'Fundamentos de la Teoría del Color', description: 'Explora la rueda de color y la psicología del color.', order: 1, duration: '38:00' },
  { id: '44444444-4444-4444-a444-444444441202', moduleId: '33333333-3333-4333-a333-333333333102', title: 'Uso Creativo de Geles de Color', description: 'Técnicas para transformar ambientes con geles.', order: 2, duration: '42:00' },
  { id: '44444444-4444-4444-a444-444444441301', moduleId: '33333333-3333-4333-a333-333333333103', title: 'Iluminación Natural en Exteriores', description: 'Aprovecha la luz del sol como tu principal herramienta.', order: 1, duration: '35:00' },
  { id: '44444444-4444-4444-a444-444444442101', moduleId: '33333333-3333-4333-a333-333333333201', title: 'El Viaje del Héroe', description: 'Explora la estructura universal de las historias.', order: 1, duration: '40:00' },
  { id: '44444444-4444-4444-a444-444444442102', moduleId: '33333333-3333-4333-a333-333333333201', title: 'Estructura en Tres Actos', description: 'La base de toda narrativa cinematográfica.', order: 2, duration: '35:00' },
  { id: '44444444-4444-4444-a444-444444442201', moduleId: '33333333-3333-4333-a333-333333333202', title: 'Arcos de Personaje', description: 'Cómo crear personajes que evolucionan.', order: 1, duration: '45:00' },
  { id: '44444444-4444-4444-a444-444444443101', moduleId: '33333333-3333-4333-a333-333333333301', title: '¿Qué es la IA?', description: 'Introducción conceptual a la inteligencia artificial.', order: 1, duration: '30:00' },
  { id: '44444444-4444-4444-a444-444444443102', moduleId: '33333333-3333-4333-a333-333333333301', title: 'Machine Learning Básico', description: 'Conceptos fundamentales de aprendizaje automático.', order: 2, duration: '40:00' },
  { id: '44444444-4444-4444-a444-444444443201', moduleId: '33333333-3333-4333-a333-333333333302', title: 'Chatbots Pedagógicos', description: 'Diseño e implementación de asistentes educativos.', order: 1, duration: '35:00' },
  { id: '44444444-4444-4444-a444-444444444101', moduleId: '33333333-3333-4333-a333-333333333401', title: 'Bases de Iluminación de Tres Puntos', description: 'Los fundamentos de la iluminación profesional.', order: 1, duration: '15:30' },
  { id: '44444444-4444-4444-a444-444444444102', moduleId: '33333333-3333-4333-a333-333333333401', title: 'Creando Profundidad con Sombras', description: 'Usa las sombras para dar tridimensionalidad a tus escenas.', order: 2, duration: '25:00' },
  { id: '44444444-4444-4444-a444-444444444103', moduleId: '33333333-3333-4333-a333-333333333401', title: 'Ley del Inverso del Cuadrado Aplicada', description: 'Comprende la física de la luz en cinematografía.', order: 3, duration: '20:00' },
  { id: '44444444-4444-4444-a444-444444444201', moduleId: '33333333-3333-4333-a333-333333333402', title: 'Temperatura de Color', description: 'Kelvin, balance de blancos y su efecto dramático.', order: 1, duration: '30:00' },
  { id: '44444444-4444-4444-a444-444444444301', moduleId: '33333333-3333-4333-a333-333333333403', title: 'Lighting on Location', description: 'Técnicas prácticas de iluminación en locaciones reales.', order: 1, duration: '40:00' },
  { id: '44444444-4444-4444-a444-444444445101', moduleId: '33333333-3333-4333-a333-333333333501', title: 'Flujo de Trabajo en Premiere Pro', description: 'Configura tu proyecto para máxima eficiencia.', order: 1, duration: '35:00' },
  { id: '44444444-4444-4444-a444-444444445201', moduleId: '33333333-3333-4333-a333-333333333502', title: 'DaVinci Resolve: Primeros Pasos', description: 'Corrección de color profesional desde cero.', order: 1, duration: '50:00' },
  { id: '44444444-4444-4444-a444-444444446101', moduleId: '33333333-3333-4333-a333-333333333601', title: 'Diseño de Ambientes Sonoros', description: 'Crea atmósferas sonoras inmersivas.', order: 1, duration: '40:00' },
  { id: '44444444-4444-4444-a444-444444446201', moduleId: '33333333-3333-4333-a333-333333333602', title: 'Mezcla en 5.1 Surround', description: 'Técnicas de mezcla multicanal para cine.', order: 1, duration: '45:00' },
  { id: '44444444-4444-4444-a444-444444447101', moduleId: '33333333-3333-4333-a333-333333333701', title: 'Composición en After Effects', description: 'Fundamentos de composición visual.', order: 1, duration: '55:00' },
  { id: '44444444-4444-4444-a444-444444448101', moduleId: '33333333-3333-4333-a333-333333333801', title: '¿Qué es el Procesamiento del Lenguaje Natural?', description: 'Conceptos fundamentales del PLN.', order: 1, duration: '20:00' },
  { id: '44444444-4444-4444-a444-444444448102', moduleId: '33333333-3333-4333-a333-333333333801', title: 'Historia y evolución del PLN', description: 'De los sistemas de reglas a los LLMs.', order: 2, duration: '25:00' },
  { id: '44444444-4444-4444-a444-444444448201', moduleId: '33333333-3333-4333-a333-333333333802', title: 'Personalización del aprendizaje', description: 'Cómo usar PLN para tutoría adaptativa.', order: 1, duration: '30:00' },
  { id: '44444444-4444-4444-a444-444444448202', moduleId: '33333333-3333-4333-a333-333333333802', title: 'Retroalimentación inteligente y evaluación formativa', description: 'Generación de feedback automático.', order: 2, duration: '35:00' },
  { id: '44444444-4444-4444-a444-444444448301', moduleId: '33333333-3333-4333-a333-333333333803', title: 'Uso educativo de ChatGPT, Gemini y Claude', description: 'Análisis comparativo de herramientas.', order: 1, duration: '40:00' },
  { id: '44444444-4444-4444-a444-444444448302', moduleId: '33333333-3333-4333-a333-333333333803', title: 'Generación de recursos educativos mediante IA', description: 'Creación de material didáctico.', order: 2, duration: '45:00' },
  { id: '44444444-4444-4444-a444-444444448401', moduleId: '33333333-3333-4333-a333-333333333804', title: 'Privacidad, sesgos y transparencia', description: 'Problemas éticos comunes en IA.', order: 1, duration: '25:00' },
  { id: '44444444-4444-4444-a444-444444448402', moduleId: '33333333-3333-4333-a333-333333333804', title: 'Buenas prácticas para docentes', description: 'Guías éticas y marcos regulatorios.', order: 2, duration: '20:00' },
  { id: '44444444-4444-4444-a444-444444448501', moduleId: '33333333-3333-4333-a333-333333333805', title: 'Diseño de una experiencia educativa utilizando PLN', description: 'Proyecto práctico integrador.', order: 1, duration: '60:00' },
  { id: '44444444-4444-4444-a444-444444448502', moduleId: '33333333-3333-4333-a333-333333333805', title: 'Evaluación final del curso', description: 'Prueba de conocimientos.', order: 2, duration: '45:00' }
];

// ── RESOURCES ──
export const RESOURCES = [
  {"id":"res_1","lessonId":"44444444-4444-4444-a444-444444441100","type":"video","origin":"youtube","externalUrl":"https://www.youtube.com/watch?v=dQw4w9WgXcQ","thumbnailUrl":"assets/images/course_lighting.png","title":"Demostración de Iluminación de Tres Puntos","order":1},
  {"id":"res_2","lessonId":"44444444-4444-4444-a444-444444441100","type":"pdf","origin":"drive","externalUrl":"https://drive.google.com/file/d/example1/view","thumbnailUrl":"","title":"Guía del Marco de Escena","size":"2.4 MB","order":2},
  {"id":"res_3","lessonId":"44444444-4444-4444-a444-444444441101","type":"sheet","origin":"drive","externalUrl":"https://docs.google.com/spreadsheets/d/example2/edit","thumbnailUrl":"","title":"Plantilla de Arco de Personaje","size":"1.1 MB","order":3},
  {"id":"res_4","lessonId":"44444444-4444-4444-a444-444444441101","type":"video","origin":"youtube","externalUrl":"https://www.youtube.com/watch?v=dQw4w9WgXcQ","thumbnailUrl":"assets/images/course_lighting.png","title":"Técnicas de Sombra Avanzadas","order":1},
  {"id":"res_5","lessonId":"44444444-4444-4444-a444-444444441102","type":"doc","origin":"drive","externalUrl":"https://docs.google.com/document/d/example3/edit","thumbnailUrl":"","title":"Análisis de Guion del Director","size":"1.8 MB","order":2},
  {"id":"res_6","lessonId":"44444444-4444-4444-a444-444444441102","type":"slides","origin":"drive","externalUrl":"https://docs.google.com/presentation/d/example4/edit","thumbnailUrl":"","title":"Diapositivas: Fundamentos de Iluminación","size":"5.2 MB","order":1},
  {"id":"res_7","lessonId":"44444444-4444-4444-a444-444444441103","type":"video","origin":"youtube","externalUrl":"https://www.youtube.com/watch?v=dQw4w9WgXcQ","thumbnailUrl":"assets/images/course_lighting.png","title":"Creando Profundidad con Sombras","order":1},
  {"id":"res_8","lessonId":"44444444-4444-4444-a444-444444441201","type":"doc","origin":"drive","externalUrl":"https://docs.google.com/document/d/example5/edit","thumbnailUrl":"","title":"Guía de Sombras Cinematográficas","size":"3.1 MB","order":2},
  {"id":"res_9","lessonId":"44444444-4444-4444-a444-444444441202","type":"pdf","origin":"drive","externalUrl":"https://drive.google.com/file/d/example6/view","thumbnailUrl":"","title":"Physics Engine Cheatsheet v2","size":"2.4 MB","order":1},
  {"id":"res_10","lessonId":"44444444-4444-4444-a444-444444441301","type":"video","origin":"youtube","externalUrl":"https://www.youtube.com/watch?v=dQw4w9WgXcQ","thumbnailUrl":"assets/images/course_sound.png","title":"Demostración de Paisaje Sonoro","order":1},
  {"id":"res_pln_real_1_1_video","lessonId":"44444444-4444-4444-a444-444444448101","type":"video","origin":"youtube","title":"Video Oficial","description":"Video oficial de YouTube","externalUrl":"https://www.youtube.com/watch?v=fLvJ8VdHLA0","status":"publicado","order":1},
  {"id":"res_pln_real_1_1_guia","lessonId":"44444444-4444-4444-a444-444444448101","type":"pdf","title":"Guía de Estudio","externalUrl":"course_content/PLN/module_1_fundamentos_pln/lesson_1/guia.pdf","status":"publicado","order":2},
  {"id":"res_pln_real_1_1_ppt","lessonId":"44444444-4444-4444-a444-444444448101","type":"slides","title":"Presentación","externalUrl":"course_content/PLN/module_1_fundamentos_pln/lesson_1/presentacion.pptx","status":"publicado","order":3},
  {"id":"res_pln_real_1_1_info","lessonId":"44444444-4444-4444-a444-444444448101","type":"image","title":"Infografía","externalUrl":"course_content/PLN/module_1_fundamentos_pln/lesson_1/infografia.png","status":"publicado","order":4},
  {"id":"res_pln_real_1_1_act","lessonId":"44444444-4444-4444-a444-444444448101","type":"pdf","title":"Actividad Práctica","externalUrl":"course_content/PLN/module_1_fundamentos_pln/lesson_1/actividad.pdf","status":"publicado","order":5},
  {"id":"res_pln_real_1_2_video","lessonId":"44444444-4444-4444-a444-444444448102","type":"video","origin":"youtube","title":"Video Oficial","description":"Video oficial de YouTube","externalUrl":"https://www.youtube.com/watch?v=7slyPQSEoB4","status":"publicado","order":1},
  {"id":"res_pln_real_1_2_guia","lessonId":"44444444-4444-4444-a444-444444448102","type":"pdf","title":"Guía de Estudio","externalUrl":"course_content/PLN/module_1_fundamentos_pln/lesson_2/guia.pdf","status":"publicado","order":2},
  {"id":"res_pln_real_1_2_ppt","lessonId":"44444444-4444-4444-a444-444444448102","type":"slides","title":"Presentación","externalUrl":"course_content/PLN/module_1_fundamentos_pln/lesson_2/presentacion.pptx","status":"publicado","order":3},
  {"id":"res_pln_real_1_2_info","lessonId":"44444444-4444-4444-a444-444444448102","type":"image","title":"Infografía","externalUrl":"course_content/PLN/module_1_fundamentos_pln/lesson_2/infografia.png","status":"publicado","order":4},
  {"id":"res_pln_real_1_2_act","lessonId":"44444444-4444-4444-a444-444444448102","type":"pdf","title":"Actividad Práctica","externalUrl":"course_content/PLN/module_1_fundamentos_pln/lesson_2/actividad.pdf","status":"publicado","order":5},
  {"id":"res_pln_real_2_1_video","lessonId":"44444444-4444-4444-a444-444444448201","type":"video","origin":"youtube","title":"Video Oficial","description":"Video oficial de YouTube","externalUrl":"https://www.youtube.com/watch?v=G2fqAlgmoPo","status":"publicado","order":1},
  {"id":"res_pln_real_2_1_guia","lessonId":"44444444-4444-4444-a444-444444448201","type":"pdf","title":"Guía de Estudio","externalUrl":"course_content/PLN/module_2_aplicaciones_educacion/lesson_1/guia.pdf","status":"publicado","order":2},
  {"id":"res_pln_real_2_1_ppt","lessonId":"44444444-4444-4444-a444-444444448201","type":"slides","title":"Presentación","externalUrl":"course_content/PLN/module_2_aplicaciones_educacion/lesson_1/presentacion.pptx","status":"publicado","order":3},
  {"id":"res_pln_real_2_1_info","lessonId":"44444444-4444-4444-a444-444444448201","type":"image","title":"Infografía","externalUrl":"course_content/PLN/module_2_aplicaciones_educacion/lesson_1/infografia.png","status":"publicado","order":4},
  {"id":"res_pln_real_2_1_act","lessonId":"44444444-4444-4444-a444-444444448201","type":"pdf","title":"Actividad Práctica","externalUrl":"course_content/PLN/module_2_aplicaciones_educacion/lesson_1/actividad.pdf","status":"publicado","order":5},
  {"id":"res_pln_real_2_2_video","lessonId":"44444444-4444-4444-a444-444444448202","type":"video","origin":"youtube","title":"Video Oficial","description":"Video oficial de YouTube","externalUrl":"https://www.youtube.com/watch?v=0Xl-Q161RIA","status":"publicado","order":1},
  {"id":"res_pln_real_2_2_guia","lessonId":"44444444-4444-4444-a444-444444448202","type":"pdf","title":"Guía de Estudio","externalUrl":"course_content/PLN/module_2_aplicaciones_educacion/lesson_2/guia.pdf","status":"publicado","order":2},
  {"id":"res_pln_real_2_2_ppt","lessonId":"44444444-4444-4444-a444-444444448202","type":"slides","title":"Presentación","externalUrl":"course_content/PLN/module_2_aplicaciones_educacion/lesson_2/presentacion.pptx","status":"publicado","order":3},
  {"id":"res_pln_real_2_2_info","lessonId":"44444444-4444-4444-a444-444444448202","type":"image","title":"Infografía","externalUrl":"course_content/PLN/module_2_aplicaciones_educacion/lesson_2/infografia.png","status":"publicado","order":4},
  {"id":"res_pln_real_3_1_video","lessonId":"44444444-4444-4444-a444-444444448301","type":"video","origin":"youtube","title":"Video Oficial","description":"Video oficial de YouTube","externalUrl":"https://www.youtube.com/watch?v=_fuimO6ErKI","status":"publicado","order":1},
  {"id":"res_pln_real_3_1_guia","lessonId":"44444444-4444-4444-a444-444444448301","type":"pdf","title":"Guía de Estudio","externalUrl":"course_content/PLN/module_3_herramientas_pln/lesson_1/guia.pdf","status":"publicado","order":2},
  {"id":"res_pln_real_3_1_ppt","lessonId":"44444444-4444-4444-a444-444444448301","type":"slides","title":"Presentación","externalUrl":"course_content/PLN/module_3_herramientas_pln/lesson_1/presentacion.pptx","status":"publicado","order":3},
  {"id":"res_pln_real_3_1_info","lessonId":"44444444-4444-4444-a444-444444448301","type":"image","title":"Infografía","externalUrl":"course_content/PLN/module_3_herramientas_pln/lesson_1/infografia.png","status":"publicado","order":4},
  {"id":"res_pln_real_3_1_act","lessonId":"44444444-4444-4444-a444-444444448301","type":"pdf","title":"Actividad Práctica","externalUrl":"course_content/PLN/module_3_herramientas_pln/lesson_1/actividad.pdf","status":"publicado","order":5},
  {"id":"res_pln_real_3_2_video","lessonId":"44444444-4444-4444-a444-444444448302","type":"video","origin":"youtube","title":"Video Oficial","description":"Video oficial de YouTube","externalUrl":"https://www.youtube.com/watch?v=OK0YhF3NMpQ","status":"publicado","order":1},
  {"id":"res_pln_real_3_2_guia","lessonId":"44444444-4444-4444-a444-444444448302","type":"pdf","title":"Guía de Estudio","externalUrl":"course_content/PLN/module_3_herramientas_pln/lesson_2/guia.pdf","status":"publicado","order":2},
  {"id":"res_pln_real_3_2_ppt","lessonId":"44444444-4444-4444-a444-444444448302","type":"slides","title":"Presentación","externalUrl":"course_content/PLN/module_3_herramientas_pln/lesson_2/presentacion.pptx","status":"publicado","order":3},
  {"id":"res_pln_real_3_2_info","lessonId":"44444444-4444-4444-a444-444444448302","type":"image","title":"Infografía","externalUrl":"course_content/PLN/module_3_herramientas_pln/lesson_2/infografia.png","status":"publicado","order":4},
  {"id":"res_pln_real_3_2_act","lessonId":"44444444-4444-4444-a444-444444448302","type":"pdf","title":"Actividad Práctica","externalUrl":"course_content/PLN/module_3_herramientas_pln/lesson_2/actividad.pdf","status":"publicado","order":5},
  {"id":"res_pln_real_4_1_video","lessonId":"44444444-4444-4444-a444-444444448401","type":"video","origin":"youtube","title":"Video Oficial","description":"Video oficial de YouTube","externalUrl":"https://www.youtube.com/watch?v=4_LIxSjc3H0","status":"publicado","order":1},
  {"id":"res_pln_real_4_1_guia","lessonId":"44444444-4444-4444-a444-444444448401","type":"pdf","title":"Guía de Estudio","externalUrl":"course_content/PLN/module_4_etica_y_futuro/lesson_1/guia.pdf","status":"publicado","order":2},
  {"id":"res_pln_real_4_1_ppt","lessonId":"44444444-4444-4444-a444-444444448401","type":"slides","title":"Presentación","externalUrl":"course_content/PLN/module_4_etica_y_futuro/lesson_1/presentacion.pptx","status":"publicado","order":3},
  {"id":"res_pln_real_4_1_info","lessonId":"44444444-4444-4444-a444-444444448401","type":"image","title":"Infografía","externalUrl":"course_content/PLN/module_4_etica_y_futuro/lesson_1/infografia.png","status":"publicado","order":4},
  {"id":"res_pln_real_4_1_act","lessonId":"44444444-4444-4444-a444-444444448401","type":"pdf","title":"Actividad Práctica","externalUrl":"course_content/PLN/module_4_etica_y_futuro/lesson_1/actividad.pdf","status":"publicado","order":5},
  {"id":"res_pln_real_4_2_video","lessonId":"44444444-4444-4444-a444-444444448402","type":"video","origin":"youtube","title":"Video Oficial","description":"Video oficial de YouTube","externalUrl":"https://www.youtube.com/watch?v=WkXVukl62KU","status":"publicado","order":1},
  {"id":"res_pln_real_4_2_guia","lessonId":"44444444-4444-4444-a444-444444448402","type":"pdf","title":"Guía de Estudio","externalUrl":"course_content/PLN/module_4_etica_y_futuro/lesson_2/guia.pdf","status":"publicado","order":2},
  {"id":"res_pln_real_4_2_ppt","lessonId":"44444444-4444-4444-a444-444444448402","type":"slides","title":"Presentación","externalUrl":"course_content/PLN/module_4_etica_y_futuro/lesson_2/presentacion.pptx","status":"publicado","order":3},
  {"id":"res_pln_real_4_2_info","lessonId":"44444444-4444-4444-a444-444444448402","type":"image","title":"Infografía","externalUrl":"course_content/PLN/module_4_etica_y_futuro/lesson_2/infografia.png","status":"publicado","order":4},
  {"id":"res_pln_real_4_2_act","lessonId":"44444444-4444-4444-a444-444444448402","type":"pdf","title":"Actividad Práctica","externalUrl":"course_content/PLN/module_4_etica_y_futuro/lesson_2/actividad.pdf","status":"publicado","order":5},
  {"id":"res_pln_real_5_1_video","lessonId":"44444444-4444-4444-a444-444444448501","type":"video","origin":"youtube","title":"Video Oficial","description":"Video oficial de YouTube","externalUrl":"https://www.youtube.com/watch?v=GJoLZ0oTsK0","status":"publicado","order":1},
  {"id":"res_pln_real_5_1_guia","lessonId":"44444444-4444-4444-a444-444444448501","type":"pdf","title":"Guía de Estudio","externalUrl":"course_content/PLN/module_5_proyecto_integrador/lesson_1/guia.pdf","status":"publicado","order":2},
  {"id":"res_pln_real_5_1_ppt","lessonId":"44444444-4444-4444-a444-444444448501","type":"slides","title":"Presentación","externalUrl":"course_content/PLN/module_5_proyecto_integrador/lesson_1/presentacion.pptx","status":"publicado","order":3},
  {"id":"res_pln_real_5_1_info","lessonId":"44444444-4444-4444-a444-444444448501","type":"image","title":"Infografía","externalUrl":"course_content/PLN/module_5_proyecto_integrador/lesson_1/infografia.png","status":"publicado","order":4},
  {"id":"res_pln_real_5_1_doc","lessonId":"44444444-4444-4444-a444-444444448501","type":"doc","title":"Plantilla de Proyecto","externalUrl":"course_content/PLN/module_5_proyecto_integrador/lesson_1/proyecto_integrador.docx","status":"publicado","order":5},
  {"id":"res_pln_real_5_1_rubrica","lessonId":"44444444-4444-4444-a444-444444448501","type":"pdf","title":"Rúbrica","externalUrl":"course_content/PLN/module_5_proyecto_integrador/lesson_1/rubrica_evaluacion.pdf","status":"publicado","order":6},
  {"id":"res_pln_real_5_2_video","lessonId":"44444444-4444-4444-a444-444444448502","type":"video","origin":"youtube","title":"Video Oficial","description":"Video oficial de YouTube","externalUrl":"https://www.youtube.com/watch?v=qRQ06azN5FU","status":"publicado","order":1},
  {"id":"res_pln_real_5_2_guia_rep","lessonId":"44444444-4444-4444-a444-444444448502","type":"pdf","title":"Guía de Repaso","externalUrl":"course_content/PLN/module_5_proyecto_integrador/lesson_2/guia_repaso.pdf","status":"publicado","order":2},
  {"id":"res_pln_real_5_2_ppt_rep","lessonId":"44444444-4444-4444-a444-444444448502","type":"slides","title":"Presentación de Repaso","externalUrl":"course_content/PLN/module_5_proyecto_integrador/lesson_2/presentacion_repaso.pptx","status":"publicado","order":3},
  {"id":"res_pln_real_5_2_info_res","lessonId":"44444444-4444-4444-a444-444444448502","type":"image","title":"Infografía Resumen","externalUrl":"course_content/PLN/module_5_proyecto_integrador/lesson_2/infografia_resumen.png","status":"publicado","order":4},
  {"id":"res_pln_real_1_2_eval","lessonId":"44444444-4444-4444-a444-444444448102","type":"quiz","title":"Evaluación del Módulo 1","externalUrl":"course_content/PLN/module_1_fundamentos_pln/lesson_2/quiz.json","status":"publicado","order":99},
  {"id":"res_pln_real_2_2_eval","lessonId":"44444444-4444-4444-a444-444444448202","type":"quiz","title":"Evaluación del Módulo 2","externalUrl":"course_content/PLN/module_2_aplicaciones_educacion/lesson_2/quiz.json","status":"publicado","order":99},
  {"id":"res_pln_real_3_2_eval","lessonId":"44444444-4444-4444-a444-444444448302","type":"quiz","title":"Evaluación del Módulo 3","externalUrl":"course_content/PLN/module_3_herramientas_pln/lesson_2/quiz.json","status":"publicado","order":99},
  {"id":"res_pln_real_4_2_eval","lessonId":"44444444-4444-4444-a444-444444448402","type":"quiz","title":"Evaluación del Módulo 4","externalUrl":"course_content/PLN/module_4_etica_y_futuro/lesson_2/quiz.json","status":"publicado","order":99},
  {"id":"res_pln_real_5_2_evalmod","lessonId":"44444444-4444-4444-a444-444444448502","type":"quiz","title":"Evaluación del Módulo 5","externalUrl":"course_content/PLN/module_5_proyecto_integrador/lesson_2/quiz.json","status":"publicado","order":98}
];

// ── ENROLLMENTS ──
export const ENROLLMENTS = [
  { id: 'enr_1', courseId: '22222222-2222-4222-a222-222222222201', studentId: 'user_estudiante', date: '2026-04-01' },
  { id: 'enr_2', courseId: '22222222-2222-4222-a222-222222222202', studentId: 'user_estudiante', date: '2026-04-15' },
  { id: 'enr_3', courseId: '22222222-2222-4222-a222-222222222203', studentId: 'user_estudiante', date: '2026-05-01' },
  { id: 'enr_4', courseId: '22222222-2222-4222-a222-222222222204', studentId: 'user_estudiante', date: '2026-05-10' },
  { id: 'enr_5', courseId: '22222222-2222-4222-a222-222222222205', studentId: 'user_estudiante', date: '2026-05-15' },
  { id: 'enr_6', courseId: '22222222-2222-4222-a222-222222222201', studentId: 'user_est2', date: '2026-04-01' },
  { id: 'enr_7', courseId: '22222222-2222-4222-a222-222222222202', studentId: 'user_est2', date: '2026-04-10' },
];

// ── PROGRESS ──
export const PROGRESS = [
  { id: 'prog_1', studentId: 'user_estudiante', lessonId: '44444444-4444-4444-a444-444444441100', completed: true, date: '2026-04-02' },
  { id: 'prog_2', studentId: 'user_estudiante', lessonId: '44444444-4444-4444-a444-444444441101', completed: true, date: '2026-04-03' },
  { id: 'prog_3', studentId: 'user_estudiante', lessonId: '44444444-4444-4444-a444-444444441102', completed: false, date: '2026-04-04' },
  { id: 'prog_4', studentId: 'user_estudiante', lessonId: '44444444-4444-4444-a444-444444441103', completed: true, date: '2026-04-16' },
  { id: 'prog_5', studentId: 'user_estudiante', lessonId: '44444444-4444-4444-a444-444444441201', completed: false, date: '2026-04-17' },
  { id: 'prog_6', studentId: 'user_estudiante', lessonId: '44444444-4444-4444-a444-444444441202', completed: true, date: '2026-05-02' },
  { id: 'prog_7', studentId: 'user_estudiante', lessonId: '44444444-4444-4444-a444-444444441301', completed: true, date: '2026-05-12' },
];

// ── HELPER FUNCTIONS ──

export function getCoursesByCategory(categoryId) {
  return COURSES.filter(c => c.categoryId === categoryId && c.status === 'publicado');
}

export function getCoursesByDocente(docenteId) {
  return COURSES.filter(c => c.docenteId === docenteId);
}

export function getModulesByCourse(courseId) {
  return MODULES.filter(m => m.courseId === courseId).sort((a, b) => a.order - b.order);
}

export function getLessonsByModule(moduleId) {
  return LESSONS.filter(l => l.moduleId === moduleId).sort((a, b) => a.order - b.order);
}

export function getResourcesByLesson(lessonId) {
  return RESOURCES.filter(r => r.lessonId === lessonId).sort((a, b) => a.order - b.order);
}

export function getEnrollmentsByStudent(studentId) {
  return ENROLLMENTS.filter(e => e.studentId === studentId);
}

export function getProgressByStudent(studentId) {
  return PROGRESS.filter(p => p.studentId === studentId);
}

export function getCourseProgress(courseId, studentId) {
  const modules = getModulesByCourse(courseId);
  const allLessons = modules.flatMap(m => getLessonsByModule(m.id));
  const studentProgress = getProgressByStudent(studentId);
  const completedLessons = allLessons.filter(l =>
    studentProgress.some(p => p.lessonId === l.id && p.completed)
  );
  return {
    total: allLessons.length,
    completed: completedLessons.length,
    percentage: allLessons.length > 0 ? Math.round((completedLessons.length / allLessons.length) * 100) : 0
  };
}

export function isLessonCompleted(lessonId, studentId) {
  return PROGRESS.some(p => p.studentId === studentId && p.lessonId === lessonId && p.completed);
}

export function toggleLessonComplete(lessonId, studentId) {
  const existing = PROGRESS.find(p => p.studentId === studentId && p.lessonId === lessonId);
  const dateStr = new Date().toISOString().split('T')[0];
  let completedVal = true;
  let idVal = 'prog_' + Date.now();

  if (existing) {
    existing.completed = !existing.completed;
    existing.date = dateStr;
    completedVal = existing.completed;
    idVal = existing.id;
  } else {
    PROGRESS.push({
      id: idVal,
      studentId,
      lessonId,
      completed: true,
      date: dateStr
    });
  }

  // Sincronización en segundo plano con Supabase (non-blocking)
  if (isSupabaseConfigured()) {
    const supabase = getSupabaseClient();
    if (supabase) {
      supabase.from('progress').upsert({
        id: idVal,
        student_id: studentId,
        lesson_id: lessonId,
        completed: completedVal,
        date: dateStr
      }).then(({ error }) => {
        if (error) console.error('[Supabase Sync] Error al actualizar progreso:', error);
      });
    }
  }
}

export function enrollStudent(courseId, studentId) {
  const idVal = 'enr_' + Date.now();
  const dateStr = new Date().toISOString().split('T')[0];
  
  ENROLLMENTS.push({
    id: idVal,
    courseId,
    studentId,
    date: dateStr,
    payment_status: 'paid'
  });

  if (isSupabaseConfigured()) {
    const supabase = getSupabaseClient();
    if (supabase) {
      supabase.from('enrollments').insert({
        id: idVal,
        course_id: courseId,
        student_id: studentId,
        date: dateStr,
        payment_status: 'paid'
      }).then(({ error }) => {
        if (error) console.error('[Supabase Sync] Error al matricular estudiante:', error);
      });
    }
  }
}

export function addCategory(id, name, description) {
  CATEGORIES.push({ id, name, description });

  if (isSupabaseConfigured()) {
    const supabase = getSupabaseClient();
    if (supabase) {
      supabase.from('categories').insert({
        id,
        name,
        description
      }).then(({ error }) => {
        if (error) console.error('[Supabase Sync] Error al crear categoría:', error);
      });
    }
  }
}

export async function syncDataFromSupabase() {
  if (!isSupabaseConfigured()) return;
  const supabase = getSupabaseClient();
  if (!supabase) return;

  try {
    // console log removed
    
    // 1. Categorías
    const { data: cats, error: catErr } = await supabase.from('categories').select('*').order('name');
    if (catErr) {
      console.error('[Supabase Sync] Error al sincronizar categories:', catErr);
    } else if (cats && cats.length > 0) {
      // Merge: keep existing local categories, only add/update from Supabase
      cats.forEach(c => {
        const idx = CATEGORIES.findIndex(x => x.id === c.id);
        if (idx > -1) {
          CATEGORIES[idx] = { ...CATEGORIES[idx], ...c };
        } else {
          CATEGORIES.push(c);
        }
      });
    }

    // 2. Cursos
    const { data: crs, error: crsErr } = await supabase.from('courses').select('*').order('created_at', { ascending: false });
    if (crsErr) {
      console.error('[Supabase Sync] Error al sincronizar courses:', crsErr);
    } else if (crs) {
      // Fallback images pool for courses that have no cover_image in Supabase
      const FALLBACK_IMAGES = [
        'assets/images/hero_main.png',
        'assets/images/course_narrative.png',
        'assets/images/course_ai.png',
        'assets/images/course_lighting.png',
        'assets/images/course_editing.png',
        'assets/images/course_sound.png',
        'assets/images/course_vfx.png'
      ];

      if (crs.length > 0) {
        // Supabase has courses → it is the source of truth, replace mock data
        let fallbackIdx = 0;
        COURSES.length = 0;
        crs.forEach(c => {
          const fallbackImg = FALLBACK_IMAGES[fallbackIdx++ % FALLBACK_IMAGES.length];
          COURSES.push({
            id: c.id,
            title: c.title,
            shortSynopsis: c.short_synopsis || '',
            description: c.description || '',
            categoryId: c.category_id,
            level: c.level || 'Intermedio',
            coverImage: c.cover_image || fallbackImg,
            bannerImage: c.banner_image || c.cover_image || fallbackImg,
            docenteId: c.docente_id || '',
            instructor: c.instructor || '',
            status: c.status || 'borrador',
            contentType: c.content_type || 'mixto',
            rating: Number(c.rating || 4.5),
            reviewCount: c.review_count || 0,
            studentCount: c.student_count || 0,
            resourceCount: c.resource_count || 0,
            duration: c.duration || '0h',
            modulesCount: c.modules_count || 0,
            objectives: c.objectives || [],
            createdAt: c.created_at
          });
        });
      }
      // if crs.length === 0, keep local mock courses intact (Supabase is empty)
    }

    // 3. Módulos
    const { data: mods, error: modErr } = await supabase.from('modules').select('*').order('order');
    if (modErr) {
      console.error('[Supabase Sync] Error al sincronizar modules:', modErr);
    } else if (mods) {
      if (mods.length > 0) {
        // Supabase has modules → source of truth
        MODULES.length = 0;
        mods.forEach(m => MODULES.push({ id: m.id, courseId: m.course_id, title: m.title, order: m.order }));
      }
      // if mods.length === 0, keep local mock modules
    }

    // 4. Lecciones
    const { data: less, error: lessErr } = await supabase.from('lessons').select('*').order('order');
    if (lessErr) {
      console.error('[Supabase Sync] Error al sincronizar lessons:', lessErr);
    } else if (less) {
      if (less.length > 0) {
        // Supabase has lessons → source of truth
        LESSONS.length = 0;
        less.forEach(l => LESSONS.push({ id: l.id, moduleId: l.module_id, title: l.title, description: l.description, order: l.order, duration: l.duration }));
      }
      // if less.length === 0, keep local mock lessons
    }

    // 5. Recursos
    const { data: res, error: resErr } = await supabase.from('resources').select('*').order('order');
    if (!resErr && res) {
      res.forEach(r => {
        if (r.type === 'quiz' && !r.title.toLowerCase().includes('evaluación')) return;
        const idx = RESOURCES.findIndex(x => x.id === r.id);
        const mapped = { id: r.id, lessonId: r.lesson_id, type: r.type, origin: r.origin, externalUrl: r.external_url, thumbnailUrl: r.thumbnail_url || '', title: r.title, size: r.size || '', order: r.order };
        if (idx > -1) RESOURCES[idx] = mapped;
        else RESOURCES.push(mapped);
      });
    }

    // 6. Inscripciones
    const { data: enrs, error: enrsErr } = await supabase.from('enrollments').select('*');
    if (!enrsErr && enrs) {
      enrs.forEach(e => {
        const idx = ENROLLMENTS.findIndex(x => x.id === e.id);
        const mapped = { id: e.id, courseId: e.course_id, studentId: e.student_id, date: e.date };
        if (idx > -1) ENROLLMENTS[idx] = mapped;
        else ENROLLMENTS.push(mapped);
      });
    }

    // 7. Progreso
    const { data: progs, error: progsErr } = await supabase.from('progress').select('*');
    if (!progsErr && progs) {
      progs.forEach(p => {
        const idx = PROGRESS.findIndex(x => x.id === p.id);
        const mapped = { id: p.id, studentId: p.student_id, lessonId: p.lesson_id, completed: p.completed, date: p.date };
        if (idx > -1) PROGRESS[idx] = mapped;
        else PROGRESS.push(mapped);
      });
    }

    // 8. Perfiles (Usuarios)
    const { data: profs, error: profsErr } = await supabase.from('profiles').select('*');
    if (!profsErr && profs) {
      profs.forEach(u => {
        const idx = USERS.findIndex(x => x.id === u.id);
        const mapped = { id: u.id, name: u.name, email: u.email, role: u.role, avatar: u.avatar, suspended: u.suspended, createdAt: u.created_at };
        if (idx > -1) USERS[idx] = mapped;
        else USERS.push(mapped);
      });
    }

    // console log removed
    
    // Llamada de inicialización estructural a prueba de fallos
    await alignResourcesStructurally(supabase);
    
  } catch (err) {
    console.error('[DALYFLIX Sync] Error fatal al sincronizar con Supabase:', err);
  }
}

export function getDocenteName(docenteId) {
  const user = USERS.find(u => u.id === docenteId);
  return user ? user.name : 'Docente Desconocido';
}

export function getDocenteAvatar(docenteId) {
  const user = USERS.find(u => u.id === docenteId);
  return user?.avatar || 'assets/images/default_avatar.png';
}

export function getDocenteBio(docenteId) {
  const user = USERS.find(u => u.id === docenteId);
  return user?.bio || 'Con más de 15 años de experiencia en la industria y la academia, se dedica a democratizar el acceso a la educación de alto nivel. Sus recursos y guías técnicas ayudan a estudiantes de todo el mundo.';
}

export function getDocenteCargo(docenteId) {
  const user = USERS.find(u => u.id === docenteId);
  return user?.cargo || '';
}

export function getCategoryName(categoryId) {
  const cat = CATEGORIES.find(c => c.id === categoryId);
  return cat ? cat.name : 'Sin Categoría';
}

export function getPublishedCourses() {
  return COURSES.filter(c => c.status === 'publicado');
}

export function getEnrolledCourses(studentId) {
  const enrollments = getEnrollmentsByStudent(studentId);
  return enrollments.map(e => COURSES.find(c => c.id === e.courseId)).filter(Boolean);
}

export async function saveCourse(course, modulesWithLessons) {
  // Add/Update in COURSES array
  const existingIdx = COURSES.findIndex(c => c.id === course.id);
  if (existingIdx > -1) {
    COURSES[existingIdx] = course;
  } else {
    COURSES.push(course);
  }

  // Sync to Supabase if configured
  if (isSupabaseConfigured()) {
    const supabase = getSupabaseClient();
    if (supabase) {
      try {
        const { error: courseErr } = await supabase.from('courses').upsert({
          id: course.id,
          title: course.title,
          short_synopsis: course.shortSynopsis || '',
          description: course.description,
          category_id: course.categoryId,
          level: course.level,
          cover_image: course.coverImage,
          banner_image: course.bannerImage || '',
          instructor: course.instructor || '',
          docente_id: course.docenteId || '',
          status: course.status,
          duration: course.duration || '0h',
          modules_count: course.modulesCount || 0
        });

        if (courseErr) throw courseErr;

        // Upsert modules, lessons and resources
        for (const mod of modulesWithLessons) {
          const { error: modErr } = await supabase.from('modules').upsert({
            id: mod.id,
            course_id: course.id,
            title: mod.title,
            order: mod.order
          });
          if (modErr) throw modErr;

          for (const les of mod.lessons) {
            const { error: lesErr } = await supabase.from('lessons').upsert({
              id: les.id,
              module_id: mod.id,
              title: les.title,
              description: les.description || '',
              order: les.order,
              duration: les.duration || '10:00'
            });
            if (lesErr) throw lesErr;

            if (les.resources && les.resources.length > 0) {
              for (const res of les.resources) {
                const { error: resErr } = await supabase.from('resources').upsert({
                  id: res.id,
                  lesson_id: les.id,
                  type: res.type,
                  origin: res.origin,
                  external_url: res.externalUrl,
                  thumbnail_url: res.thumbnailUrl || '',
                  title: res.title,
                  description: res.description || '',
                  status: res.status || 'publicado',
                  size: res.size || '',
                  order: res.order
                });
                if (resErr) throw resErr;
              }
            }
          }
        }
        await syncDataFromSupabase();
      } catch (err) {
        console.error('[Supabase Sync] Error al guardar curso completo:', JSON.stringify(err, null, 2));
        throw err;
      }
    }
  } else {
    // Local mock data insertion
    for (const mod of modulesWithLessons) {
      const mIdx = MODULES.findIndex(m => m.id === mod.id);
      const modObj = { id: mod.id, courseId: course.id, title: mod.title, order: mod.order };
      if (mIdx > -1) MODULES[mIdx] = modObj;
      else MODULES.push(modObj);

      for (const les of mod.lessons) {
        const lIdx = LESSONS.findIndex(l => l.id === les.id);
        const lesObj = { id: les.id, moduleId: mod.id, title: les.title, description: les.description || '', order: les.order, duration: les.duration || '10:00' };
        if (lIdx > -1) LESSONS[lIdx] = lesObj;
        else LESSONS.push(lesObj);

        if (les.resources) {
          for (const res of les.resources) {
            const rIdx = RESOURCES.findIndex(r => r.id === res.id);
            const resObj = { 
              id: res.id, 
              lessonId: les.id, 
              type: res.type, 
              origin: res.origin, 
              externalUrl: res.externalUrl, 
              thumbnailUrl: res.thumbnailUrl || '', 
              title: res.title, 
              description: res.description || '',
              status: res.status || 'publicado',
              size: res.size || '', 
              order: res.order 
            };
            if (rIdx > -1) RESOURCES[rIdx] = resObj;
            else RESOURCES.push(resObj);
          }
        }
      }
    }
  }
}

export async function deleteCourse(courseId) {
  const cIdx = COURSES.findIndex(c => c.id === courseId);
  if (cIdx > -1) COURSES.splice(cIdx, 1);

  if (isSupabaseConfigured()) {
    const supabase = getSupabaseClient();
    if (supabase) {
      try {
        // Cascade delete modules, lessons, resources manually if constraints are missing
        const { data: mods } = await supabase.from('modules').select('id').eq('course_id', courseId);
        if (mods && mods.length > 0) {
          const modIds = mods.map(m => m.id);
          const { data: less } = await supabase.from('lessons').select('id').in('module_id', modIds);
          if (less && less.length > 0) {
            const lessIds = less.map(l => l.id);
            await supabase.from('resources').delete().in('lesson_id', lessIds);
            await supabase.from('lessons').delete().in('module_id', modIds);
          }
          await supabase.from('modules').delete().eq('course_id', courseId);
        }
        const { error } = await supabase.from('courses').delete().eq('id', courseId);
        if (error) throw error;
        await syncDataFromSupabase();
      } catch (err) {
        console.error('[Supabase Sync] Error al eliminar curso:', err);
      }
    }
  }
}

// ============================================
// CRUD for Modules & Lessons (Content Manager)
// ============================================

export async function saveModule(mod) {
  // Update local
  const existingIdx = MODULES.findIndex(m => m.id === mod.id);
  if (existingIdx > -1) {
    MODULES[existingIdx] = mod;
  } else {
    MODULES.push(mod);
  }

  if (isSupabaseConfigured()) {
    const supabase = getSupabaseClient();
    if (supabase) {
      const { error } = await supabase.from('modules').upsert({
        id: mod.id,
        course_id: mod.courseId,
        title: mod.title,
        order: mod.order
      });
      if (error) throw error;
      await syncDataFromSupabase();
    }
  }
}

export async function deleteModule(moduleId) {
  // Update local
  const idx = MODULES.findIndex(m => m.id === moduleId);
  if (idx > -1) MODULES.splice(idx, 1);
  
  const lessonIds = LESSONS.filter(l => l.moduleId === moduleId).map(l => l.id);
  for (const id of lessonIds) {
    const lIdx = LESSONS.findIndex(l => l.id === id);
    if (lIdx > -1) LESSONS.splice(lIdx, 1);
  }

  if (isSupabaseConfigured()) {
    const supabase = getSupabaseClient();
    if (supabase) {
      if (lessonIds.length > 0) {
        await supabase.from('resources').delete().in('lesson_id', lessonIds);
        await supabase.from('lessons').delete().in('id', lessonIds);
      }
      const { error } = await supabase.from('modules').delete().eq('id', moduleId);
      if (error) throw error;
      await syncDataFromSupabase();
    }
  }
}

export async function saveLesson(lesson) {
  // Update local
  const existingIdx = LESSONS.findIndex(l => l.id === lesson.id);
  if (existingIdx > -1) {
    LESSONS[existingIdx] = lesson;
  } else {
    LESSONS.push(lesson);
  }

  if (isSupabaseConfigured()) {
    const supabase = getSupabaseClient();
    if (supabase) {
      const { error } = await supabase.from('lessons').upsert({
        id: lesson.id,
        module_id: lesson.moduleId,
        title: lesson.title,
        description: lesson.description || '',
        order: lesson.order,
        duration: lesson.duration || '10:00'
      });
      if (error) throw error;
      await syncDataFromSupabase();
    }
  }
}

export async function deleteLesson(lessonId) {
  // Update local
  const idx = LESSONS.findIndex(l => l.id === lessonId);
  if (idx > -1) LESSONS.splice(idx, 1);
  
  for (let i = RESOURCES.length - 1; i >= 0; i--) {
    if (RESOURCES[i].lessonId === lessonId) {
      RESOURCES.splice(i, 1);
    }
  }

  if (isSupabaseConfigured()) {
    const supabase = getSupabaseClient();
    if (supabase) {
      await supabase.from('resources').delete().eq('lesson_id', lessonId);
      const { error } = await supabase.from('lessons').delete().eq('id', lessonId);
      if (error) throw error;
      await syncDataFromSupabase();
    }
  }
}

export async function saveResource(resource) {
  const existingIdx = RESOURCES.findIndex(r => r.id === resource.id);
  if (existingIdx > -1) {
    RESOURCES[existingIdx] = resource;
  } else {
    RESOURCES.push(resource);
  }

  if (isSupabaseConfigured()) {
    const supabase = getSupabaseClient();
    if (supabase) {
      const { error } = await supabase.from('resources').upsert({
        id: resource.id,
        lesson_id: resource.lessonId,
        title: resource.title,
        description: resource.description || '',
        type: resource.type,
        externalUrl: resource.externalUrl || '',
        thumbnailUrl: resource.thumbnailUrl || '',
        order: resource.order,
        status: resource.status || 'publicado'
      });
      if (error) throw error;
      await syncDataFromSupabase();
    }
  }
}

export async function deleteResource(resourceId) {
  const idx = RESOURCES.findIndex(r => r.id === resourceId);
  if (idx > -1) RESOURCES.splice(idx, 1);

  if (isSupabaseConfigured()) {
    const supabase = getSupabaseClient();
    if (supabase) {
      const { error } = await supabase.from('resources').delete().eq('id', resourceId);
      if (error) throw error;
      await syncDataFromSupabase();
    }
  }
}


// ============================================
// SOLUCIÓN ESTRUCTURAL DEFINITIVA PLN
// ============================================
export async function alignResourcesStructurally(supabase) {
  // Solo se ejecutará si se detectan recursos de PLN con IDs huérfanos
  const orphanedResources = RESOURCES.filter(r => r.id.startsWith('res_pln_real_') && r.lessonId.startsWith('44444444-'));
  if (orphanedResources.length === 0) return;

  // console log removed
  
  const expectedTitles = [
    '¿Qué es el Procesamiento del Lenguaje Natural?',
    'Historia y evolución del PLN',
    'Personalización del aprendizaje',
    'Retroalimentación inteligente y evaluación formativa',
    'Uso educativo de ChatGPT, Gemini y Claude',
    'Generación de recursos educativos mediante IA',
    'Privacidad, sesgos y transparencia',
    'Buenas prácticas para docentes',
    'Diseño de una experiencia educativa utilizando PLN',
    'Evaluación final del curso'
  ];

  let matchedLessonsCount = 0;
  let resourcesToUpsert = [];
  const matchedLessonIds = new Set();
  
  const report = [];

  expectedTitles.forEach(title => {
    // Buscar la lección real descargada de Supabase por título exacto
    const realLesson = LESSONS.find(l => l.title === title);
    if (!realLesson) {
      report.push(`❌ ERROR: Lección no encontrada en la BD: "${title}"`);
      return;
    }

    // Identificar los recursos huérfanos correspondientes al módulo/lección original
    // Usamos el mapa que vincula títulos con el ID antiguo
    const oldMockMapping = {
      '¿Qué es el Procesamiento del Lenguaje Natural?': '44444444-4444-4444-a444-444444448101',
      'Historia y evolución del PLN': '44444444-4444-4444-a444-444444448102',
      'Personalización del aprendizaje': '44444444-4444-4444-a444-444444448201',
      'Retroalimentación inteligente y evaluación formativa': '44444444-4444-4444-a444-444444448202',
      'Uso educativo de ChatGPT, Gemini y Claude': '44444444-4444-4444-a444-444444448301',
      'Generación de recursos educativos mediante IA': '44444444-4444-4444-a444-444444448302',
      'Privacidad, sesgos y transparencia': '44444444-4444-4444-a444-444444448401',
      'Buenas prácticas para docentes': '44444444-4444-4444-a444-444444448402',
      'Diseño de una experiencia educativa utilizando PLN': '44444444-4444-4444-a444-444444448501',
      'Evaluación final del curso': '44444444-4444-4444-a444-444444448502'
    };
    
    const oldLessonId = oldMockMapping[title];
    const lessonResources = RESOURCES.filter(r => r.lessonId === oldLessonId);
    
    report.push(`✓ Lesson encontrada: "${title}"`);
    report.push(`  - LessonId antiguo: ${oldLessonId}`);
    report.push(`  - LessonId nuevo: ${realLesson.id}`);
    report.push(`  - Cantidad de recursos asociados: ${lessonResources.length}`);
    
    if (lessonResources.length > 0) {
      matchedLessonsCount++;
      matchedLessonIds.add(realLesson.id);
      
      lessonResources.forEach(r => {
        r.lessonId = realLesson.id; // Mutación en memoria definitiva
        resourcesToUpsert.push({
          id: r.id,
          lesson_id: realLesson.id,
          type: r.type,
          origin: r.origin || '',
          external_url: r.externalUrl,
          thumbnail_url: r.thumbnailUrl || '',
          title: r.title,
          size: r.size || '',
          order: r.order
        });
      });
    }
  });

  // Imprimir el reporte pre-upsert
  // console log removed

  // Validación de seguridad de la transacción
  if (matchedLessonsCount !== 10) {
    console.error('❌ CANCELACIÓN DE UPSERT: No se pudieron vincular las 10 lecciones. (Vinculadas: ' + matchedLessonsCount + '/10)');
    return;
  }

  // Ejecución de Upsert
  // console log removed
  const { error } = await supabase.from('resources').upsert(resourcesToUpsert);
  
  if (error) {
    console.error('❌ Error guardando en Supabase:', error);
    return;
  }

  // console log removed

  // Filtrado de basura (viejos placeholders) en la memoria local
  // Eliminamos cualquier recurso de PLN que no sea de los reales upsertados
  for (let i = RESOURCES.length - 1; i >= 0; i--) {
    const r = RESOURCES[i];
    if (r.id.startsWith('res_pln_') && !r.id.startsWith('res_pln_real_')) {
      RESOURCES.splice(i, 1);
    }
  }

  // Verificación dinámica requerida por el usuario
  // console log removed
  expectedTitles.forEach(title => {
    const l = LESSONS.find(x => x.title === title);
    if (l) {
      const rs = RESOURCES.filter(x => x.lessonId === l.id); // Simulación de getResourcesByLesson localmente
      // console log removed
      if (rs.length === 0) {
          console.error('ERROR: 0 recursos visualizados para', l.title);
      } else {
          // console log removed
      }
    }
  });
}
