import { Router } from 'express'
import {
  closeMatriculaController,
  createMatriculaController,
  getMatriculaOptionsController,
  listMatriculasByAlumnoController,
  listMatriculasController,
} from '../controllers/matriculas.controller.js'

const matriculasRouter = Router()

matriculasRouter.get('/', listMatriculasController)
matriculasRouter.get('/options', getMatriculaOptionsController)
matriculasRouter.get('/alumno/:alumnoId', listMatriculasByAlumnoController)
matriculasRouter.post('/', createMatriculaController)
matriculasRouter.post('/:id/cerrar', closeMatriculaController)

export default matriculasRouter
