import { getClient, query } from '../db.js'
import { saveAudit } from './audit.service.js'

const MAX_LENGTHS = {
  rut: 20,
  nombre: 100,
  apellidoPaterno: 100,
  apellidoMaterno: 100,
  genero: 30,
  nacionalidad: 80,
  correo: 150,
  telefono: 30,
  parentesco: 50,
  oficio: 120,
  nivelEstudios: 120,
  observaciones: 255,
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

export async function createApoderado({
  nombre,
  apellidoPaterno,
  apellidoMaterno,
  parentesco,
  rut,
  genero,
  fechaNacimiento,
  nacionalidad,
  telefono,
  correo,
  esApoderado,
  esApoderadoPrincipal,
  esContactoEmergencia,
  prioridadEmergencia,
  viveConAlumno,
  oficio,
  nivelEstudios,
  observaciones,
  ipAddress,
  userAgent,
}) {
  const requiredNombre = normalizeNullable(nombre)
  const requiredApellidoPaterno = normalizeNullable(apellidoPaterno)
  const requiredRut = normalizeNullable(rut)
  const requiredParentesco = normalizeNullable(parentesco)

  const normalized = {
    apellidoMaterno: normalizeNullable(apellidoMaterno),
    genero: normalizeNullable(genero),
    nacionalidad: normalizeNullable(nacionalidad),
    telefono: normalizeNullable(telefono),
    correo: normalizeNullable(correo),
    fechaNacimiento: normalizeNullable(fechaNacimiento),
    oficio: normalizeNullable(oficio),
    nivelEstudios: normalizeNullable(nivelEstudios),
    observaciones: normalizeNullable(observaciones),
  }

  if (!requiredNombre || !requiredApellidoPaterno || !requiredRut || !requiredParentesco) {
    throw makeHttpError(400, 'nombre, apellidoPaterno, parentesco y rut son obligatorios.')
  }

  if (!isValidEmail(normalized.correo)) {
    throw makeHttpError(400, 'correo invalido.')
  }

  if (!isValidPhone(normalized.telefono)) {
    throw makeHttpError(400, 'telefono invalido. Usa solo numeros, espacios y +()-')
  }

  if (!isValidRutFormat(requiredRut)) {
    throw makeHttpError(400, 'rut invalido. Formato esperado: 12345678-9')
  }

  if (normalized.fechaNacimiento) {
    const parsed = new Date(normalized.fechaNacimiento)
    if (Number.isNaN(parsed.getTime())) throw makeHttpError(400, 'fechaNacimiento invalida.')
    const today = new Date()
    today.setHours(0, 0, 0, 0)
    if (parsed > today) throw makeHttpError(400, 'fechaNacimiento no puede ser futura.')
  }

  assertMaxLength(requiredRut, 'rut', MAX_LENGTHS.rut)
  assertMaxLength(requiredNombre, 'nombre', MAX_LENGTHS.nombre)
  assertMaxLength(requiredApellidoPaterno, 'apellidoPaterno', MAX_LENGTHS.apellidoPaterno)
  assertMaxLength(normalized.apellidoMaterno, 'apellidoMaterno', MAX_LENGTHS.apellidoMaterno)
  assertMaxLength(requiredParentesco, 'parentesco', MAX_LENGTHS.parentesco)
  assertMaxLength(normalized.genero, 'genero', MAX_LENGTHS.genero)
  assertMaxLength(normalized.nacionalidad, 'nacionalidad', MAX_LENGTHS.nacionalidad)
  assertMaxLength(normalized.telefono, 'telefono', MAX_LENGTHS.telefono)
  assertMaxLength(normalized.correo, 'correo', MAX_LENGTHS.correo)
  assertMaxLength(normalized.oficio, 'oficio', MAX_LENGTHS.oficio)
  assertMaxLength(normalized.nivelEstudios, 'nivelEstudios', MAX_LENGTHS.nivelEstudios)
  assertMaxLength(normalized.observaciones, 'observaciones', MAX_LENGTHS.observaciones)

  const contactoEmergencia = Boolean(esContactoEmergencia)
  const prioridad = contactoEmergencia
    ? Number.isInteger(Number(prioridadEmergencia))
      ? Number(prioridadEmergencia)
      : null
    : null

  if (contactoEmergencia && (!prioridad || prioridad < 1)) {
    throw makeHttpError(400, 'prioridadEmergencia debe ser entero >= 1 cuando es contacto de emergencia.')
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
        normalized.apellidoMaterno,
        normalized.fechaNacimiento,
        normalized.genero,
        normalized.nacionalidad,
        normalized.correo,
        normalized.telefono,
      ],
    )

    const personaId = personaResult.rows[0].id

    const apoderadoResult = await client.query(
      `
        INSERT INTO apoderados (
          id_persona,
          es_apoderado,
          es_apoderado_principal,
          es_contacto_emergencia,
          prioridad_emergencia,
          vive_con_alumno,
          oficio,
          nivel_estudios,
          observaciones,
          activo
        ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,TRUE)
        RETURNING id
      `,
      [
        personaId,
        Boolean(esApoderado),
        Boolean(esApoderadoPrincipal),
        contactoEmergencia,
        prioridad,
        Boolean(viveConAlumno),
        normalized.oficio,
        normalized.nivelEstudios,
        normalized.observaciones,
      ],
    )

    const apoderadoId = apoderadoResult.rows[0].id

    await client.query('COMMIT')

    await saveAudit({
      eventType: 'APODERADO_CREATED',
      result: 'SUCCESS',
      entityType: 'apoderados',
      entityId: apoderadoId,
      description: 'Apoderado registrado correctamente',
      ipAddress,
      userAgent,
      metadata: { personaId, apoderadoId, rut: requiredRut },
    })

    return { personaId, apoderadoId }
  } catch (error) {
    await client.query('ROLLBACK')
    if (error?.code === '23505') {
      throw makeHttpError(409, 'El RUT ya existe en el sistema.')
    }
    throw makeHttpError(error.status || 500, error.message || 'No se pudo registrar el apoderado.')
  } finally {
    client.release()
  }
}

export async function listApoderados({ page = 1, limit = 10 }) {
  const sanitizedLimit = Number.isFinite(limit) ? Math.max(1, Math.min(100, Number(limit))) : 10
  const sanitizedPage = Number.isFinite(page) ? Math.max(1, Number(page)) : 1
  const offset = (sanitizedPage - 1) * sanitizedLimit

  const countResult = await query('SELECT COUNT(*)::int AS total FROM apoderados')
  const total = countResult.rows[0]?.total || 0

  const result = await query(
    `
      SELECT
        a.id,
        a.id_persona,
        p.nombres,
        p.apellido_paterno,
        p.apellido_materno,
        p.rut,
        p.correo,
        p.telefono,
        a.es_apoderado,
        a.es_apoderado_principal,
        a.es_contacto_emergencia,
        a.prioridad_emergencia,
        a.vive_con_alumno,
        a.oficio,
        a.nivel_estudios,
        a.observaciones,
        a.activo,
        a.created_at,
        COUNT(ac.id)::int AS alumnos_vinculados_count
      FROM apoderados a
      JOIN personas p ON p.id = a.id_persona
      LEFT JOIN alumno_contactos ac ON ac.id_persona = a.id_persona
      GROUP BY
        a.id,
        a.id_persona,
        p.nombres,
        p.apellido_paterno,
        p.apellido_materno,
        p.rut,
        p.correo,
        p.telefono,
        a.es_apoderado,
        a.es_apoderado_principal,
        a.es_contacto_emergencia,
        a.prioridad_emergencia,
        a.vive_con_alumno,
        a.oficio,
        a.nivel_estudios,
        a.observaciones,
        a.activo,
        a.created_at
      ORDER BY a.created_at DESC
      LIMIT $1 OFFSET $2
    `,
    [sanitizedLimit, offset],
  )

  return {
    data: result.rows.map((row) => ({
      id: row.id,
      id_persona: row.id_persona,
      nombre_completo: [row.nombres, row.apellido_paterno, row.apellido_materno].filter(Boolean).join(' '),
      rut: row.rut,
      correo: row.correo,
      telefono: row.telefono,
      es_apoderado: row.es_apoderado,
      es_apoderado_principal: row.es_apoderado_principal,
      es_contacto_emergencia: row.es_contacto_emergencia,
      prioridad_emergencia: row.prioridad_emergencia,
      vive_con_alumno: row.vive_con_alumno,
      oficio: row.oficio,
      nivel_estudios: row.nivel_estudios,
      observaciones: row.observaciones,
      activo: row.activo,
      created_at: row.created_at,
      alumnos_vinculados_count: row.alumnos_vinculados_count || 0,
    })),
    pagination: {
      page: sanitizedPage,
      limit: sanitizedLimit,
      total,
      totalPages: Math.max(1, Math.ceil(total / sanitizedLimit)),
    },
  }
}

export async function linkApoderadoToAlumno({
  apoderadoId,
  alumnoId,
  parentesco,
  esApoderado,
  esApoderadoPrincipal,
  esContactoEmergencia,
  prioridadEmergencia,
  viveConAlumno,
  oficio,
  nivelEstudios,
  observaciones,
  ipAddress,
  userAgent,
}) {
  const relationAlumnoId = Number(alumnoId)
  const relationParentesco = normalizeNullable(parentesco)

  if (!Number.isInteger(relationAlumnoId) || relationAlumnoId <= 0) {
    throw makeHttpError(400, 'alumnoId invalido.')
  }
  if (!relationParentesco) {
    throw makeHttpError(400, 'parentesco es obligatorio.')
  }

  const relationOficio = normalizeNullable(oficio)
  const relationNivelEstudios = normalizeNullable(nivelEstudios)
  const relationObservaciones = normalizeNullable(observaciones)

  assertMaxLength(relationParentesco, 'parentesco', MAX_LENGTHS.parentesco)
  assertMaxLength(relationOficio, 'oficio', MAX_LENGTHS.oficio)
  assertMaxLength(relationNivelEstudios, 'nivelEstudios', MAX_LENGTHS.nivelEstudios)
  assertMaxLength(relationObservaciones, 'observaciones', MAX_LENGTHS.observaciones)

  const contactoEmergencia = Boolean(esContactoEmergencia)
  const prioridad = contactoEmergencia
    ? Number.isInteger(Number(prioridadEmergencia))
      ? Number(prioridadEmergencia)
      : null
    : null

  if (contactoEmergencia && (!prioridad || prioridad < 1)) {
    throw makeHttpError(400, 'prioridadEmergencia debe ser entero >= 1 cuando es contacto de emergencia.')
  }

  const apoderadoResult = await query(
    'SELECT id, id_persona FROM apoderados WHERE id = $1 AND activo = TRUE',
    [apoderadoId],
  )
  const apoderado = apoderadoResult.rows[0]

  if (!apoderado) {
    throw makeHttpError(404, 'Apoderado no encontrado.')
  }

  const alumnoResult = await query('SELECT id FROM alumnos WHERE id = $1 AND activo = TRUE', [relationAlumnoId])
  if (!alumnoResult.rows[0]) {
    throw makeHttpError(404, 'Alumno no encontrado.')
  }

  try {
    const insertResult = await query(
      `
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
        ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11)
        RETURNING id
      `,
      [
        relationAlumnoId,
        apoderado.id_persona,
        relationParentesco,
        Boolean(esApoderado),
        Boolean(esApoderadoPrincipal),
        contactoEmergencia,
        prioridad,
        Boolean(viveConAlumno),
        relationOficio,
        relationNivelEstudios,
        relationObservaciones,
      ],
    )

    await saveAudit({
      eventType: 'APODERADO_LINKED_TO_ALUMNO',
      result: 'SUCCESS',
      entityType: 'alumno_contactos',
      entityId: insertResult.rows[0].id,
      description: 'Apoderado vinculado a alumno',
      ipAddress,
      userAgent,
      metadata: {
        apoderadoId,
        personaId: apoderado.id_persona,
        alumnoId: relationAlumnoId,
      },
    })

    return {
      alumnoContactoId: insertResult.rows[0].id,
      apoderadoId,
      alumnoId: relationAlumnoId,
    }
  } catch (error) {
    if (error?.code === '23505') {
      if (error?.constraint === 'uq_alumno_contactos_par') {
        throw makeHttpError(409, 'Este apoderado ya esta vinculado a ese alumno.')
      }
      if (error?.constraint === 'uq_alumno_contactos_principal_unico') {
        throw makeHttpError(409, 'El alumno ya tiene un apoderado principal.')
      }
      if (error?.constraint === 'uq_alumno_contactos_prioridad_emergencia') {
        throw makeHttpError(409, 'La prioridad de emergencia ya esta en uso para ese alumno.')
      }
    }

    if (error?.code === '23514') {
      throw makeHttpError(400, 'No se pudo guardar la relacion por una validacion de negocio.')
    }

    throw makeHttpError(error.status || 500, error.message || 'No se pudo vincular el apoderado con el alumno.')
  }
}

export async function listApoderadoAlumnoLinks({ apoderadoId }) {
  const targetId = Number(apoderadoId)
  if (!Number.isInteger(targetId) || targetId <= 0) {
    throw makeHttpError(400, 'apoderadoId invalido.')
  }

  const apoderadoResult = await query('SELECT id_persona FROM apoderados WHERE id = $1', [targetId])
  const apoderado = apoderadoResult.rows[0]
  if (!apoderado) {
    throw makeHttpError(404, 'Apoderado no encontrado.')
  }

  const result = await query(
    `
      SELECT
        ac.id,
        ac.id_alumno,
        ac.parentesco,
        ac.es_apoderado,
        ac.es_apoderado_principal,
        ac.es_contacto_emergencia,
        ac.prioridad_emergencia,
        ac.vive_con_alumno,
        ac.oficio,
        ac.nivel_estudios,
        ac.observaciones,
        ac.created_at,
        p.nombres,
        p.apellido_paterno,
        p.apellido_materno,
        p.rut
      FROM alumno_contactos ac
      JOIN alumnos a ON a.id = ac.id_alumno
      JOIN personas p ON p.id = a.id_persona
      WHERE ac.id_persona = $1
      ORDER BY p.apellido_paterno ASC, p.nombres ASC
    `,
    [apoderado.id_persona],
  )

  return result.rows.map((row) => ({
    id: row.id,
    alumno_id: row.id_alumno,
    alumno_nombre: [row.nombres, row.apellido_paterno, row.apellido_materno].filter(Boolean).join(' '),
    alumno_rut: row.rut,
    parentesco: row.parentesco,
    es_apoderado: row.es_apoderado,
    es_apoderado_principal: row.es_apoderado_principal,
    es_contacto_emergencia: row.es_contacto_emergencia,
    prioridad_emergencia: row.prioridad_emergencia,
    vive_con_alumno: row.vive_con_alumno,
    oficio: row.oficio,
    nivel_estudios: row.nivel_estudios,
    observaciones: row.observaciones,
    created_at: row.created_at,
  }))
}
