import { Router } from 'express'
import { healthController, healthMailController } from '../controllers/health.controller.js'

const healthRouter = Router()

healthRouter.get('/', healthController)
healthRouter.get('/mail', healthMailController)

export default healthRouter
