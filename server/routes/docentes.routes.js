import { Router } from 'express'
import * as docentesController from '../controllers/docentes.controller.js'

const router = Router()

router.get('/', docentesController.getAllDocentes)
router.post('/', docentesController.createDocente)
router.get('/opciones', docentesController.getOpciones)
router.get('/mis-cursos/:id_usuario', docentesController.getMisCursos)
router.get('/:id/asignaciones', docentesController.getAsignaciones)
router.post('/:id/asignaciones', docentesController.asignar)
router.delete('/asignaciones/:id_asignacion', docentesController.desasignar)

export default router
