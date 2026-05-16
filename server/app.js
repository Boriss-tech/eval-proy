import express from 'express'
import cors from 'cors'
import authRouter from './routes/auth.routes.js'
import healthRouter from './routes/health.routes.js'
import auditoriaRouter from './routes/auditoria.routes.js'
import adminRouter from './routes/admin.routes.js'
import alumnosRouter from './routes/alumnos.routes.js'
import apoderadosRouter from './routes/apoderados.routes.js'
import cursosRouter from './routes/cursos.routes.js'
import asignaturasRouter from './routes/asignaturas.routes.js'
import docentesRouter from './routes/docentes.routes.js'
import asistenciaRouter from './routes/asistencia.routes.js'
import matriculasRouter from './routes/matriculas.routes.js'
import calificacionesRouter from './routes/calificaciones.routes.js'

const app = express()

app.use(cors({ origin: process.env.CORS_ORIGIN || 'http://localhost:5173' }))
app.use(express.json())

app.use('/api/health', healthRouter)
app.use('/api/auth', authRouter)
app.use('/api/auditoria', auditoriaRouter)
app.use('/api/admin', adminRouter)
app.use('/api/alumnos', alumnosRouter)
app.use('/api/apoderados', apoderadosRouter)
app.use('/api/cursos', cursosRouter)
app.use('/api/asignaturas', asignaturasRouter)
app.use('/api/docentes', docentesRouter)
app.use('/api/asistencia', asistenciaRouter)
app.use('/api/matriculas', matriculasRouter)
app.use('/api/calificaciones', calificacionesRouter)

export default app
