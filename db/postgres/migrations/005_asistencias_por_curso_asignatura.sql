-- Migracion 005: Asistencia por curso-asignatura-fecha

BEGIN;

ALTER TABLE asistencias ADD COLUMN IF NOT EXISTS id_curso_asignatura BIGINT;

ALTER TABLE asistencias DROP CONSTRAINT IF EXISTS uq_asistencias_matricula_fecha;

DELETE FROM asistencias;

ALTER TABLE asistencias
  ALTER COLUMN id_curso_asignatura SET NOT NULL;

ALTER TABLE asistencias DROP CONSTRAINT IF EXISTS asistencias_id_curso_asignatura_fkey;
ALTER TABLE asistencias
  ADD CONSTRAINT asistencias_id_curso_asignatura_fkey
  FOREIGN KEY (id_curso_asignatura)
  REFERENCES curso_asignaturas(id)
  ON DELETE CASCADE
  ON UPDATE CASCADE;

ALTER TABLE asistencias DROP CONSTRAINT IF EXISTS uq_asistencias_matricula_curso_asignatura_fecha;
ALTER TABLE asistencias
  ADD CONSTRAINT uq_asistencias_matricula_curso_asignatura_fecha
  UNIQUE (id_matricula_alumno, id_curso_asignatura, fecha_asistencia);

CREATE INDEX IF NOT EXISTS idx_asistencias_curso_asignatura_fecha
  ON asistencias(id_curso_asignatura, fecha_asistencia);

COMMIT;
