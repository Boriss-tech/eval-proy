# Eval Proy

Frontend React + API Express conectada a PostgreSQL local (`eval-proy`) con login por contraseña + MFA (PIN de 6 digitos).

## Requisitos

- Node.js 20.19+ o 22.12+
- PostgreSQL local disponible

## Instalacion

```bash
npm install
```

## Variables de entorno

```bash
cp .env.example .env
```

Configura en `.env` tus credenciales SMTP para envio real de MFA por correo.
Para PostgreSQL local en macOS (Homebrew), usa `PGHOST=/tmp` para conectar por socket.

## Base de datos

Crear y cargar esquema + seeds:

```bash
createdb "eval-proy"
psql -d "dbname=eval-proy" -f "db/postgres/init_eval_proy.sql"
```

## Ejecutar

Terminal 1 (API):

```bash
npm run api
```

Terminal 2 (Frontend):

```bash
npm run dev
```

Frontend: `http://localhost:5173`
API: `http://localhost:4000`

## Rutas

Frontend:

- `/login`
- `/registro`
- `/mfa`
- `/dashboard`

Backend:

- `GET /api/health`
- `GET /api/health/mail`
- `POST /api/auth/login`
- `POST /api/auth/mfa/verify`

Verificar conexion de correo SMTP:

```bash
curl http://localhost:4000/api/health/mail
```

## Credenciales de prueba

Los seeds incluyen claves demo (`admin123`, `docente123`).
Para ver los correos disponibles en tu base local:

```bash
psql -d "eval-proy" -c "select correo from usuarios order by id"
```

Por defecto el PIN ya no se muestra en pantalla: se envia por correo.

Si necesitas depurar localmente sin correo real, activa:

```bash
ENABLE_PIN_PREVIEW=true
```
