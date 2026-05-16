import { getClient, query } from '../db.js'
import { saveAudit } from './audit.service.js'

const BLOOD_GROUPS = new Set(['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'])

const MAX_LENGTHS = {
  rut: 20,
  nombre: 100,
  apellidoPaterno: 100,
  apellidoMaterno: 100,
  genero: 30,
  nacionalidad: 80,
  correo: 150,
  telefono: 30,
  calle: 255,
  numero: 20,
  blockVivienda: 50,
  sector: 100,
  comuna: 100,
  region: 100,
  idiomas: 255,
  grupoSanguineo: 10,
  discapacidad: 255,
  alergias: 1000,
  enfermedadesCronicas: 1000,
  medicamentos: 1000,
  observacionesSalud: 1000,
}

function makeHttpError(status, message) {
  const error = new Error(message)
  error.status = status
  return error
}

function normalizeNullable(value) {
  if (typeof value !== 'string') return null
  const trimmed = value.trim()
  return trimmed.length > 0 ? trimmed : null
}

function isValidEmail(value) {
  if (!value) return true
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)
}

function isValidPhone(value) {
  if (!value) return true
  return /^[+()\-\s\d]+$/.test(value)
}

function isValidRutFormat(value) {
  if (!value) return false
  return /^[0-9]{1,2}\.?[0-9]{3}\.?[0-9]{3}-?[0-9kK]$/.test(value)
}

function assertMaxLength(value, fieldName, maxLength) {
  if (value && value.length > maxLength) {
    throw makeHttpError(400, `${fieldName} excede el maximo de ${maxLength} caracteres.`)
  }
}

export async function createAlumno({
  nombre,
  apellidoPaterno,
  apellidoMaterno,
  rut,
  genero,
  fechaNacimiento,
  nacionalidad,
  telefono,
  correo,
  direccion,
  idiomas,
  grupoSanguineo,
  alergias,
  enfermedadesCronicas,
  medicamentos,
  discapacidad,
  observacionesSalud,
  ipAddress,
  userAgent,
}) {
  const requiredNombre = normalizeNullable(nombre)
  const requiredApellidoPaterno = normalizeNullable(apellidoPaterno)
  const requiredRut = normalizeNullable(rut)
  const normalizedCorreo = normalizeNullable(correo)
  const normalizedTelefono = normalizeNullable(telefono)
  const normalizedFechaNacimiento = normalizeNullable(fechaNacimiento)
  const normalizedGrupoSanguineo = normalizeNullable(grupoSanguineo)

  const normalizedDireccion = {
    calle: normalizeNullable(direccion?.calle),
    numero: normalizeNullable(direccion?.numero),
    blockVivienda: normalizeNullable(direccion?.blockVivienda),
    sector: normalizeNullable(direccion?.sector),
    comuna: normalizeNullable(direccion?.comuna),
    region: normalizeNullable(direccion?.region),
  }

  const normalizedText = {
    apellidoMaterno: normalizeNullable(apellidoMaterno),
    genero: normalizeNullable(genero),
    nacionalidad: normalizeNullable(nacionalidad),
    idiomas: normalizeNullable(idiomas),
    alergias: normalizeNullable(alergias),
    enfermedadesCronicas: normalizeNullable(enfermedadesCronicas),
    medicamentos: normalizeNullable(medicamentos),
    discapacidad: normalizeNullable(discapacidad),
    observacionesSalud: normalizeNullable(observacionesSalud),
  }

  if (!requiredNombre || !requiredApellidoPaterno || !requiredRut) {
    throw makeHttpError(400, 'nombre, apellidoPaterno y rut son obligatorios.')
  }

  if (!isValidEmail(normalizedCorreo)) {
    throw makeHttpError(400, 'correo invalido.')
  }

  if (!isValidPhone(normalizedTelefono)) {
    throw makeHttpError(400, 'telefono invalido. Usa solo numeros, espacios y +()-')
  }

  if (!isValidRutFormat(requiredRut)) {
    throw makeHttpError(400, 'rut invalido. Formato esperado: 12345678-9')
  }

  assertMaxLength(requiredRut, 'rut', MAX_LENGTHS.rut)
  assertMaxLength(requiredNombre, 'nombre', MAX_LENGTHS.nombre)
  assertMaxLength(requiredApellidoPaterno, 'apellidoPaterno', MAX_LENGTHS.apellidoPaterno)
  assertMaxLength(normalizedText.apellidoMaterno, 'apellidoMaterno', MAX_LENGTHS.apellidoMaterno)
  assertMaxLength(normalizedText.genero, 'genero', MAX_LENGTHS.genero)
  assertMaxLength(normalizedText.nacionalidad, 'nacionalidad', MAX_LENGTHS.nacionalidad)
  assertMaxLength(normalizedCorreo, 'correo', MAX_LENGTHS.correo)
  assertMaxLength(normalizedTelefono, 'telefono', MAX_LENGTHS.telefono)

  assertMaxLength(normalizedDireccion.calle, 'calle', MAX_LENGTHS.calle)
  assertMaxLength(normalizedDireccion.numero, 'numero', MAX_LENGTHS.numero)
  assertMaxLength(normalizedDireccion.blockVivienda, 'blockVivienda', MAX_LENGTHS.blockVivienda)
  assertMaxLength(normalizedDireccion.sector, 'sector', MAX_LENGTHS.sector)
  assertMaxLength(normalizedDireccion.comuna, 'comuna', MAX_LENGTHS.comuna)
  assertMaxLength(normalizedDireccion.region, 'region', MAX_LENGTHS.region)

  assertMaxLength(normalizedText.idiomas, 'idiomas', MAX_LENGTHS.idiomas)
  assertMaxLength(normalizedGrupoSanguineo, 'grupoSanguineo', MAX_LENGTHS.grupoSanguineo)
  assertMaxLength(normalizedText.alergias, 'alergias', MAX_LENGTHS.alergias)
  assertMaxLength(
    normalizedText.enfermedadesCronicas,
    'enfermedadesCronicas',
    MAX_LENGTHS.enfermedadesCronicas,
  )
  assertMaxLength(normalizedText.medicamentos, 'medicamentos', MAX_LENGTHS.medicamentos)
  assertMaxLength(normalizedText.discapacidad, 'discapacidad', MAX_LENGTHS.discapacidad)
  assertMaxLength(
    normalizedText.observacionesSalud,
    'observacionesSalud',
    MAX_LENGTHS.observacionesSalud,
  )

  if (normalizedGrupoSanguineo && !BLOOD_GROUPS.has(normalizedGrupoSanguineo)) {
    throw makeHttpError(400, 'grupoSanguineo invalido.')
  }

  if (normalizedFechaNacimiento) {
    const parsed = new Date(normalizedFechaNacimiento)
    if (Number.isNaN(parsed.getTime())) {
      throw makeHttpError(400, 'fechaNacimiento invalida.')
    }

    const today = new Date()
    today.setHours(0, 0, 0, 0)
    if (parsed > today) {
      throw makeHttpError(400, 'fechaNacimiento no puede ser futura.')
    }
  }

  const client = await getClient()

  try {
    await client.query('BEGIN')

    const personaResult = await client.query(
      `
        INSERT INTO personas (
          rut,
          nombres,
          apellido_paterno,
          apellido_materno,
          fecha_nacimiento,
          genero,
          nacionalidad,
          correo,
          telefono
        ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9)
        RETURNING id
      `,
      [
        requiredRut,
        requiredNombre,
        requiredApellidoPaterno,
        normalizedText.apellidoMaterno,
        normalizedFechaNacimiento,
        normalizedText.genero,
        normalizedText.nacionalidad,
        normalizedCorreo,
        normalizedTelefono,
      ],
    )

    const personaId = personaResult.rows[0].id

    const alumnoResult = await client.query(
      `
        INSERT INTO alumnos (id_persona, fecha_ingreso, activo)
        VALUES ($1, CURRENT_DATE, TRUE)
        RETURNING id
      `,
      [personaId],
    )

    const alumnoId = alumnoResult.rows[0].id

    const fichaResult = await client.query(
      `
        INSERT INTO ficha_alumno (
          id_alumno,
          calle,
          numero,
          block_vivienda,
          sector,
          comuna,
          region,
          idiomas,
          grupo_sanguineo,
          alergias,
          enfermedades_cronicas,
          medicamentos,
          discapacidad,
          observaciones_salud
        ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14)
        RETURNING id
      `,
      [
        alumnoId,
        normalizedDireccion.calle,
        normalizedDireccion.numero,
        normalizedDireccion.blockVivienda,
        normalizedDireccion.sector,
        normalizedDireccion.comuna,
        normalizedDireccion.region,
        normalizedText.idiomas,
        normalizedGrupoSanguineo,
        normalizedText.alergias,
        normalizedText.enfermedadesCronicas,
        normalizedText.medicamentos,
        normalizedText.discapacidad,
        normalizedText.observacionesSalud,
      ],
    )

    await client.query('COMMIT')

    await saveAudit({
      eventType: 'ALUMNO_CREATED',
      result: 'SUCCESS',
      entityType: 'alumnos',
      entityId: alumnoId,
      description: 'Alumno registrado correctamente',
      ipAddress,
      userAgent,
      metadata: {
        personaId,
        alumnoId,
        fichaAlumnoId: fichaResult.rows[0].id,
        rut: requiredRut,
      },
    })

    return {
      personaId,
      alumnoId,
      fichaAlumnoId: fichaResult.rows[0].id,
    }
  } catch (error) {
    await client.query('ROLLBACK')

    if (error?.code === '23505') {
      throw makeHttpError(409, 'El RUT ya existe en el sistema.')
    }

    throw makeHttpError(error.status || 500, error.message || 'No se pudo registrar el alumno.')
  } finally {
    client.release()
  }
}

export async function listAlumnos({ page = 1, limit = 10 }) {
  const sanitizedLimit = Number.isFinite(limit) ? Math.max(1, Math.min(100, Number(limit))) : 10
  const sanitizedPage = Number.isFinite(page) ? Math.max(1, Number(page)) : 1
  const offset = (sanitizedPage - 1) * sanitizedLimit

  const countResult = await query('SELECT COUNT(*)::int AS total FROM alumnos')

  const total = countResult.rows[0]?.total || 0

  const client = await getClient()
  try {
    const result = await client.query(
      `
        SELECT
          a.id,
          p.nombres,
          p.apellido_paterno,
          p.apellido_materno,
          p.rut,
          p.correo,
          p.telefono,
          a.fecha_ingreso,
          a.activo,
          f.comuna,
          f.region
        FROM alumnos a
        JOIN personas p ON p.id = a.id_persona
        LEFT JOIN ficha_alumno f ON f.id_alumno = a.id
        ORDER BY a.created_at DESC
        LIMIT $1 OFFSET $2
      `,
      [sanitizedLimit, offset],
    )

    return {
      data: result.rows.map((row) => ({
        id: row.id,
        nombre_completo: [row.nombres, row.apellido_paterno, row.apellido_materno].filter(Boolean).join(' '),
        rut: row.rut,
        correo: row.correo,
        telefono: row.telefono,
        fecha_ingreso: row.fecha_ingreso,
        comuna: row.comuna,
        region: row.region,
        activo: row.activo,
      })),
      pagination: {
        page: sanitizedPage,
        limit: sanitizedLimit,
        total,
        totalPages: Math.max(1, Math.ceil(total / sanitizedLimit)),
      },
    }
  } finally {
    client.release()
  }
}

export async function listAlumnoOptions() {
  const result = await query(
    `
      SELECT
        a.id,
        p.nombres,
        p.apellido_paterno,
        p.apellido_materno,
        p.rut
      FROM alumnos a
      JOIN personas p ON p.id = a.id_persona
      WHERE a.activo = TRUE
      ORDER BY p.apellido_paterno ASC, p.nombres ASC
    `,
  )

  return result.rows.map((row) => ({
    id: row.id,
    label: `${[row.nombres, row.apellido_paterno, row.apellido_materno].filter(Boolean).join(' ')} - ${row.rut}`,
  }))
}
