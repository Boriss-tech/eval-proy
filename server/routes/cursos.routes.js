import { Router } from 'express'
import {
  addCursoAsignaturaController,
  createCursoController,
  listCursoAsignaturasController,
  listCursosController,
  listDiasSemanaController,
  listNivelesPermitidosController,
  removeCursoAsignaturaController,
  updateCursoController,
} from '../controllers/cursos.controller.js'

const cursosRouter = Router()

cursosRouter.get('/niveles', listNivelesPermitidosController)
cursosRouter.get('/dias', listDiasSemanaController)
cursosRouter.get('/', listCursosController)
cursosRouter.post('/', createCursoController)
cursosRouter.put('/:id', updateCursoController)

cursosRouter.get('/:id/asignaturas', listCursoAsignaturasController)
cursosRouter.post('/:id/asignaturas', addCursoAsignaturaController)
cursosRouter.delete('/:id/asignaturas/:cursoAsignaturaId', removeCursoAsignaturaController)

export default cursosRouter
