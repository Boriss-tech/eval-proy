import { query } from '../db.js'

export async function getAllDocentes() {
  const result = await query(`
    SELECT d.id, p.nombres, p.apellido_paterno, p.apellido_materno, p.rut, d.activo
    FROM docentes d
    JOIN personas p ON p.id = d.id_persona
    ORDER BY p.apellido_paterno, p.nombres
  `)
  return result.rows
}

export async function getAsignacionesByDocente(id_docente) {
  const result = await query(`
    SELECT 
      dca.id as id_asignacion,
      dca.id_curso_asignatura,
      c.nombre AS curso_nombre,
      a.nombre AS asignatura_nombre
    FROM docente_curso_asignaturas dca
    JOIN curso_asignaturas ca ON ca.id = dca.id_curso_asignatura
    JOIN cursos c ON c.id = ca.id_curso
    JOIN asignaturas a ON a.id = ca.id_asignatura
    WHERE dca.id_docente = $1
    ORDER BY c.anio_academico, c.nivel, c.paralelo, a.nombre
  `, [id_docente])
  return result.rows
}

export async function getOpcionesCursoAsignatura() {
  const result = await query(`
    SELECT 
      ca.id,
      c.nombre AS curso_nombre,
      a.nombre AS asignatura_nombre
    FROM curso_asignaturas ca
    JOIN cursos c ON c.id = ca.id_curso
    JOIN asignaturas a ON a.id = ca.id_asignatura
    WHERE c.activo = true AND a.activo = true
    ORDER BY c.anio_academico, c.nivel, c.paralelo, a.nombre
  `)
  return result.rows
}

export async function asignarCursoAsignatura(id_docente, id_curso_asignatura) {
  const result = await query(`
    INSERT INTO docente_curso_asignaturas (id_docente, id_curso_asignatura)
    VALUES ($1, $2)
    ON CONFLICT ON CONSTRAINT uq_docente_curso_asignaturas_par DO NOTHING
    RETURNING id
  `, [id_docente, id_curso_asignatura])
  return result.rows[0]
}

export async function desasignarCursoAsignatura(id_asignacion) {
  await query(`
    DELETE FROM docente_curso_asignaturas
    WHERE id = $1
  `, [id_asignacion])
  return { success: true }
}

export async function getMisCursos(id_usuario) {
  const result = await query(`
    SELECT c.nombre AS curso_nombre, a.nombre AS asignatura_nombre
    FROM usuarios u
    JOIN docentes d ON d.id_persona = u.id_persona
    JOIN docente_curso_asignaturas dca ON dca.id_docente = d.id
    JOIN curso_asignaturas ca ON ca.id = dca.id_curso_asignatura
    JOIN cursos c ON c.id = ca.id_curso
    JOIN asignaturas a ON a.id = ca.id_asignatura
    WHERE u.id = $1
  `, [id_usuario])
  return result.rows
}
