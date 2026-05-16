import { Router } from 'express'
import {
  createAlumnoController,
  listAlumnoOptionsController,
  listAlumnosController,
} from '../controllers/alumnos.controller.js'

const alumnosRouter = Router()

alumnosRouter.get('/', listAlumnosController)
alumnosRouter.get('/options', listAlumnoOptionsController)
alumnosRouter.post('/', createAlumnoController)

export default alumnosRouter
