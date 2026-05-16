-- Migración 003: Horarios por bloques de 45 minutos
-- Reemplaza horas_semanales por dia_semana, hora_inicio, bloques

BEGIN;

-- Agregar nuevas columnas
ALTER TABLE curso_asignaturas ADD COLUMN IF NOT EXISTS dia_semana VARCHAR(20);
ALTER TABLE curso_asignaturas ADD COLUMN IF NOT EXISTS hora_inicio TIME;
ALTER TABLE curso_asignaturas ADD COLUMN IF NOT EXISTS bloques SMALLINT DEFAULT 1;

-- Eliminar columna antigua (si existe y no tiene datos, o migrar datos primero)
-- Como no hay datos todavía,可以直接 eliminar
ALTER TABLE curso_asignaturas DROP COLUMN IF EXISTS horas_semanales;

-- Eliminar constraint antigua
ALTER TABLE curso_asignaturas DROP CONSTRAINT IF EXISTS uq_curso_asignaturas_par;

-- Nueva constraint: evitar superposición de horarios en mismo día/hora
ALTER TABLE curso_asignaturas ADD CONSTRAINT uq_curso_asignaturas_dia_hora
  UNIQUE (id_curso, dia_semana, hora_inicio);

COMMIT;