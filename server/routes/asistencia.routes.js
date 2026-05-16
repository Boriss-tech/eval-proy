import { Router } from 'express'
import {
  listAlumnosAsistenciaController,
  listAsignaturasCursoAsistenciaController,
  listCursosAsistenciaController,
  saveAsistenciaLoteController,
} from '../controllers/asistencia.controller.js'

const asistenciaRouter = Router()

asistenciaRouter.get('/cursos', listCursosAsistenciaController)
asistenciaRouter.get('/cursos/:cursoId/asignaturas', listAsignaturasCursoAsistenciaController)
asistenciaRouter.get('/cursos/:cursoId/asignaturas/:cursoAsignaturaId/alumnos', listAlumnosAsistenciaController)
asistenciaRouter.post('/lote', saveAsistenciaLoteController)

export default asistenciaRouter
