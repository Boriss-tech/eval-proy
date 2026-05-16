import { Router } from 'express'
import {
  getConfigByKeyController,
  getSystemTimeController,
  listConfigController,
  listTimezonesController,
  upsertConfigController,
} from '../controllers/admin.controller.js'
import {
  backfillDocenteUsersController,
  listAdminUsersController,
  listRolesController,
  updateUserPasswordController,
  updateUserRoleController,
  updateUserStatusController,
} from '../controllers/usuarios-admin.controller.js'
import { requireAdminApiKey } from '../middleware/admin-auth.js'

const adminRouter = Router()

adminRouter.use(requireAdminApiKey)

adminRouter.get('/config', listConfigController)
adminRouter.get('/config/:key', getConfigByKeyController)
adminRouter.put('/config/:key', upsertConfigController)
adminRouter.get('/timezones', listTimezonesController)
adminRouter.get('/system-time', getSystemTimeController)
adminRouter.get('/usuarios', listAdminUsersController)
adminRouter.get('/roles', listRolesController)
adminRouter.put('/usuarios/:id/rol', updateUserRoleController)
adminRouter.put('/usuarios/:id/password', updateUserPasswordController)
adminRouter.put('/usuarios/:id/estado', updateUserStatusController)
adminRouter.post('/usuarios/sync-docentes', backfillDocenteUsersController)

export default adminRouter
