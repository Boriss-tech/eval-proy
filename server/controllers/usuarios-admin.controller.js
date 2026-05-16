import {
  backfillDocenteUsers,
  listAdminUsers,
  listRoles,
  updateUserPassword,
  updateUserRole,
  updateUserStatus,
} from '../services/usuarios-admin.service.js'

export async function listAdminUsersController(req, res) {
  const page = Number(req.query.page || 1)
  const limit = Number(req.query.limit || 10)

  try {
    const result = await listAdminUsers({ page, limit })
    return res.json(result)
  } catch {
    return res.status(500).json({ message: 'No se pudo obtener listado de usuarios.' })
  }
}

export async function listRolesController(_req, res) {
  try {
    const data = await listRoles()
    return res.json({ data })
  } catch {
    return res.status(500).json({ message: 'No se pudo obtener listado de roles.' })
  }
}

export async function updateUserRoleController(req, res) {
  try {
    const data = await updateUserRole({ userId: req.params.id, roleCode: req.body?.roleCode })
    return res.json({ message: 'Rol actualizado correctamente.', data })
  } catch (error) {
    return res.status(error.status || 500).json({ message: error.message || 'No se pudo actualizar rol.' })
  }
}

export async function updateUserPasswordController(req, res) {
  try {
    const data = await updateUserPassword({ userId: req.params.id, newPassword: req.body?.newPassword })
    return res.json({ message: 'Contrasena actualizada correctamente.', data })
  } catch (error) {
    return res
      .status(error.status || 500)
      .json({ message: error.message || 'No se pudo actualizar contrasena.' })
  }
}

export async function updateUserStatusController(req, res) {
  try {
    const data = await updateUserStatus({
      userId: req.params.id,
      activo: req.body?.activo,
      actorUserId: req.body?.actorUserId,
    })
    return res.json({ message: 'Estado de usuario actualizado correctamente.', data })
  } catch (error) {
    return res.status(error.status || 500).json({ message: error.message || 'No se pudo actualizar estado.' })
  }
}

export async function backfillDocenteUsersController(_req, res) {
  try {
    const data = await backfillDocenteUsers()
    return res.json({ message: 'Sincronizacion de docentes completada.', data })
  } catch (error) {
    return res.status(error.status || 500).json({ message: error.message || 'No se pudo sincronizar docentes.' })
  }
}
