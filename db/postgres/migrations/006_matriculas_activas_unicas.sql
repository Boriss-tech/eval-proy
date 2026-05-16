-- Migracion 006: permitir historial y una sola matricula ACTIVA por alumno

BEGIN;

ALTER TABLE matriculas_alumno DROP CONSTRAINT IF EXISTS uq_matriculas_alumno_curso;

CREATE UNIQUE INDEX IF NOT EXISTS uq_matricula_activa_por_alumno
  ON matriculas_alumno (id_alumno)
  WHERE estado = 'ACTIVA';

COMMIT;
