BEGIN;

CREATE TABLE IF NOT EXISTS configuracion (
  clave TEXT PRIMARY KEY,
  valor JSONB NOT NULL,
  descripcion TEXT,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_configuracion_updated_at ON configuracion(updated_at);

INSERT INTO configuracion (clave, valor, descripcion)
VALUES
  (
    'security.password_policy',
    jsonb_build_object(
      'minLength', 10,
      'requireUppercase', true,
      'requireLowercase', true,
      'requireNumber', true,
      'requireSpecial', true,
      'specialChars', '!@#$%^&*()_+-=[]{};:''".,<>/?\\|`~'
    ),
    'Politica minima de contrasenas'
  ),
  (
    'security.mfa',
    jsonb_build_object(
      'enabled', true,
      'channel', 'email',
      'pinLength', 6,
      'expiresMinutes', 10,
      'maxAttempts', 5
    ),
    'Configuracion global MFA'
  ),
  (
    'localization',
    jsonb_build_object(
      'timezone', 'America/Santiago',
      'locale', 'es-CL'
    ),
    'Zona horaria y locale del sistema'
  )
ON CONFLICT (clave) DO NOTHING;

COMMIT;
