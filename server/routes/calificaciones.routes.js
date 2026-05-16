import { Router } from 'express'
import * as calificacionesController from '../controllers/calificaciones.controller.js'

const router = Router()

router.get('/cursos', calificacionesController.getCursos)
router.get('/cursos/:cursoId/asignaturas', calificacionesController.getAsignaturas)
router.get('/alumnos', calificacionesController.getAlumnos)
router.post('/lote', calificacionesController.saveCalificaciones)

export default router
