import { Router } from 'express'
import {
  createAsignaturaController,
  listAsignaturaOptionsController,
  listAsignaturasController,
  updateAsignaturaController,
} from '../controllers/asignaturas.controller.js'

const asignaturasRouter = Router()

asignaturasRouter.get('/', listAsignaturasController)
asignaturasRouter.get('/options', listAsignaturaOptionsController)
asignaturasRouter.post('/', createAsignaturaController)
asignaturasRouter.put('/:id', updateAsignaturaController)

export default asignaturasRouter
