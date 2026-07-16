// =======================================================
// DALYFLIX — Automatic Database Setup and Seeding Script
// =======================================================

const { Client } = require('pg');
const { createClient } = require('@supabase/supabase-js');

// Credentials passed from CLI arguments
const dbPassword = process.argv[2];
const supabaseUrl = process.argv[3];
const supabaseAnonKey = process.argv[4];

if (!dbPassword || !supabaseUrl || !supabaseAnonKey) {
  console.error('❌ Error: Faltan credenciales de conexión.');
  console.log('Uso: node setupDb.js <db_password> <supabase_url> <supabase_anon_key>');
  process.exit(1);
}

// Extract project ID from URL
const projectId = supabaseUrl.replace('https://', '').split('.')[0];
const connectionString = `postgresql://postgres:${dbPassword}@db.${projectId}.supabase.co:6543/postgres`;

// Initialize Postgres Client
const pgClient = new Client({
  connectionString: connectionString,
  ssl: { rejectUnauthorized: false }
});

// Initialize Supabase Client
const supabase = createClient(supabaseUrl, supabaseAnonKey);

const SQL_DDL = `
-- Drop existing tables if they exist to avoid schema mismatches
drop table if exists public.progress cascade;
drop table if exists public.enrollments cascade;
drop table if exists public.resources cascade;
drop table if exists public.lessons cascade;
drop table if exists public.modules cascade;
drop table if exists public.courses cascade;
drop table if exists public.categories cascade;
drop table if exists public.profiles cascade;

-- Habilitar extensión UUID
create extension if not exists "uuid-ossp";

-- 1. Tabla de Perfiles
create table if not exists public.profiles (
  id uuid references auth.users on delete cascade primary key,
  name text not null,
  email text not null unique,
  role text not null check (role in ('administrador', 'docente', 'estudiante')),
  avatar text default 'assets/images/avatar_estudiante.png',
  suspended boolean default false,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- 2. Tabla de Categorías
create table if not exists public.categories (
  id text primary key,
  name text not null,
  description text,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- 3. Tabla de Cursos
create table if not exists public.courses (
  id text primary key,
  title text not null,
  description text,
  category_id text references public.categories(id) on delete set null,
  level text not null check (level in ('Principiante', 'Intermedio', 'Avanzado')),
  cover_image text default 'assets/images/hero_main.png',
  docente_id uuid references public.profiles(id) on delete set null,
  status text not null check (status in ('borrador', 'publicado')),
  content_type text not null,
  rating numeric(3,2) default 0.0,
  review_count integer default 0,
  student_count integer default 0,
  resource_count integer default 0,
  duration text,
  objectives text[] default '{}'::text[],
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- 4. Tabla de Módulos
create table if not exists public.modules (
  id text primary key,
  course_id text references public.courses(id) on delete cascade not null,
  title text not null,
  "order" integer not null,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- 5. Tabla de Lecciones
create table if not exists public.lessons (
  id text primary key,
  module_id text references public.modules(id) on delete cascade not null,
  title text not null,
  description text,
  "order" integer not null,
  duration text not null,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- 6. Tabla de Recursos
create table if not exists public.resources (
  id text primary key,
  lesson_id text references public.lessons(id) on delete cascade not null,
  type text not null,
  origin text not null,
  external_url text not null,
  thumbnail_url text,
  title text not null,
  size text,
  "order" integer not null,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- 7. Tabla de Inscripciones
create table if not exists public.enrollments (
  id text primary key,
  course_id text references public.courses(id) on delete cascade not null,
  student_id uuid references public.profiles(id) on delete cascade not null,
  date date default current_date not null,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  unique (course_id, student_id)
);

-- 8. Tabla de Progreso
create table if not exists public.progress (
  id text primary key,
  student_id uuid references public.profiles(id) on delete cascade not null,
  lesson_id text references public.lessons(id) on delete cascade not null,
  completed boolean default false not null,
  date date default current_date not null,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  unique (student_id, lesson_id)
);

-- 9. Trigger para sincronizar auth.users con public.profiles
create or replace function public.handle_new_user()
returns trigger as $$
begin
  insert into public.profiles (id, name, email, role, avatar, suspended)
  values (
    new.id,
    coalesce(new.raw_user_meta_data->>'name', 'Nuevo Usuario'),
    new.email,
    coalesce(new.raw_user_meta_data->>'role', 'estudiante'),
    coalesce(new.raw_user_meta_data->>'avatar', 'assets/images/avatar_estudiante.png'),
    false
  )
  on conflict (id) do update set
    name = excluded.name,
    email = excluded.email,
    role = excluded.role,
    avatar = excluded.avatar;
  return new;
end;
$$ language plpgsql security definer;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();
`;

// Seed Data Definition
const CATEGORIES = [
  { id: 'cat_1', name: 'Cinematografía', description: 'Arte y técnica de la filmación' },
  { id: 'cat_2', name: 'Inteligencia Artificial', description: 'IA aplicada a la educación' },
  { id: 'cat_3', name: 'Narrativa Visual', description: 'Contar historias a través de la imagen' },
  { id: 'cat_4', name: 'Post-Producción', description: 'Edición, color y efectos visuales' },
  { id: 'cat_5', name: 'Diseño Sonoro', description: 'Audio y música para medios' },
  { id: 'cat_6', name: 'Tecnología Educativa', description: 'Herramientas digitales para la enseñanza' }
];

const COURSES = [
  {
    id: 'course_1', title: 'Masterclass de Cinematografía',
    description: 'Aprende los secretos de la iluminación, composición y narrativa visual con los directores de fotografía más premiados de la industria. Domina el arte de contar historias a través de la lente.',
    categoryId: 'cat_1', level: 'Avanzado', coverImage: 'assets/images/hero_banner_main.png',
    docenteMockId: 'user_docente', status: 'publicado', contentType: 'mixto', rating: 4.9,
    reviewCount: 2100, studentCount: 12500, resourceCount: 142, duration: '12h 30m',
    objectives: ['Dominar la teoría del color y su impacto psicológico', 'Controlar sombras para un efecto dramático', 'Flujos de trabajo eficientes de iluminación en set']
  },
  {
    id: 'course_2', title: 'Dominando la Narrativa Visual',
    description: 'Descubre los secretos estructurales detrás de una narración convincente. Aprende a controlar el ritmo, construir tensión y crear arcos que mantengan al público cautivado.',
    categoryId: 'cat_3', level: 'Intermedio', coverImage: 'assets/images/course_thumb_narrative.png',
    docenteMockId: 'user_docente', status: 'publicado', contentType: 'documental', rating: 4.8,
    reviewCount: 1500, studentCount: 8700, resourceCount: 98, duration: '9h 45m',
    objectives: ['Estructurar historias con arcos narrativos sólidos', 'Crear personajes memorables y multidimensionales', 'Dominar técnicas de ritmo y tensión narrativa']
  },
  {
    id: 'course_3', title: 'IA Aplicada a la Educación',
    description: 'Explora cómo la inteligencia artificial está transformando el panorama educativo. Desde chatbots pedagógicos hasta sistemas de evaluación adaptativos.',
    categoryId: 'cat_2', level: 'Intermedio', coverImage: 'assets/images/course_thumb_ai.png',
    docenteMockId: 'user_docente2', status: 'publicado', contentType: 'video', rating: 4.7,
    reviewCount: 980, studentCount: 6200, resourceCount: 76, duration: '8h 20m',
    objectives: ['Comprender los fundamentos de la IA en educación', 'Implementar herramientas de IA en el aula', 'Diseñar experiences de aprendizaje adaptativo']
  },
  {
    id: 'course_4', title: 'Iluminación Cinematográfica Avanzada',
    description: 'Domina las técnicas de iluminación que usan los directores de fotografía galardonados. Desde iluminación de tres puntos hasta esquemas complejos de múltiples fuentes.',
    categoryId: 'cat_1', level: 'Avanzado', coverImage: 'assets/images/course_thumb_lighting.png',
    docenteMockId: 'user_docente', status: 'publicado', contentType: 'video', rating: 4.9,
    reviewCount: 2100, studentCount: 12500, resourceCount: 142, duration: '12h 30m',
    objectives: ['Dominar la teoría del color y su impacto psicológico', 'Controlar sombras para un efecto dramático', 'Flujos de trabajo eficientes de iluminación en set']
  },
  {
    id: 'course_5', title: 'Edición y Post-Producción Pro',
    description: 'Aprende técnicas avanzadas de edición de video, corrección de color y composición visual usando herramientas profesionales de la industria.',
    categoryId: 'cat_4', level: 'Avanzado', coverImage: 'assets/images/course_thumb_editing.png',
    docenteMockId: 'user_docente2', status: 'publicado', contentType: 'mixto', rating: 4.6,
    reviewCount: 750, studentCount: 5400, resourceCount: 89, duration: '15h 00m',
    objectives: ['Flujos de trabajo profesionales de edición no-lineal', 'Corrección de color y gradación cinematográfica', 'Composición y efectos visuales básicos']
  },
  {
    id: 'course_6', title: 'Diseño Sonoro para Cine',
    description: 'Descubre el poder del sonido en la narrativa cinematográfica. Desde foley y diseño de ambientes hasta mezcla en formato surround.',
    categoryId: 'cat_5', level: 'Intermedio', coverImage: 'assets/images/course_thumb_sound.png',
    docenteMockId: 'user_docente', status: 'publicado', contentType: 'video', rating: 4.8,
    reviewCount: 620, studentCount: 4100, resourceCount: 67, duration: '10h 15m',
    objectives: ['Crear paisajes sonoros inmersivos', 'Técnicas de foley y grabación de campo', 'Mezcla de audio para cine y streaming']
  },
  {
    id: 'course_7', title: 'Efectos Visuales y Composición',
    description: 'Sumérgete en el mundo de los VFX. Desde pantalla verde hasta tracking y composición avanzada para producciones cinematográficas.',
    categoryId: 'cat_4', level: 'Avanzado', coverImage: 'assets/images/course_thumb_vfx.png',
    docenteMockId: 'user_docente2', status: 'publicado', contentType: 'video', rating: 4.5,
    reviewCount: 430, studentCount: 3200, resourceCount: 55, duration: '14h 45m',
    objectives: ['Técnicas de composición con pantalla verde', 'Tracking 3D y matchmoving', 'Integración de CGI en metraje real']
  }
];

const MODULES = [
  { id: 'mod_1_1', courseId: 'course_1', title: 'Los Fundamentos de la Luz', order: 1 },
  { id: 'mod_1_2', courseId: 'course_1', title: 'Teoría del Color y Geles', order: 2 },
  { id: 'mod_1_3', courseId: 'course_1', title: 'Iluminación Práctica en Locación', order: 3 },
  { id: 'mod_2_1', courseId: 'course_2', title: 'Estructura Narrativa', order: 1 },
  { id: 'mod_2_2', courseId: 'course_2', title: 'Desarrollo de Personajes', order: 2 },
  { id: 'mod_3_1', courseId: 'course_3', title: 'Fundamentos de IA', order: 1 },
  { id: 'mod_3_2', courseId: 'course_3', title: 'IA en el Aula', order: 2 },
  { id: 'mod_4_1', courseId: 'course_4', title: 'Los Fundamentos de la Luz', order: 1 },
  { id: 'mod_4_2', courseId: 'course_4', title: 'Temperatura de Color y Geles', order: 2 },
  { id: 'mod_4_3', courseId: 'course_4', title: 'Iluminación Práctica en Locación', order: 3 },
  { id: 'mod_5_1', courseId: 'course_5', title: 'Flujos de Edición', order: 1 },
  { id: 'mod_5_2', courseId: 'course_5', title: 'Corrección de Color', order: 2 },
  { id: 'mod_6_1', courseId: 'course_6', title: 'Paisajes Sonoros', order: 1 },
  { id: 'mod_6_2', courseId: 'course_6', title: 'Mezcla de Audio', order: 2 },
  { id: 'mod_7_1', courseId: 'course_7', title: 'Composición Digital', order: 1 }
];

const LESSONS = [
  { id: 'les_1_1_0', moduleId: 'mod_1_1', title: 'Visión General del Curso y Configuración', description: 'Bienvenida al curso y configuración del entorno de trabajo.', order: 0, duration: '05:30' },
  { id: 'les_1_1_1', moduleId: 'mod_1_1', title: 'Introducción a la Iluminación de Tres Puntos', description: 'Domina la técnica fundamental de la iluminación cinematográfica.', order: 1, duration: '45:00' },
  { id: 'les_1_1_2', moduleId: 'mod_1_1', title: 'Manipulando Sombras y Contraste', description: 'Aprende a usar las sombras como elemento narrativo.', order: 2, duration: '32:15' },
  { id: 'les_1_1_3', moduleId: 'mod_1_1', title: 'Ley del Inverso del Cuadrado Aplicada', description: 'Comprende cómo la distancia afecta la intensidad de la luz.', order: 3, duration: '28:00' },
  { id: 'les_1_2_1', moduleId: 'mod_1_2', title: 'Fundamentos de la Teoría del Color', description: 'Explora la rueda de color y la psicología del color.', order: 1, duration: '38:00' },
  { id: 'les_1_2_2', moduleId: 'mod_1_2', title: 'Uso Creativo de Geles de Color', description: 'Técnicas para transformar ambientes con geles.', order: 2, duration: '42:00' },
  { id: 'les_1_3_1', moduleId: 'mod_1_3', title: 'Iluminación Natural en Exteriores', description: 'Aprovecha la luz del sol como tu principal herramienta.', order: 1, duration: '35:00' },
  { id: 'les_2_1_1', moduleId: 'mod_2_1', title: 'El Viaje del Héroe', description: 'Explora la estructura universal de las historias.', order: 1, duration: '40:00' },
  { id: 'les_2_1_2', moduleId: 'mod_2_1', title: 'Estructura en Tres Actos', description: 'La base de toda narrativa cinematográfica.', order: 2, duration: '35:00' },
  { id: 'les_2_2_1', moduleId: 'mod_2_2', title: 'Arcos de Personaje', description: 'Cómo crear personajes que evolucionan.', order: 1, duration: '45:00' },
  { id: 'les_3_1_1', moduleId: 'mod_3_1', title: '¿Qué es la IA?', description: 'Introducción conceptual a la inteligencia artificial.', order: 1, duration: '30:00' },
  { id: 'les_3_1_2', moduleId: 'mod_3_1', title: 'Machine Learning Básico', description: 'Conceptos fundamentales de aprendizaje automático.', order: 2, duration: '40:00' },
  { id: 'les_3_2_1', moduleId: 'mod_3_2', title: 'Chatbots Pedagógicos', description: 'Diseño e implementación de asistentes educativos.', order: 1, duration: '35:00' },
  { id: 'les_4_1_1', moduleId: 'mod_4_1', title: 'Bases de Iluminación de Tres Puntos', description: 'Los fundamentos de la iluminación profesional.', order: 1, duration: '15:30' },
  { id: 'les_4_1_2', moduleId: 'mod_4_1', title: 'Creando Profundidad con Sombras', description: 'Usa las sombras para dar tridimensionalidad a tus escenas.', order: 2, duration: '25:00' },
  { id: 'les_4_1_3', moduleId: 'mod_4_1', title: 'Ley del Inverso del Cuadrado Aplicada', description: 'Comprende la física de la luz en cinematografía.', order: 3, duration: '20:00' },
  { id: 'les_4_2_1', moduleId: 'mod_4_2', title: 'Temperatura de Color', description: 'Kelvin, balance de blancos y su efecto dramático.', order: 1, duration: '30:00' },
  { id: 'les_4_3_1', moduleId: 'mod_4_3', title: 'Lighting on Location', description: 'Técnicas prácticas de iluminación en locaciones reales.', order: 1, duration: '40:00' },
  { id: 'les_5_1_1', moduleId: 'mod_5_1', title: 'Flujo de Trabajo en Premiere Pro', description: 'Configura tu proyecto para máxima eficiencia.', order: 1, duration: '35:00' },
  { id: 'les_5_2_1', moduleId: 'mod_5_2', title: 'DaVinci Resolve: Primeros Pasos', description: 'Corrección de color profesional desde cero.', order: 1, duration: '50:00' },
  { id: 'les_6_1_1', moduleId: 'mod_6_1', title: 'Diseño de Ambientes Sonoros', description: 'Crea atmósferas sonoras inmersivas.', order: 1, duration: '40:00' },
  { id: 'les_6_2_1', moduleId: 'mod_6_2', title: 'Mezcla en 5.1 Surround', description: 'Técnicas de mezcla multicanal para cine.', order: 1, duration: '45:00' },
  { id: 'les_7_1_1', moduleId: 'mod_7_1', title: 'Composición en After Effects', description: 'Fundamentos de composición visual.', order: 1, duration: '55:00' }
];

const RESOURCES = [
  { id: 'res_1', lessonId: 'les_1_1_1', type: 'video', origin: 'youtube', externalUrl: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ', thumbnailUrl: 'assets/images/course_thumb_lighting.png', title: 'Demostración de Iluminación de Tres Puntos', order: 1 },
  { id: 'res_2', lessonId: 'les_1_1_1', type: 'pdf', origin: 'drive', externalUrl: 'https://drive.google.com/file/d/example1/view', thumbnailUrl: '', title: 'Guía del Marco de Escena', size: '2.4 MB', order: 2 },
  { id: 'res_3', lessonId: 'les_1_1_1', type: 'sheet', origin: 'drive', externalUrl: 'https://docs.google.com/spreadsheets/d/example2/edit', thumbnailUrl: '', title: 'Plantilla de Arco de Personaje', size: '1.1 MB', order: 3 },
  { id: 'res_4', lessonId: 'les_1_1_2', type: 'video', origin: 'youtube', externalUrl: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ', thumbnailUrl: 'assets/images/course_thumb_lighting.png', title: 'Técnicas de Sombra Avanzadas', order: 1 },
  { id: 'res_5', lessonId: 'les_1_1_2', type: 'doc', origin: 'drive', externalUrl: 'https://docs.google.com/document/d/example3/edit', thumbnailUrl: '', title: 'Análisis de Guion del Director', size: '1.8 MB', order: 2 },
  { id: 'res_6', lessonId: 'les_4_1_1', type: 'slides', origin: 'drive', externalUrl: 'https://docs.google.com/presentation/d/example4/edit', thumbnailUrl: '', title: 'Diapositivas: Fundamentos de Iluminación', size: '5.2 MB', order: 1 },
  { id: 'res_7', lessonId: 'les_4_1_2', type: 'video', origin: 'youtube', externalUrl: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ', thumbnailUrl: 'assets/images/course_thumb_lighting.png', title: 'Creando Profundidad con Sombras', order: 1 },
  { id: 'res_8', lessonId: 'les_4_1_2', type: 'doc', origin: 'drive', externalUrl: 'https://docs.google.com/document/d/example5/edit', thumbnailUrl: '', title: 'Guía de Sombras Cinematográficas', size: '3.1 MB', order: 2 },
  { id: 'res_9', lessonId: 'les_5_1_1', type: 'pdf', origin: 'drive', externalUrl: 'https://drive.google.com/file/d/example6/view', thumbnailUrl: '', title: 'Physics Engine Cheatsheet v2', size: '2.4 MB', order: 1 },
  { id: 'res_10', lessonId: 'les_6_1_1', type: 'video', origin: 'youtube', externalUrl: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ', thumbnailUrl: 'assets/images/course_thumb_sound.png', title: 'Demostración de Paisaje Sonoro', order: 1 }
];

async function run() {
  console.log('🔌 Conectando a Supabase PostgreSQL...');
  await pgClient.connect();
  console.log('✅ Conexión exitosa a PostgreSQL.');

  console.log('⚙️ Ejecutando scripts DDL de creación de tablas...');
  await pgClient.query(SQL_DDL);
  console.log('✅ Esquema creado con éxito.');

  console.log('🔑 Registrando usuarios de prueba en Supabase Auth...');
  
  // Registering users
  const defaultUsers = [
    { email: 'admin@dalyflix.edu', password: 'admin123', name: 'Dr. Carlos Mendoza', role: 'administrador', avatar: 'assets/images/avatar_admin.png' },
    { email: 'docente@dalyflix.edu', password: 'docente123', name: 'Dra. Elena Vance', role: 'docente', avatar: 'assets/images/avatar_docente.png' },
    { email: 'docente2@dalyflix.edu', password: 'docente123', name: 'Prof. Julián Reed', role: 'docente', avatar: 'assets/images/avatar_admin.png' },
    { email: 'estudiante@dalyflix.edu', password: 'estudiante123', name: 'María García', role: 'estudiante', avatar: 'assets/images/avatar_estudiante.png' },
    { email: 'estudiante2@dalyflix.edu', password: 'estudiante123', name: 'Andrés López', role: 'estudiante', avatar: 'assets/images/avatar_admin.png' }
  ];

  const userUuidMap = {};

  for (const user of defaultUsers) {
    try {
      console.log(`➡️ Registrando/Verificando: ${user.email}...`);
      const { data, error } = await supabase.auth.signUp({
        email: user.email,
        password: user.password,
        options: {
          data: {
            name: user.name,
            role: user.role,
            avatar: user.avatar
          }
        }
      });

      if (error && error.message !== 'User already registered') {
        throw error;
      }

      // Query the UUID from the profiles table (which is filled by the trigger)
      const res = await pgClient.query('SELECT id FROM public.profiles WHERE email = $1', [user.email]);
      if (res.rows.length > 0) {
        userUuidMap[user.email] = res.rows[0].id;
        console.log(`✔️ Usuario ${user.email} enlazado con UUID: ${res.rows[0].id}`);
      } else {
        console.warn(`⚠️ Advertencia: No se encontró el perfil para ${user.email}.`);
      }
    } catch (e) {
      console.error(`❌ Error registrando a ${user.email}:`, e.message);
    }
  }

  // Fallback map for mock users to database UUIDs
  const getUuidForMock = (mockId) => {
    if (mockId === 'user_admin') return userUuidMap['admin@dalyflix.edu'];
    if (mockId === 'user_docente') return userUuidMap['docente@dalyflix.edu'];
    if (mockId === 'user_docente2') return userUuidMap['docente2@dalyflix.edu'];
    if (mockId === 'user_estudiante') return userUuidMap['estudiante@dalyflix.edu'];
    if (mockId === 'user_est2') return userUuidMap['estudiante2@dalyflix.edu'];
    return null;
  };

  console.log('🌱 Poblando categorías en la base de datos...');
  for (const cat of CATEGORIES) {
    await pgClient.query(
      `INSERT INTO public.categories (id, name, description) 
       VALUES ($1, $2, $3) 
       ON CONFLICT (id) DO UPDATE SET name = excluded.name, description = excluded.description`,
      [cat.id, cat.name, cat.description]
    );
  }
  console.log('✅ Categorías insertadas.');

  console.log('🌱 Poblando cursos con docentes asociados...');
  for (const c of COURSES) {
    const docenteUuid = getUuidForMock(c.docenteMockId);
    await pgClient.query(
      `INSERT INTO public.courses (id, title, description, category_id, level, cover_image, docente_id, status, content_type, rating, review_count, student_count, resource_count, duration, objectives) 
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15) 
       ON CONFLICT (id) DO UPDATE SET 
         title = excluded.title, description = excluded.description, category_id = excluded.category_id, 
         level = excluded.level, cover_image = excluded.cover_image, docente_id = excluded.docente_id, 
         status = excluded.status, content_type = excluded.content_type, rating = excluded.rating`,
      [c.id, c.title, c.description, c.categoryId, c.level, c.coverImage, docenteUuid, c.status, c.contentType, c.rating, c.reviewCount, c.studentCount, c.resourceCount, c.duration, c.objectives]
    );
  }
  console.log('✅ Cursos insertados.');

  console.log('🌱 Poblando módulos...');
  for (const m of MODULES) {
    await pgClient.query(
      `INSERT INTO public.modules (id, course_id, title, "order") 
       VALUES ($1, $2, $3, $4) 
       ON CONFLICT (id) DO UPDATE SET title = excluded.title, "order" = excluded.order`,
      [m.id, m.courseId, m.title, m.order]
    );
  }
  console.log('✅ Módulos insertados.');

  console.log('🌱 Poblando lecciones...');
  for (const l of LESSONS) {
    await pgClient.query(
      `INSERT INTO public.lessons (id, module_id, title, description, "order", duration) 
       VALUES ($1, $2, $3, $4, $5, $6) 
       ON CONFLICT (id) DO UPDATE SET 
         title = excluded.title, description = excluded.description, 
         "order" = excluded.order, duration = excluded.duration`,
      [l.id, l.moduleId, l.title, l.description, l.order, l.duration]
    );
  }
  console.log('✅ Lecciones insertadas.');

  console.log('🌱 Poblando recursos...');
  for (const r of RESOURCES) {
    await pgClient.query(
      `INSERT INTO public.resources (id, lesson_id, type, origin, external_url, thumbnail_url, title, size, "order") 
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9) 
       ON CONFLICT (id) DO UPDATE SET 
         title = excluded.title, type = excluded.type, origin = excluded.origin, 
         external_url = excluded.external_url, thumbnail_url = excluded.thumbnail_url, 
         size = excluded.size, "order" = excluded.order`,
      [r.id, r.lessonId, r.type, r.origin, r.externalUrl, r.thumbnailUrl, r.title, r.size, r.order]
    );
  }
  console.log('✅ Recursos insertados.');

  // Seed default enrollments
  console.log('🌱 Poblando matrículas de prueba...');
  const ENROLLMENTS = [
    { id: 'enr_1', courseId: 'course_1', studentMockId: 'user_estudiante' },
    { id: 'enr_2', courseId: 'course_4', studentMockId: 'user_estudiante' },
    { id: 'enr_3', courseId: 'course_3', studentMockId: 'user_estudiante' }
  ];
  for (const e of ENROLLMENTS) {
    const studentUuid = getUuidForMock(e.studentMockId);
    if (studentUuid) {
      await pgClient.query(
        `INSERT INTO public.enrollments (id, course_id, student_id) 
         VALUES ($1, $2, $3) 
         ON CONFLICT (course_id, student_id) DO NOTHING`,
        [e.id, e.courseId, studentUuid]
      );
    }
  }
  console.log('✅ Matrículas insertadas.');

  console.log('\n⭐ ¡CONFIGURACIÓN Y POBLADO DE BASE DE DATOS COMPLETADOS CON ÉXITO! ⭐');
}

run()
  .catch(err => {
    console.error('❌ Error fatal en el proceso de configuración:', err);
    process.exit(1);
  })
  .finally(() => {
    pgClient.end();
  });
