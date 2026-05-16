-- Migracion 004: Normalizacion de curso_asignaturas para horarios por bloques
-- Esta migracion corrige entornos que quedaron mezclados entre esquema antiguo
-- (horas_semanales) y esquema nuevo (dia_semana, hora_inicio, bloques).

BEGIN;

-- 1) Garantizar columnas del modelo nuevo
ALTER TABLE curso_asignaturas ADD COLUMN IF NOT EXISTS dia_semana VARCHAR(20);
ALTER TABLE curso_asignaturas ADD COLUMN IF NOT EXISTS hora_inicio TIME;
ALTER TABLE curso_asignaturas ADD COLUMN IF NOT EXISTS bloques SMALLINT;

-- 2) Limpiar valores nulos y defaults seguros
UPDATE curso_asignaturas
SET bloques = 1
WHERE bloques IS NULL;

ALTER TABLE curso_asignaturas ALTER COLUMN bloques SET DEFAULT 1;

-- 3) Eliminar columna antigua si aun existe
ALTER TABLE curso_asignaturas DROP COLUMN IF EXISTS horas_semanales;

-- 4) Reemplazar constraint antigua por la nueva (por horario)
ALTER TABLE curso_asignaturas DROP CONSTRAINT IF EXISTS uq_curso_asignaturas_par;
ALTER TABLE curso_asignaturas DROP CONSTRAINT IF EXISTS uq_curso_asignaturas_dia_hora;

ALTER TABLE curso_asignaturas
ADD CONSTRAINT uq_curso_asignaturas_dia_hora UNIQUE (id_curso, dia_semana, hora_inicio);

-- 5) Checks de integridad de datos
ALTER TABLE curso_asignaturas DROP CONSTRAINT IF EXISTS chk_curso_asignaturas_dia_semana;
ALTER TABLE curso_asignaturas
ADD CONSTRAINT chk_curso_asignaturas_dia_semana
CHECK (
  dia_semana IS NULL OR dia_semana IN ('LUNES', 'MARTES', 'MIERCOLES', 'JUEVES', 'VIERNES')
);

ALTER TABLE curso_asignaturas DROP CONSTRAINT IF EXISTS chk_curso_asignaturas_bloques;
ALTER TABLE curso_asignaturas
ADD CONSTRAINT chk_curso_asignaturas_bloques
CHECK (bloques BETWEEN 1 AND 4);

-- 6) Indices auxiliares para consultas de asistencia/malla
CREATE INDEX IF NOT EXISTS idx_curso_asignaturas_curso_dia_hora
  ON curso_asignaturas (id_curso, dia_semana, hora_inicio);

COMMIT;
