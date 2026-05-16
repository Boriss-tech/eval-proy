BEGIN;

DROP TABLE IF EXISTS calificaciones;

CREATE TABLE calificaciones (
  id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  id_matricula_alumno BIGINT NOT NULL REFERENCES matriculas_alumno(id) ON DELETE CASCADE,
  id_asignatura BIGINT NOT NULL REFERENCES asignaturas(id) ON DELETE CASCADE,
  notas JSONB NOT NULL DEFAULT '["", "", "", "", ""]'::jsonb,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  CONSTRAINT uq_calificacion_alumno_asignatura UNIQUE (id_matricula_alumno, id_asignatura)
);

COMMIT;
