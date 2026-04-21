BEGIN;

CREATE TABLE IF NOT EXISTS personas (
  id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  rut VARCHAR(20) UNIQUE,
  nombres VARCHAR(100) NOT NULL,
  apellido_paterno VARCHAR(100) NOT NULL,
  apellido_materno VARCHAR(100),
  fecha_nacimiento DATE,
  genero VARCHAR(30),
  nacionalidad VARCHAR(80),
  correo VARCHAR(150),
  telefono VARCHAR(30),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS usuarios (
  id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  id_persona BIGINT UNIQUE REFERENCES personas(id) ON DELETE SET NULL ON UPDATE CASCADE,
  correo VARCHAR(150) NOT NULL UNIQUE,
  password_hash VARCHAR(255) NOT NULL,
  activo BOOLEAN NOT NULL DEFAULT TRUE,
  mfa_habilitado BOOLEAN NOT NULL DEFAULT TRUE,
  ultimo_login_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS roles (
  id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  codigo VARCHAR(50) NOT NULL UNIQUE,
  nombre VARCHAR(100) NOT NULL UNIQUE,
  descripcion VARCHAR(255),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS permisos (
  id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  codigo VARCHAR(100) NOT NULL UNIQUE,
  nombre VARCHAR(150) NOT NULL UNIQUE,
  descripcion VARCHAR(255)
);

CREATE TABLE IF NOT EXISTS usuario_roles (
  id_usuario BIGINT NOT NULL REFERENCES usuarios(id) ON DELETE CASCADE ON UPDATE CASCADE,
  id_rol BIGINT NOT NULL REFERENCES roles(id) ON DELETE CASCADE ON UPDATE CASCADE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  PRIMARY KEY (id_usuario, id_rol)
);

CREATE TABLE IF NOT EXISTS rol_permisos (
  id_rol BIGINT NOT NULL REFERENCES roles(id) ON DELETE CASCADE ON UPDATE CASCADE,
  id_permiso BIGINT NOT NULL REFERENCES permisos(id) ON DELETE CASCADE ON UPDATE CASCADE,
  PRIMARY KEY (id_rol, id_permiso)
);

CREATE TABLE IF NOT EXISTS codigos_mfa (
  id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  id_usuario BIGINT NOT NULL REFERENCES usuarios(id) ON DELETE CASCADE ON UPDATE CASCADE,
  proposito VARCHAR(50) NOT NULL DEFAULT 'login',
  canal VARCHAR(20) NOT NULL DEFAULT 'email',
  codigo_hash VARCHAR(255) NOT NULL,
  expira_at TIMESTAMPTZ NOT NULL,
  consumido_at TIMESTAMPTZ,
  intentos_realizados INTEGER NOT NULL DEFAULT 0,
  maximo_intentos INTEGER NOT NULL DEFAULT 5,
  ip_solicitud VARCHAR(45),
  user_agent_solicitud VARCHAR(255),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT chk_codigos_mfa_intentos CHECK (intentos_realizados >= 0 AND maximo_intentos > 0)
);

CREATE INDEX IF NOT EXISTS idx_codigos_mfa_usuario ON codigos_mfa(id_usuario);
CREATE INDEX IF NOT EXISTS idx_codigos_mfa_expira ON codigos_mfa(expira_at);
CREATE INDEX IF NOT EXISTS idx_codigos_mfa_consumido ON codigos_mfa(consumido_at);

CREATE TABLE IF NOT EXISTS auditoria (
  id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  id_usuario BIGINT REFERENCES usuarios(id) ON DELETE SET NULL ON UPDATE CASCADE,
  tipo_evento VARCHAR(50) NOT NULL,
  resultado_evento VARCHAR(20) NOT NULL,
  entidad_tipo VARCHAR(80),
  entidad_id BIGINT,
  descripcion VARCHAR(255),
  ip_address VARCHAR(45),
  user_agent VARCHAR(255),
  metadata JSONB,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_auditoria_usuario ON auditoria(id_usuario);
CREATE INDEX IF NOT EXISTS idx_auditoria_tipo_evento ON auditoria(tipo_evento);
CREATE INDEX IF NOT EXISTS idx_auditoria_resultado ON auditoria(resultado_evento);
CREATE INDEX IF NOT EXISTS idx_auditoria_fecha ON auditoria(created_at);

CREATE TABLE IF NOT EXISTS alumnos (
  id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  id_persona BIGINT NOT NULL UNIQUE REFERENCES personas(id) ON DELETE RESTRICT ON UPDATE CASCADE,
  codigo_alumno VARCHAR(50) UNIQUE,
  fecha_ingreso DATE NOT NULL,
  activo BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS docentes (
  id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  id_persona BIGINT NOT NULL UNIQUE REFERENCES personas(id) ON DELETE RESTRICT ON UPDATE CASCADE,
  fecha_contratacion DATE,
  activo BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS alumno_contactos (
  id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  id_alumno BIGINT NOT NULL REFERENCES alumnos(id) ON DELETE CASCADE ON UPDATE CASCADE,
  id_persona BIGINT NOT NULL REFERENCES personas(id) ON DELETE RESTRICT ON UPDATE CASCADE,
  parentesco VARCHAR(50) NOT NULL,
  es_apoderado BOOLEAN NOT NULL DEFAULT FALSE,
  es_apoderado_principal BOOLEAN NOT NULL DEFAULT FALSE,
  es_contacto_emergencia BOOLEAN NOT NULL DEFAULT FALSE,
  prioridad_emergencia SMALLINT,
  vive_con_alumno BOOLEAN NOT NULL DEFAULT FALSE,
  oficio VARCHAR(120),
  nivel_estudios VARCHAR(120),
  observaciones VARCHAR(255),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT uq_alumno_contactos_par UNIQUE (id_alumno, id_persona),
  CONSTRAINT chk_alumno_contactos_prioridad CHECK (
    (es_contacto_emergencia = TRUE AND prioridad_emergencia IS NOT NULL)
    OR (es_contacto_emergencia = FALSE)
  ),
  CONSTRAINT chk_alumno_contactos_apoderado_principal CHECK (
    es_apoderado_principal = FALSE OR es_apoderado = TRUE
  )
);

CREATE INDEX IF NOT EXISTS idx_alumno_contactos_persona ON alumno_contactos(id_persona);
CREATE UNIQUE INDEX IF NOT EXISTS uq_alumno_contactos_principal_unico
  ON alumno_contactos(id_alumno)
  WHERE es_apoderado_principal = TRUE;
CREATE UNIQUE INDEX IF NOT EXISTS uq_alumno_contactos_prioridad_emergencia
  ON alumno_contactos(id_alumno, prioridad_emergencia)
  WHERE es_contacto_emergencia = TRUE;

CREATE TABLE IF NOT EXISTS ficha_alumno (
  id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  id_alumno BIGINT NOT NULL UNIQUE REFERENCES alumnos(id) ON DELETE CASCADE ON UPDATE CASCADE,
  calle VARCHAR(255),
  numero VARCHAR(20),
  block_vivienda VARCHAR(50),
  sector VARCHAR(100),
  comuna VARCHAR(100),
  region VARCHAR(100),
  colegio_anterior VARCHAR(150),
  ultimo_estado_academico VARCHAR(150),
  motivo_cambio VARCHAR(255),
  idiomas VARCHAR(255),
  grupo_sanguineo VARCHAR(10),
  alergias TEXT,
  enfermedades_cronicas TEXT,
  medicamentos TEXT,
  discapacidad VARCHAR(255),
  observaciones_salud TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS cursos (
  id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  anio_academico VARCHAR(20) NOT NULL,
  nivel VARCHAR(50) NOT NULL,
  paralelo VARCHAR(10) NOT NULL,
  nombre VARCHAR(100) NOT NULL,
  activo BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT uq_cursos_anio_nivel_paralelo UNIQUE (anio_academico, nivel, paralelo)
);

CREATE TABLE IF NOT EXISTS asignaturas (
  id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  codigo VARCHAR(30) NOT NULL UNIQUE,
  nombre VARCHAR(100) NOT NULL UNIQUE,
  descripcion VARCHAR(255),
  activo BOOLEAN NOT NULL DEFAULT TRUE
);

CREATE TABLE IF NOT EXISTS curso_asignaturas (
  id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  id_curso BIGINT NOT NULL REFERENCES cursos(id) ON DELETE CASCADE ON UPDATE CASCADE,
  id_asignatura BIGINT NOT NULL REFERENCES asignaturas(id) ON DELETE RESTRICT ON UPDATE CASCADE,
  horas_semanales SMALLINT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT uq_curso_asignaturas_par UNIQUE (id_curso, id_asignatura)
);

CREATE INDEX IF NOT EXISTS idx_curso_asignaturas_asignatura ON curso_asignaturas(id_asignatura);

CREATE TABLE IF NOT EXISTS docente_curso_asignaturas (
  id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  id_docente BIGINT NOT NULL REFERENCES docentes(id) ON DELETE CASCADE ON UPDATE CASCADE,
  id_curso_asignatura BIGINT NOT NULL REFERENCES curso_asignaturas(id) ON DELETE CASCADE ON UPDATE CASCADE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT uq_docente_curso_asignaturas_par UNIQUE (id_docente, id_curso_asignatura)
);

CREATE INDEX IF NOT EXISTS idx_docente_curso_asignaturas_curso_asignatura
  ON docente_curso_asignaturas(id_curso_asignatura);

CREATE TABLE IF NOT EXISTS matriculas_alumno (
  id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  id_alumno BIGINT NOT NULL REFERENCES alumnos(id) ON DELETE CASCADE ON UPDATE CASCADE,
  id_curso BIGINT NOT NULL REFERENCES cursos(id) ON DELETE RESTRICT ON UPDATE CASCADE,
  fecha_matricula DATE NOT NULL,
  estado VARCHAR(20) NOT NULL DEFAULT 'ACTIVA',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT uq_matriculas_alumno_curso UNIQUE (id_alumno, id_curso),
  CONSTRAINT chk_matriculas_estado CHECK (estado IN ('ACTIVA', 'RETIRADO', 'TRASLADADO', 'FINALIZADA'))
);

CREATE INDEX IF NOT EXISTS idx_matriculas_alumno_curso ON matriculas_alumno(id_curso);

CREATE TABLE IF NOT EXISTS asistencias (
  id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  id_matricula_alumno BIGINT NOT NULL REFERENCES matriculas_alumno(id) ON DELETE CASCADE ON UPDATE CASCADE,
  fecha_asistencia DATE NOT NULL,
  estado_asistencia VARCHAR(20) NOT NULL,
  id_usuario_registro BIGINT NOT NULL REFERENCES usuarios(id) ON DELETE RESTRICT ON UPDATE CASCADE,
  observaciones VARCHAR(255),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT uq_asistencias_matricula_fecha UNIQUE (id_matricula_alumno, fecha_asistencia),
  CONSTRAINT chk_asistencias_estado CHECK (estado_asistencia IN ('PRESENTE', 'AUSENTE', 'ATRASO', 'JUSTIFICADO'))
);

CREATE INDEX IF NOT EXISTS idx_asistencias_usuario_registro ON asistencias(id_usuario_registro);

INSERT INTO roles (codigo, nombre, descripcion) VALUES
  ('ADMIN', 'Administrador', 'Acceso total al sistema'),
  ('DIRECTIVO', 'Directivo', 'Gestion academica y supervision'),
  ('DOCENTE', 'Docente', 'Gestion academica y registro de asistencia'),
  ('INSPECTOR', 'Inspector', 'Control de asistencia y seguimiento'),
  ('APODERADO', 'Apoderado', 'Consulta de informacion del alumno')
ON CONFLICT (codigo) DO NOTHING;

INSERT INTO permisos (codigo, nombre, descripcion) VALUES
  ('alumnos.ver', 'Ver alumnos', 'Permite visualizar alumnos'),
  ('alumnos.crear', 'Crear alumnos', 'Permite registrar alumnos'),
  ('alumnos.editar', 'Editar alumnos', 'Permite modificar alumnos'),
  ('ficha_alumno.ver', 'Ver ficha alumno', 'Permite visualizar ficha del alumno'),
  ('ficha_alumno.editar', 'Editar ficha alumno', 'Permite modificar ficha del alumno'),
  ('contactos.ver', 'Ver contactos', 'Permite visualizar contactos del alumno'),
  ('contactos.editar', 'Editar contactos', 'Permite modificar contactos del alumno'),
  ('cursos.ver', 'Ver cursos', 'Permite visualizar cursos'),
  ('cursos.editar', 'Editar cursos', 'Permite modificar cursos'),
  ('asignaturas.ver', 'Ver asignaturas', 'Permite visualizar asignaturas'),
  ('asignaturas.editar', 'Editar asignaturas', 'Permite modificar asignaturas'),
  ('matriculas.ver', 'Ver matriculas', 'Permite visualizar matriculas'),
  ('matriculas.crear', 'Crear matriculas', 'Permite registrar matriculas'),
  ('matriculas.editar', 'Editar matriculas', 'Permite modificar matriculas'),
  ('asistencias.ver', 'Ver asistencias', 'Permite visualizar asistencias'),
  ('asistencias.crear', 'Crear asistencias', 'Permite registrar asistencias'),
  ('asistencias.editar', 'Editar asistencias', 'Permite modificar asistencias'),
  ('usuarios.ver', 'Ver usuarios', 'Permite visualizar usuarios'),
  ('usuarios.editar', 'Editar usuarios', 'Permite administrar usuarios'),
  ('roles.asignar', 'Asignar roles', 'Permite asignar roles a usuarios'),
  ('auditoria.ver', 'Ver auditoria', 'Permite consultar auditoria')
ON CONFLICT (codigo) DO NOTHING;

INSERT INTO rol_permisos (id_rol, id_permiso)
SELECT r.id, p.id
FROM roles r
JOIN permisos p ON TRUE
WHERE r.codigo = 'ADMIN'
ON CONFLICT DO NOTHING;

INSERT INTO rol_permisos (id_rol, id_permiso)
SELECT r.id, p.id
FROM roles r
JOIN permisos p ON p.codigo IN (
  'alumnos.ver',
  'alumnos.crear',
  'alumnos.editar',
  'ficha_alumno.ver',
  'ficha_alumno.editar',
  'contactos.ver',
  'contactos.editar',
  'cursos.ver',
  'cursos.editar',
  'asignaturas.ver',
  'matriculas.ver',
  'matriculas.crear',
  'matriculas.editar',
  'asistencias.ver',
  'usuarios.ver',
  'auditoria.ver'
)
WHERE r.codigo = 'DIRECTIVO'
ON CONFLICT DO NOTHING;

INSERT INTO rol_permisos (id_rol, id_permiso)
SELECT r.id, p.id
FROM roles r
JOIN permisos p ON p.codigo IN (
  'alumnos.ver',
  'ficha_alumno.ver',
  'contactos.ver',
  'cursos.ver',
  'asignaturas.ver',
  'matriculas.ver',
  'asistencias.ver',
  'asistencias.crear',
  'asistencias.editar'
)
WHERE r.codigo = 'DOCENTE'
ON CONFLICT DO NOTHING;

INSERT INTO rol_permisos (id_rol, id_permiso)
SELECT r.id, p.id
FROM roles r
JOIN permisos p ON p.codigo IN (
  'alumnos.ver',
  'ficha_alumno.ver',
  'contactos.ver',
  'cursos.ver',
  'matriculas.ver',
  'matriculas.crear',
  'matriculas.editar',
  'asistencias.ver',
  'asistencias.crear',
  'asistencias.editar',
  'auditoria.ver'
)
WHERE r.codigo = 'INSPECTOR'
ON CONFLICT DO NOTHING;

INSERT INTO rol_permisos (id_rol, id_permiso)
SELECT r.id, p.id
FROM roles r
JOIN permisos p ON p.codigo IN (
  'alumnos.ver',
  'ficha_alumno.ver',
  'contactos.ver',
  'cursos.ver',
  'asignaturas.ver',
  'asistencias.ver'
)
WHERE r.codigo = 'APODERADO'
ON CONFLICT DO NOTHING;

INSERT INTO personas (rut, nombres, apellido_paterno, apellido_materno, fecha_nacimiento, genero, nacionalidad, correo, telefono)
VALUES
  ('11.111.111-1', 'Francisco', 'Espindola', 'Riquelme', '1990-05-10', 'Masculino', 'Chilena', 'francisco@correo.cl', '+56912345678'),
  ('22.222.222-2', 'Maria', 'Gonzalez', 'Perez', '1985-08-20', 'Femenino', 'Chilena', 'maria.docente@correo.cl', '+56998765432'),
  ('33.333.333-3', 'Ana', 'Lopez', 'Soto', '2010-03-15', 'Femenino', 'Chilena', 'ana.alumna@correo.cl', '+56955554444'),
  ('44.444.444-4', 'Carlos', 'Lopez', 'Diaz', '1980-02-01', 'Masculino', 'Chilena', 'carlos.apoderado@correo.cl', '+56911112222'),
  ('55.555.555-5', 'Rosa', 'Diaz', 'Mora', '1978-09-09', 'Femenino', 'Chilena', 'rosa.emergencia@correo.cl', '+56933334444')
ON CONFLICT (rut) DO NOTHING;

INSERT INTO usuarios (id_persona, correo, password_hash, activo, mfa_habilitado)
SELECT p.id, 'francisco@correo.cl', 'admin123', TRUE, TRUE
FROM personas p
WHERE p.rut = '11.111.111-1'
ON CONFLICT (correo) DO NOTHING;

INSERT INTO usuarios (id_persona, correo, password_hash, activo, mfa_habilitado)
SELECT p.id, 'maria.docente@correo.cl', 'docente123', TRUE, TRUE
FROM personas p
WHERE p.rut = '22.222.222-2'
ON CONFLICT (correo) DO NOTHING;

INSERT INTO alumnos (id_persona, codigo_alumno, fecha_ingreso, activo)
SELECT p.id, 'ALU-2026-001', '2026-03-01', TRUE
FROM personas p
WHERE p.rut = '33.333.333-3'
ON CONFLICT (id_persona) DO NOTHING;

INSERT INTO docentes (id_persona, fecha_contratacion, activo)
SELECT p.id, '2024-03-01', TRUE
FROM personas p
WHERE p.rut = '22.222.222-2'
ON CONFLICT (id_persona) DO NOTHING;

INSERT INTO usuario_roles (id_usuario, id_rol)
SELECT u.id, r.id
FROM usuarios u
JOIN roles r ON r.codigo = 'ADMIN'
WHERE u.correo = 'francisco@correo.cl'
ON CONFLICT DO NOTHING;

INSERT INTO usuario_roles (id_usuario, id_rol)
SELECT u.id, r.id
FROM usuarios u
JOIN roles r ON r.codigo = 'DOCENTE'
WHERE u.correo = 'maria.docente@correo.cl'
ON CONFLICT DO NOTHING;

INSERT INTO alumno_contactos (
  id_alumno,
  id_persona,
  parentesco,
  es_apoderado,
  es_apoderado_principal,
  es_contacto_emergencia,
  prioridad_emergencia,
  vive_con_alumno,
  oficio,
  nivel_estudios,
  observaciones
)
SELECT a.id, p.id, 'Padre', TRUE, TRUE, TRUE, 1, TRUE, 'Tecnico', 'Superior', 'Apoderado principal y contacto de emergencia'
FROM alumnos a
JOIN personas pa ON pa.id = a.id_persona
JOIN personas p ON p.rut = '44.444.444-4'
WHERE pa.rut = '33.333.333-3'
ON CONFLICT (id_alumno, id_persona) DO NOTHING;

INSERT INTO alumno_contactos (
  id_alumno,
  id_persona,
  parentesco,
  es_apoderado,
  es_apoderado_principal,
  es_contacto_emergencia,
  prioridad_emergencia,
  vive_con_alumno,
  observaciones
)
SELECT a.id, p.id, 'Tia', FALSE, FALSE, TRUE, 2, FALSE, 'Contacto alternativo de emergencia'
FROM alumnos a
JOIN personas pa ON pa.id = a.id_persona
JOIN personas p ON p.rut = '55.555.555-5'
WHERE pa.rut = '33.333.333-3'
ON CONFLICT (id_alumno, id_persona) DO NOTHING;

INSERT INTO ficha_alumno (
  id_alumno,
  calle,
  numero,
  block_vivienda,
  sector,
  comuna,
  region,
  colegio_anterior,
  ultimo_estado_academico,
  motivo_cambio,
  idiomas,
  grupo_sanguineo,
  alergias,
  enfermedades_cronicas,
  medicamentos,
  discapacidad,
  observaciones_salud
)
SELECT a.id,
  'Av. Principal',
  '1234',
  NULL,
  'Centro',
  'Santiago',
  'Metropolitana',
  'Colegio Demo',
  'Promovida',
  'Cambio de domicilio',
  'Espanol, Ingles',
  'O+',
  'Penicilina',
  NULL,
  NULL,
  NULL,
  'Sin observaciones relevantes'
FROM alumnos a
JOIN personas p ON p.id = a.id_persona
WHERE p.rut = '33.333.333-3'
ON CONFLICT (id_alumno) DO NOTHING;

INSERT INTO cursos (anio_academico, nivel, paralelo, nombre, activo)
VALUES ('2026', '1 Medio', 'A', '1 Medio A 2026', TRUE)
ON CONFLICT (anio_academico, nivel, paralelo) DO NOTHING;

INSERT INTO asignaturas (codigo, nombre, descripcion, activo)
VALUES
  ('MAT', 'Matematicas', 'Asignatura de matematicas', TRUE),
  ('LEN', 'Lenguaje', 'Asignatura de lenguaje', TRUE)
ON CONFLICT (codigo) DO NOTHING;

INSERT INTO curso_asignaturas (id_curso, id_asignatura, horas_semanales)
SELECT c.id, a.id, 6
FROM cursos c
JOIN asignaturas a ON a.codigo = 'MAT'
WHERE c.anio_academico = '2026' AND c.nivel = '1 Medio' AND c.paralelo = 'A'
ON CONFLICT (id_curso, id_asignatura) DO NOTHING;

INSERT INTO curso_asignaturas (id_curso, id_asignatura, horas_semanales)
SELECT c.id, a.id, 5
FROM cursos c
JOIN asignaturas a ON a.codigo = 'LEN'
WHERE c.anio_academico = '2026' AND c.nivel = '1 Medio' AND c.paralelo = 'A'
ON CONFLICT (id_curso, id_asignatura) DO NOTHING;

INSERT INTO docente_curso_asignaturas (id_docente, id_curso_asignatura)
SELECT d.id, ca.id
FROM docentes d
JOIN personas p ON p.id = d.id_persona
JOIN curso_asignaturas ca ON TRUE
JOIN cursos c ON c.id = ca.id_curso
JOIN asignaturas a ON a.id = ca.id_asignatura
WHERE p.rut = '22.222.222-2'
  AND c.anio_academico = '2026'
  AND c.nivel = '1 Medio'
  AND c.paralelo = 'A'
  AND a.codigo = 'MAT'
ON CONFLICT (id_docente, id_curso_asignatura) DO NOTHING;

INSERT INTO matriculas_alumno (id_alumno, id_curso, fecha_matricula, estado)
SELECT al.id, c.id, '2026-03-05', 'ACTIVA'
FROM alumnos al
JOIN personas p ON p.id = al.id_persona
JOIN cursos c ON c.anio_academico = '2026' AND c.nivel = '1 Medio' AND c.paralelo = 'A'
WHERE p.rut = '33.333.333-3'
ON CONFLICT (id_alumno, id_curso) DO NOTHING;

INSERT INTO asistencias (id_matricula_alumno, fecha_asistencia, estado_asistencia, id_usuario_registro, observaciones)
SELECT m.id, '2026-03-10', 'PRESENTE', u.id, 'Asistencia registrada en seed'
FROM matriculas_alumno m
JOIN alumnos a ON a.id = m.id_alumno
JOIN personas p ON p.id = a.id_persona
JOIN usuarios u ON u.correo = 'maria.docente@correo.cl'
WHERE p.rut = '33.333.333-3'
ON CONFLICT (id_matricula_alumno, fecha_asistencia) DO NOTHING;

INSERT INTO codigos_mfa (
  id_usuario,
  proposito,
  canal,
  codigo_hash,
  expira_at,
  consumido_at,
  intentos_realizados,
  maximo_intentos,
  ip_solicitud,
  user_agent_solicitud
)
SELECT u.id,
  'login',
  'email',
  '$2b$12$hash_pin_demo_123456',
  NOW() + INTERVAL '10 minutes',
  NULL,
  0,
  5,
  '127.0.0.1',
  'seed-script'
FROM usuarios u
WHERE u.correo = 'francisco@correo.cl'
LIMIT 1;

INSERT INTO auditoria (
  id_usuario,
  tipo_evento,
  resultado_evento,
  entidad_tipo,
  entidad_id,
  descripcion,
  ip_address,
  user_agent,
  metadata
)
SELECT u.id,
  'LOGIN_SUCCESS',
  'SUCCESS',
  'usuarios',
  u.id,
  'Login demo cargado por seed',
  '127.0.0.1',
  'seed-script',
  jsonb_build_object('canal', 'email', 'mfa', true)
FROM usuarios u
WHERE u.correo = 'francisco@correo.cl';

COMMIT;
