import { Router } from 'express'
import {
  createApoderadoController,
  linkApoderadoToAlumnoController,
  listApoderadoAlumnoLinksController,
  listApoderadosController,
} from '../controllers/apoderados.controller.js'

const apoderadosRouter = Router()

apoderadosRouter.get('/', listApoderadosController)
apoderadosRouter.get('/:id/alumnos', listApoderadoAlumnoLinksController)
apoderadosRouter.post('/', createApoderadoController)
apoderadosRouter.post('/:id/vincular-alumno', linkApoderadoToAlumnoController)

export default apoderadosRouter
