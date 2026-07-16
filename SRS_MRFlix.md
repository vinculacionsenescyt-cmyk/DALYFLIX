# Especificación de Requisitos de Software (SRS)
## DALYFLIX — Aula Virtual profesional con experiencia tipo Netflix

| Campo | Detalle |
|---|---|
| **Producto** | DALYFLIX |
| **Tipo** | Prototipo funcional de Aula Virtual (LMS) web |
| **Versión del documento** | 1.0 |
| **Fecha** | 29 de mayo de 2026 |
| **Estado** | Borrador para desarrollo de prototipo |
| **Contexto** | Maestría en Inteligencia Artificial para la Educación |

---

## Tabla de contenidos

1. [Introducción](#1-introducción)
2. [Descripción general](#2-descripción-general)
3. [Arquitectura y stack tecnológico](#3-arquitectura-y-stack-tecnológico)
4. [Requisitos funcionales](#4-requisitos-funcionales)
5. [Requisitos de interfaces externas](#5-requisitos-de-interfaces-externas)
6. [Requisitos no funcionales](#6-requisitos-no-funcionales)
7. [Modelo de datos](#7-modelo-de-datos-supabase)
8. [Restricciones y supuestos](#8-restricciones-y-supuestos)
9. [Criterios de aceptación del prototipo](#9-criterios-de-aceptación-del-prototipo)
10. [Glosario](#10-glosario)

---

## 1. Introducción

### 1.1 Propósito
Este documento define los requisitos de software del prototipo **DALYFLIX**, una plataforma web de aula virtual orientada a docentes y estudiantes de la maestría en IA para la educación. El objetivo es entregar un prototipo funcional que los docentes puedan desplegar por sí mismos, sin conocimientos de programación, para cargar y organizar sus materiales con una experiencia de navegación inspirada en Netflix.

### 1.2 Alcance
DALYFLIX permite organizar contenido educativo (cursos, módulos y lecciones) y presentarlo de forma visual e interactiva. El contenido no se aloja directamente en la plataforma: los **videos se enlazan desde YouTube** y los **documentos y recursos se enlazan desde Google Drive**, mostrándose en DALYFLIX como **miniaturas** que apuntan al enlace de origen. La plataforma gestiona la estructura, la presentación, el progreso y los usuarios.

El alcance del prototipo incluye:
- Catálogo navegable de cursos con estética Netflix (hero banner, carruseles, miniaturas con hover).
- Tres roles: **Administrador**, **Docente** y **Estudiante**.
- Configuración no técnica (no-code) de las credenciales de Google API y de la conexión a Supabase desde el perfil del administrador.
- Enlace y previsualización de recursos de Google Drive y YouTube.
- Despliegue en Netlify con backend en Supabase.

**Fuera del alcance del prototipo:** facturación, certificación oficial, app móvil nativa, almacenamiento de archivos pesados dentro de la plataforma, y procesamiento de video propio.

### 1.3 Audiencia
Equipo de desarrollo (asistido por **Antigravity** y **Codex**), docentes administradores y stakeholders académicos de la maestría.

### 1.4 Referencias
- Documentación de Supabase (Auth, Postgres, Storage, Row Level Security).
- Documentación de Google Drive API y YouTube (IFrame Player API / Data API).
- Documentación de despliegue de Netlify.
- Lineamientos de diseño UX/UI tipo Netflix definidos para DALYFLIX.

---

## 2. Descripción general

### 2.1 Perspectiva del producto
DALYFLIX es una aplicación web de página única (SPA) servida estáticamente desde Netlify, que consume servicios de backend de Supabase y APIs gratuitas de Google. Actúa como una **capa de presentación y organización** sobre contenido que vive en servicios externos (Drive y YouTube). La filosofía del producto es: *el docente trae sus enlaces, DALYFLIX los convierte en una experiencia visual atractiva*.

### 2.2 Características de los usuarios

| Rol | Perfil | Conocimiento técnico | Responsabilidades principales |
|---|---|---|---|
| **Administrador** | Docente responsable del despliegue | Bajo (no programador) | Configurar credenciales de Google y Supabase, gestionar usuarios y categorías, supervisar la plataforma |
| **Docente** | Profesor de la maestría | Bajo–medio | Crear y personalizar cursos, enlazar recursos de Drive/YouTube, ver progreso |
| **Estudiante** | Alumno de la maestría | Bajo | Explorar el catálogo, consumir contenido, seguir su progreso |

Premisa clave de UX: **los usuarios no son programadores**. Toda la configuración técnica (API keys, URLs, claves de Supabase) debe gestionarse mediante formularios guiados con validación y mensajes claros, nunca editando código o archivos.

### 2.3 Funciones principales (resumen)
- Navegación visual del catálogo educativo estilo Netflix.
- Gestión de cursos, módulos y lecciones por parte del docente.
- Enlace de recursos documentales (Google Drive) y de video (YouTube) con miniaturas representativas.
- Seguimiento de progreso del estudiante.
- Configuración no-code de la infraestructura (Google API + Supabase) desde el perfil de administrador.
- Autenticación y autorización por roles.

---

## 3. Arquitectura y stack tecnológico

### 3.1 Componentes

| Capa | Tecnología | Función |
|---|---|---|
| **Frontend / Hosting** | SPA desplegada en **Netlify** | Interfaz de usuario, build estático, despliegue continuo |
| **Backend / Datos** | **Supabase** | Autenticación, base de datos PostgreSQL, almacenamiento de miniaturas, reglas de seguridad (RLS) |
| **Contenido documental** | **Google Drive API** (gratuita) | Enlace y metadatos de documentos; miniaturas que apuntan al archivo en Drive |
| **Contenido en video** | **YouTube** (IFrame Player API / Data API) | Reproducción embebida de videos enlazados |
| **Herramientas de desarrollo** | **Antigravity** y **Codex** | Generación asistida de código del prototipo |

### 3.2 Flujo de configuración no-code (clave del proyecto)
El administrador, desde su perfil, introduce los parámetros de conexión mediante un formulario:
- **Supabase**: URL del proyecto y clave pública (anon key).
- **Google API**: API Key y/o Client ID de OAuth para Drive y YouTube.

Estos valores se validan (prueba de conexión) y se almacenan de forma segura, de modo que el resto de la plataforma los consuma sin que el usuario toque código ni variables de entorno.

> **Nota de seguridad de arquitectura:** las claves públicas de Supabase y la API Key de Google restringida por dominio están pensadas para uso en cliente. Cualquier secreto sensible (service_role, client secret) **no** debe exponerse en el frontend; el prototipo debe documentar claramente qué credencial va en cada lugar y, de requerirse secretos, usar funciones de borde (Edge Functions) de Supabase o funciones de Netlify.

---

## 4. Requisitos funcionales

Los identificadores siguen el formato `RF-[ROL]-NN`. Prioridad: **Alta / Media / Baja**.

### 4.1 Autenticación y cuentas (todos los roles)

| ID | Requisito | Prioridad |
|---|---|---|
| RF-AUT-01 | El sistema debe permitir el registro e inicio de sesión mediante Supabase Auth (correo/contraseña y, opcionalmente, Google). | Alta |
| RF-AUT-02 | El sistema debe asignar a cada usuario uno de tres roles: administrador, docente o estudiante. | Alta |
| RF-AUT-03 | El sistema debe restringir el acceso a funciones y vistas según el rol (autorización por RLS y por UI). | Alta |
| RF-AUT-04 | El sistema debe permitir cerrar sesión y recuperar contraseña. | Media |
| RF-AUT-05 | La pantalla de login debe presentar la estética cinematográfica de DALYFLIX (fondo oscuro con mosaico difuminado de miniaturas). | Media |

### 4.2 Administrador

| ID | Requisito | Prioridad |
|---|---|---|
| RF-ADM-01 | Desde su perfil, el administrador debe poder ingresar y guardar la **URL y la clave pública de Supabase** mediante un formulario guiado. | Alta |
| RF-ADM-02 | Desde su perfil, el administrador debe poder ingresar y guardar las **credenciales de la API de Google** (Drive y YouTube). | Alta |
| RF-ADM-03 | El sistema debe ofrecer un botón "Probar conexión" que valide cada credencial y muestre un estado claro (conectado / error con causa). | Alta |
| RF-ADM-04 | El administrador debe poder gestionar usuarios: crear, asignar/cambiar rol, suspender y eliminar. | Alta |
| RF-ADM-05 | El administrador debe poder gestionar categorías del catálogo (crear, editar, eliminar). | Media |
| RF-ADM-06 | El administrador debe poder visualizar un panel de control con métricas (usuarios por rol, cursos activos, recursos enlazados, estado de las integraciones). | Media |
| RF-ADM-07 | El sistema debe mostrar al administrador el estado de los enlaces externos (Drive/YouTube) e indicar enlaces rotos o sin permiso. | Baja |
| RF-ADM-08 | Toda la configuración técnica debe presentarse con lenguaje no técnico, ayudas contextuales y mensajes de error comprensibles para un no programador. | Alta |

### 4.3 Docente

| ID | Requisito | Prioridad |
|---|---|---|
| RF-DOC-01 | El docente debe poder crear, editar y eliminar cursos, definiendo título, descripción, categoría, nivel e imagen de portada. | Alta |
| RF-DOC-02 | El docente debe poder estructurar cada curso en módulos y lecciones, reordenables. | Alta |
| RF-DOC-03 | El docente debe poder **enlazar un video desde YouTube** a una lección pegando su URL; el sistema debe extraer la miniatura y permitir su reproducción embebida. | Alta |
| RF-DOC-04 | El docente debe poder **enlazar recursos documentales desde Google Drive** (PDF, documentos, diapositivas, hojas de cálculo); el sistema debe mostrar una **miniatura representativa que apunta al enlace en Drive**. | Alta |
| RF-DOC-05 | El sistema debe identificar el tipo de cada recurso (video, PDF, doc, slides, sheet) y mostrar el ícono y la etiqueta de origen (YouTube / Google Drive). | Media |
| RF-DOC-06 | El docente debe poder personalizar la presentación del curso: portada, miniaturas, orden de los recursos y descripción. | Media |
| RF-DOC-07 | El docente debe poder previsualizar el curso tal como lo verá el estudiante antes de publicarlo. | Media |
| RF-DOC-08 | El docente debe poder publicar o mantener en borrador cada curso. | Alta |
| RF-DOC-09 | El docente debe poder ver el progreso de los estudiantes inscritos en sus cursos. | Media |

### 4.4 Estudiante

| ID | Requisito | Prioridad |
|---|---|---|
| RF-EST-01 | El estudiante debe poder explorar el catálogo con hero banner, carruseles horizontales y secciones ("Continuar aprendiendo", "Recomendados", "Nuevos cursos"). | Alta |
| RF-EST-02 | El estudiante debe poder buscar y filtrar cursos por categoría, nivel o tipo de contenido. | Media |
| RF-EST-03 | El estudiante debe poder abrir un curso y ver su estructura de módulos y lecciones. | Alta |
| RF-EST-04 | El estudiante debe poder reproducir videos de YouTube embebidos dentro de la plataforma. | Alta |
| RF-EST-05 | El estudiante debe poder abrir/previsualizar los documentos enlazados desde Google Drive. | Alta |
| RF-EST-06 | El sistema debe registrar y mostrar el progreso del estudiante (lecciones completadas, porcentaje del curso). | Media |
| RF-EST-07 | Las miniaturas deben tener interacción tipo Netflix (hover con información ampliada y leve escala). | Baja |

### 4.5 Catálogo y contenido (transversal)

| ID | Requisito | Prioridad |
|---|---|---|
| RF-CON-01 | Toda card de curso debe mostrar un indicador del tipo de contenido (video / documental / mixto). | Media |
| RF-CON-02 | Las miniaturas de recursos de Drive deben enlazar al archivo original respetando sus permisos de compartición. | Alta |
| RF-CON-03 | El sistema debe almacenar en Supabase únicamente metadatos y enlaces, no los archivos pesados. | Alta |
| RF-CON-04 | El sistema debe degradar correctamente cuando un recurso externo no esté disponible (mensaje claro, sin romper la vista). | Media |

---

## 5. Requisitos de interfaces externas

### 5.1 Supabase
- **Autenticación**: gestión de usuarios y sesiones (JWT).
- **Base de datos**: PostgreSQL con tablas de usuarios, cursos, módulos, lecciones, recursos, progreso y configuración.
- **Storage**: almacenamiento de imágenes de portada y miniaturas personalizadas.
- **Seguridad**: políticas de Row Level Security por rol.

### 5.2 Google Drive API
- Lectura de metadatos de archivos enlazados (nombre, tipo MIME, miniatura, enlace de visualización).
- Generación de previsualizaciones embebidas mediante el visor de Drive.
- Respeto de los permisos de compartición definidos en Drive.

### 5.3 YouTube
- Reproducción mediante IFrame Player API.
- Obtención de miniatura y título a partir de la URL/ID del video.

### 5.4 Netlify
- Build y despliegue continuo del frontend.
- Gestión de dominio y HTTPS.
- (Opcional) funciones serverless para operaciones que requieran secretos.

---

## 6. Requisitos no funcionales

### 6.1 Usabilidad
- RNF-USA-01: La configuración técnica (Supabase, Google API) debe completarse sin escribir código, mediante formularios con validación y ayudas contextuales.
- RNF-USA-02: La experiencia debe ser **divertida e interactiva**, fiel al lenguaje visual de Netflix (oscuro, cinematográfico, con animaciones sutiles).
- RNF-USA-03: La interfaz debe ser responsive y usable en navegadores de escritorio modernos.

### 6.2 Rendimiento
- RNF-PER-01: La carga inicial del catálogo debe ser fluida usando carga diferida (lazy loading) de miniaturas.
- RNF-PER-02: La plataforma no debe alojar archivos pesados; el peso de la transferencia se delega a Drive/YouTube.

### 6.3 Seguridad
- RNF-SEG-01: La autorización por rol debe aplicarse tanto en el cliente como en el backend (RLS).
- RNF-SEG-02: Los secretos sensibles no deben exponerse en el frontend; solo claves públicas/restringidas son aceptables en cliente.
- RNF-SEG-03: Las credenciales configuradas por el administrador deben almacenarse de forma controlada y mostrarse enmascaradas en la interfaz.

### 6.4 Portabilidad y despliegue
- RNF-POR-01: El frontend debe desplegarse en Netlify mediante integración continua.
- RNF-POR-02: El backend debe ser reemplazable apuntando a otro proyecto de Supabase desde la configuración del administrador.

### 6.5 Mantenibilidad
- RNF-MAN-01: El código debe estar organizado en módulos claros para facilitar su generación y revisión asistida por Antigravity y Codex.
- RNF-MAN-02: La configuración debe centralizarse para evitar valores "quemados" en el código.

### 6.6 Disponibilidad
- RNF-DIS-01: La disponibilidad del contenido depende de Drive y YouTube; el sistema debe manejar con elegancia su indisponibilidad temporal.

---

## 7. Modelo de datos (Supabase)

Esquema lógico de referencia para el prototipo (las tablas reales pueden ajustarse durante la implementación):

| Tabla | Campos principales | Descripción |
|---|---|---|
| `profiles` | id, nombre, correo, rol, avatar_url | Perfil de usuario vinculado a Supabase Auth |
| `app_settings` | id, supabase_url, supabase_anon_key, google_api_key, google_client_id, actualizado_por | Configuración no-code (acceso solo administrador) |
| `categories` | id, nombre, descripción | Categorías del catálogo |
| `courses` | id, título, descripción, categoria_id, nivel, portada_url, docente_id, estado, tipo_contenido | Cursos |
| `modules` | id, course_id, título, orden | Módulos de un curso |
| `lessons` | id, module_id, título, descripción, orden | Lecciones |
| `resources` | id, lesson_id, tipo (video/pdf/doc/slides/sheet), origen (youtube/drive), url_externa, thumbnail_url, orden | Recursos enlazados |
| `enrollments` | id, course_id, student_id, fecha | Inscripciones |
| `progress` | id, student_id, lesson_id, completado, fecha | Progreso por lección |

Políticas RLS sugeridas: cada usuario solo lee/escribe lo que su rol permite; `app_settings` accesible únicamente al administrador; los docentes solo editan sus propios cursos; los estudiantes solo leen contenido publicado y escriben su propio progreso.

---

## 8. Restricciones y supuestos

### 8.1 Restricciones
- El contenido pesado (videos, documentos grandes) **no** se aloja en DALYFLIX; se enlaza desde YouTube y Google Drive.
- Se usan los **planes gratuitos** de Google API, Supabase y Netlify; el prototipo debe operar dentro de sus límites de cuota.
- El producto se construye con asistencia de **Antigravity** y **Codex**.
- Los usuarios finales no son programadores; toda configuración debe ser visual y guiada.

### 8.2 Supuestos
- Los docentes disponen de cuentas de Google y de los enlaces de Drive/YouTube ya compartidos con los permisos adecuados.
- El administrador cuenta con un proyecto de Supabase y credenciales de Google API válidas para introducir en la configuración.
- La conexión a internet de los usuarios es estable para consumir contenido externo embebido.

---

## 9. Criterios de aceptación del prototipo

El prototipo se considera funcional y entregable cuando:

1. Un administrador puede iniciar sesión, ir a su perfil y configurar la URL/clave de Supabase y las credenciales de Google API mediante formularios, con prueba de conexión exitosa.
2. Un docente puede crear un curso, añadir módulos y lecciones, enlazar al menos un video de YouTube y un documento de Google Drive, y publicarlo.
3. Los recursos enlazados aparecen como miniaturas que apuntan correctamente a su origen (Drive/YouTube).
4. Un estudiante puede explorar el catálogo con la experiencia tipo Netflix, abrir un curso, reproducir el video embebido, previsualizar el documento y ver su progreso actualizado.
5. La aplicación está desplegada y accesible en Netlify, consumiendo Supabase como backend.
6. La autorización por rol funciona: cada rol solo ve y hace lo que le corresponde.

---

## 10. Glosario

| Término | Definición |
|---|---|
| **SRS** | Especificación de Requisitos de Software |
| **SPA** | Aplicación de página única (Single Page Application) |
| **LMS** | Sistema de gestión del aprendizaje (aula virtual) |
| **RLS** | Row Level Security; seguridad a nivel de fila en Supabase/PostgreSQL |
| **No-code** | Configuración sin necesidad de escribir código |
| **Miniatura** | Imagen representativa de un recurso que enlaza a su origen externo |
| **Antigravity / Codex** | Herramientas de desarrollo asistido por IA usadas para construir el prototipo |
| **Estética tipo Netflix** | Lenguaje visual oscuro y cinematográfico con hero banner, carruseles y miniaturas interactivas |

---

*Documento elaborado como especificación de requisitos para el prototipo DALYFLIX. Sujeto a refinamiento durante el desarrollo iterativo.*
