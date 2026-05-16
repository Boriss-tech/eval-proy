BEGIN;

CREATE TABLE IF NOT EXISTS apoderados (
  id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  id_persona BIGINT NOT NULL UNIQUE REFERENCES personas(id) ON DELETE RESTRICT ON UPDATE CASCADE,
  es_apoderado BOOLEAN NOT NULL DEFAULT TRUE,
  es_apoderado_principal BOOLEAN NOT NULL DEFAULT FALSE,
  es_contacto_emergencia BOOLEAN NOT NULL DEFAULT FALSE,
  prioridad_emergencia SMALLINT,
  vive_con_alumno BOOLEAN NOT NULL DEFAULT FALSE,
  oficio VARCHAR(120),
  nivel_estudios VARCHAR(120),
  observaciones VARCHAR(255),
  activo BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT chk_apoderados_prioridad CHECK (
    (es_contacto_emergencia = TRUE AND prioridad_emergencia IS NOT NULL)
    OR (es_contacto_emergencia = FALSE)
  ),
  CONSTRAINT chk_apoderados_principal CHECK (
    es_apoderado_principal = FALSE OR es_apoderado = TRUE
  )
);

CREATE INDEX IF NOT EXISTS idx_apoderados_persona ON apoderados(id_persona);

COMMIT;
