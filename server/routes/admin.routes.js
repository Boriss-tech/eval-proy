import { Router } from 'express'
import {
  getConfigByKeyController,
  getSystemTimeController,
  listConfigController,
  listTimezonesController,
  upsertConfigController,
} from '../controllers/admin.controller.js'
import { requireAdminApiKey } from '../middleware/admin-auth.js'

const adminRouter = Router()

adminRouter.use(requireAdminApiKey)

adminRouter.get('/config', listConfigController)
adminRouter.get('/config/:key', getConfigByKeyController)
adminRouter.put('/config/:key', upsertConfigController)
adminRouter.get('/timezones', listTimezonesController)
adminRouter.get('/system-time', getSystemTimeController)

export default adminRouter
