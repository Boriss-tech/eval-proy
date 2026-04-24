import { Router } from 'express'
import { listAuditoriaController } from '../controllers/auditoria.controller.js'

const auditoriaRouter = Router()

auditoriaRouter.get('/', listAuditoriaController)

export default auditoriaRouter
