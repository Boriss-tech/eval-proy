# Arquitectura y funcionalidades del proyecto

## Objetivo del documento

Este documento describe como esta armado el proyecto, que funcionalidades existen hoy, cuales estan en estado parcial y como mantener esta documentacion siempre al dia mientras el sistema evoluciona.

## Regla de actualizacion continua (obligatoria)

**Todo lo que se construya en el proyecto debe agregarse inmediatamente a este markdown.**

Esto aplica a:

- nuevas vistas
- nuevas rutas
- endpoints backend
- cambios de flujo de autenticacion
- integraciones con base de datos
- mejoras de despliegue cloud
- cambios de variables de entorno

La actualizacion debe hacerse en el mismo bloque de trabajo/commit en que se implementa la funcionalidad.

---

## Forma de trabajo del equipo (2 personas)

En este proyecto trabajan dos personas:

- **Persona 1:** implementa y mejora vistas/UI.
- **Persona 2 (tu):** implementa funcionalidad/logica e integraciones.

### Criterio de responsabilidad sobre este archivo

- Si se modifica una **vista** o ruta de frontend, se actualizan secciones de `Frontend`, `Rutas` y `Estado actual`.
- Si se modifica **logica backend** o integracion, se actualizan secciones de `Backend`, `Flujos`, `Variables`, `Cloud` y `Estado actual`.
- Si ambos tocan una funcionalidad conjunta, ambos validan que esta documentacion quede correcta antes de cerrar tarea.

---

## Arquitectura general

Stack principal:

- **Frontend:** React + Vite + React Router
- **Backend:** Node.js + Express
- **Base de datos:** PostgreSQL
- **Seguridad de acceso:** Login + MFA por correo (PIN)
- **Auditoria:** registro de eventos del sistema

Arquitectura cloud objetivo:

- **Cloudflare Pages:** publica frontend
- **Render:** ejecuta API Express
- **Neon PostgreSQL:** base de datos administrada
- **SMTP Provider:** envio de PIN MFA por correo

### Flujo de alto nivel

1. Usuario abre frontend publicado en Cloudflare.
2. Frontend consume API en Render (`VITE_API_URL`).
3. Backend en Render procesa reglas y consulta PostgreSQL (Neon/local).
4. Backend envia PIN MFA por SMTP en login.
5. Backend registra eventos en tabla de auditoria.
6. Configuracion operativa (MFA/politica password/timezone) se lee desde DB en caliente.

---

## Estructura del proyecto

```text
eval-proy/
  src/
    app/
    components/
      layout/
      navigation/
      registro/
    features/
      auth/
      auditoria/
    pages/
      auth/
      dashboard/
      registro/
      auditoria/
      asistencia/
      calificaciones/
  server/
    routes/
    controllers/
    services/
    utils/
  db/postgres/
  docs/
```

---

## Frontend

### Router y layout

- `src/main.jsx`: monta `BrowserRouter` y `AuthProvider`.
- `src/app/router.jsx`: define rutas publicas, MFA y privadas.
- `src/components/layout/PrivateLayout.jsx`: layout privado con `SidebarMenu` + `Outlet`.

### Rutas frontend actuales

Publicas:

- `/login`
- `/registro`

MFA:

- `/mfa`

Privadas:

- `/dashboard`
- `/registro/alumno`
- `/registro/apoderado`
- `/auditoria`
- `/asistencia`
- `/calificaciones`
- `/academico/cursos`
- `/academico/asignaturas`
- `/academico/malla`

### Guardas de acceso

- `GuestRoute`: evita entrar a login/registro si ya hay sesion.
- `MfaRoute`: permite `/mfa` solo cuando existe desafio MFA activo.
- `ProtectedRoute`: protege rutas privadas y redirige a `/login` si no hay sesion.

### Vistas principales

- `LoginPage` + `MfaPage`: flujo real de login y validacion MFA.
- `DashboardPage`: entrada al panel privado.
- `RegistroAlumnoPage`: muestra listado paginado de estudiantes y abre formulario en modal para crear nuevos registros.
- `RegistroApoderadoPage`: muestra listado paginado de apoderados y abre formulario en modal para crear nuevos registros.
- `RegistroMatriculasPage`: muestra listado paginado de matriculas y permite crear/cerrar matriculas.
- `UsuariosAdminPage`: administra usuarios, rol, estado de acceso y cambio manual de contrasena.
- `AuditoriaPage`: consulta y muestra eventos desde backend con paginacion.
- `AsistenciaPage`: toma de asistencia con persistencia real por curso-asignatura-fecha y guardado por asignatura abierta.
- `CalificacionesPage`: gestion de notas con persistencia real por curso/asignatura/alumno y exportacion PDF.

---

## Backend

### App y rutas

- `server/app.js` monta:
  - `GET /api/health`
  - `GET /api/health/mail`
  - `POST /api/auth/login`
  - `POST /api/auth/mfa/verify`
  - `GET /api/auditoria`
  - `GET /api/admin/config`
  - `GET /api/admin/config/:key`
  - `PUT /api/admin/config/:key`
  - `GET /api/admin/timezones`
  - `GET /api/admin/system-time`
  - `POST /api/alumnos`
  - `GET /api/alumnos?page=1&limit=10`
  - `POST /api/apoderados`
  - `GET /api/apoderados?page=1&limit=10`
- `POST /api/apoderados/:id/vincular-alumno`
  - `GET /api/apoderados/:id/alumnos`
  - `GET /api/alumnos/options`
  - `GET /api/cursos?page=1&limit=10`
  - `POST /api/cursos`
  - `PUT /api/cursos/:id`
  - `GET /api/cursos/niveles`
  - `GET /api/cursos/:id/asignaturas`
  - `POST /api/cursos/:id/asignaturas`
  - `DELETE /api/cursos/:id/asignaturas/:cursoAsignaturaId`
  - `GET /api/asignaturas?page=1&limit=10`
  - `GET /api/asignaturas/options`
  - `POST /api/asignaturas`
   - `PUT /api/asignaturas/:id`
   - `GET /api/matriculas?page=1&limit=10`
   - `GET /api/matriculas/options`
   - `GET /api/matriculas/alumno/:alumnoId`
   - `POST /api/matriculas`
   - `POST /api/matriculas/:id/cerrar`
   - `GET /api/admin/usuarios?page=1&limit=10`
   - `GET /api/admin/roles`
   - `PUT /api/admin/usuarios/:id/rol`
   - `PUT /api/admin/usuarios/:id/password`
   - `PUT /api/admin/usuarios/:id/estado`
   - `POST /api/admin/usuarios/sync-docentes`
   - `GET /api/asistencia/cursos`
   - `GET /api/asistencia/cursos/:cursoId/asignaturas?fecha=YYYY-MM-DD`
   - `GET /api/asistencia/cursos/:cursoId/asignaturas/:cursoAsignaturaId/alumnos?fecha=YYYY-MM-DD`
   - `POST /api/asistencia/lote`

### Capas internas

- **Routes:** exponen endpoints.
- **Controllers:** validan request y construyen response.
- **Services:** contienen logica de negocio.
- **DB:** conexion PostgreSQL.
- **Mailer:** envio de correo MFA.
- **Admin Auth:** middleware por `x-admin-key`.

### Flujo de autenticacion

1. Login valida credenciales.
2. Backend consulta configuracion en caliente (`security.mfa`).
3. Si MFA esta habilitado, genera PIN y crea desafio.
4. Guarda hash del PIN en `codigos_mfa` con expiracion e intentos maximos configurables.
5. Envia PIN por correo SMTP y valida en `/api/auth/mfa/verify`.
6. Si MFA esta deshabilitado, autentica directo sin desafio MFA.
7. Marca login exitoso y actualiza `ultimo_login_at`.

---

## Base de datos

Script principal:

- `db/postgres/init_eval_proy.sql`
- `db/postgres/migrations/001_configuracion.sql`
- `db/postgres/migrations/002_apoderados.sql`
- `db/postgres/migrations/003_horarios_bloques.sql`
- `db/postgres/migrations/004_curso_asignaturas_horarios_fix.sql`
- `db/postgres/migrations/005_asistencias_por_curso_asignatura.sql`
- `db/postgres/migrations/006_matriculas_activas_unicas.sql`

Tablas relevantes para acceso y trazabilidad:

- `usuarios`
- `codigos_mfa`
- `auditoria`
- `roles`, `permisos`, `usuario_roles`, `rol_permisos`
- `configuracion` (criterios runtime del sistema)

Tablas de dominio funcional:

- `personas`, `alumnos`, `docentes`, `apoderados`
- `alumno_contactos`, `ficha_alumno`
- `cursos`, `asignaturas`, `curso_asignaturas` (con `dia_semana`, `hora_inicio`, `bloques`), `matriculas_alumno`, `asistencias`

---

## Funcionalidades principales (estado actual)

### Funcionalidad completa (conectada end-to-end)

- Login con correo + contrasena.
- MFA por correo (PIN) con verificacion.
- MFA global habilitable/deshabilitable en caliente desde DB/admin endpoint.
- Sesion en frontend mediante `AuthProvider`.
- Proteccion de rutas con guards.
- Auditoria en backend y visualizacion paginada en frontend.
- Configuracion de zona horaria del sistema en caliente.
- Registro de alumno persistente en `personas`, `alumnos` y `ficha_alumno`.
- Registro de alumno con UX de tabla + modal y paginacion desde el inicio.
- Registro de apoderado persistente en `personas` y `apoderados`.
- Registro de apoderado con UX de tabla + modal y paginacion desde el inicio.
- Vinculacion de apoderado con uno o multiples alumnos via `alumno_contactos`.
- Tabla de apoderados con contador de alumnos vinculados.
- Tabla de apoderados expandible para visualizar alumnos vinculados por apoderado.
- Gestion Academica (fase 1): modulo de Cursos con listado paginado y alta de curso.
- Gestion Academica (fase 1): modulo de Asignaturas con listado paginado y alta de asignatura.
- Gestion Academica (fase 1): modulo de Malla del Curso con calendario semanal por bloques de 45 min.
- Gestion Academica: UI de Malla con lista de cursos y badges de estado (verde = configurado, rojo = sin configurar).
- Gestion Academica: UI de Malla con calendario 5 dias x 11 bloques hora (08:00-15:30), visualizacion y eliminacion de horarios.
- Gestion Academica: UI de Malla con drag & drop - arrastrar asignaturas desde panel lateral al calendario.
- Gestion Academica: UI de Malla con popover de seleccion de bloques (1-4) al soltar una asignatura.
- Gestion Academica: UI de Malla con boton [x] en cada celda ocupada para eliminar el horario.
- Gestion Academica: Validacion de conflictos de horario en backend (evitar superposicion de bloques).
- Regla de negocio en cursos: `nivel` solo se permite desde catalogo predefinido backend/frontend.
- Regla de negocio en malla: cada asignatura puede tener multiples bloques en diferentes dias/horas.
- Asistencia: listado de cursos por rol (admin ve todos; docente ve cursos asignados).
- Asistencia: carga de asignaturas por curso y fecha usando dia_semana de la malla horaria.
- Asistencia: carga de alumnos activos por curso y lectura de estado existente por fecha.
- Asistencia: guardado por lote con upsert en `asistencias` por `(id_matricula_alumno, id_curso_asignatura, fecha_asistencia)`.
- Calificaciones: listado por curso y asignatura con guardado por lote en backend y persistencia en tabla `calificaciones`.
- Matriculas: gestion de alta y cierre manual con regla de una sola matricula ACTIVA por alumno.
- Administracion de usuarios: un solo rol por usuario, cambio manual de contrasena y activacion/desactivacion de acceso.
- Registro docente: al crear docente con correo se crea cuenta de usuario activa con rol `DOCENTE` y contrasena temporal `Docente1234`.
- Administracion de usuarios: accion de sincronizacion para crear cuentas faltantes de docentes existentes.

### Funcionalidad parcial (vista avanzada, logica local)

- Sin elementos pendientes en este bloque para Calificaciones (persistencia ya implementada).

---

## Variables de entorno clave

Frontend:

- `VITE_API_URL`: URL base del backend.

Backend:

- `PORT`
- `CORS_ORIGIN`
- `DATABASE_URL` (o `PGHOST`, `PGPORT`, `PGUSER`, `PGPASSWORD`, `PGDATABASE`)
- `SMTP_HOST`
- `SMTP_PORT`
- `SMTP_SECURE`
- `SMTP_USER`
- `SMTP_PASS`
- `MAIL_FROM`
- `MFA_EXPIRES_MINUTES`
- `ENABLE_PIN_PREVIEW` (solo debugging local)
- `ADMIN_API_KEY` (requerida para endpoints `/api/admin/*`)

---

## Configuracion del sistema (runtime)

La configuracion del sistema no depende del ambiente: se administra en tabla `configuracion` y se aplica en caliente.

Claves permitidas (allowlist):

- `security.password_policy`
- `security.mfa`
- `localization`

### 1) `security.password_policy`

Campos:

- `minLength` (entero >= 6)
- `requireUppercase` (boolean)
- `requireLowercase` (boolean)
- `requireNumber` (boolean)
- `requireSpecial` (boolean)
- `specialChars` (string no vacio cuando `requireSpecial=true`)

### 2) `security.mfa`

Campos:

- `enabled` (boolean, global para todos)
- `channel` (`email`)
- `pinLength` (entero)
- `expiresMinutes` (entero >= 1)
- `maxAttempts` (entero >= 1)

### 3) `localization`

Campos:

- `timezone` (debe existir en `pg_timezone_names`)
- `locale` (string, ejemplo `es-CL`)

La zona horaria se usa como fuente de verdad para logica de sistema (no solo presentacion).

### Seguridad de endpoints admin

Todos los endpoints admin requieren header:

- `x-admin-key: <ADMIN_API_KEY>`

Sin header valido, responde `401`.

### Ejemplo de actualizacion de MFA

```bash
curl -X PUT "http://localhost:4000/api/admin/config/security.mfa" \
  -H "Content-Type: application/json" \
  -H "x-admin-key: TU_ADMIN_API_KEY" \
  -d '{
    "valor": {
      "enabled": false,
      "channel": "email",
      "pinLength": 6,
      "expiresMinutes": 10,
      "maxAttempts": 5
    },
    "descripcion": "MFA deshabilitado temporalmente"
  }'
```

---

## Despliegue en nube

1. Crear base PostgreSQL en Neon y obtener `DATABASE_URL`.
2. Configurar backend en Render (`node server/index.js`) con variables de entorno.
3. Configurar frontend en Cloudflare Pages (`npm run build`, output `dist`).
4. Definir `VITE_API_URL` en Cloudflare apuntando a Render.
5. Probar flujo completo: login -> MFA -> dashboard -> auditoria.

---

## Checklist de actualizacion de este documento (usar siempre)

Antes de cerrar cualquier tarea, revisar:

- [ ] Se agrego/quito alguna ruta frontend.
- [ ] Se agrego/quito algun endpoint backend.
- [ ] Cambio el flujo de login/MFA/sesion.
- [ ] Se conecto una vista local a backend real.
- [ ] Cambio alguna variable de entorno.
- [ ] Cambio la arquitectura o despliegue.

Si la respuesta es si en cualquiera de los puntos, **actualizar este markdown en el momento**.
