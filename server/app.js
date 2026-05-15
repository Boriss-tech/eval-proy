import express from 'express'
import cors from 'cors'
import authRouter from './routes/auth.routes.js'
import healthRouter from './routes/health.routes.js'
import auditoriaRouter from './routes/auditoria.routes.js'
import adminRouter from './routes/admin.routes.js'
import docentesRouter from './routes/docentes.routes.js'

const app = express()

app.use(cors({ origin: process.env.CORS_ORIGIN || 'http://localhost:5173' }))
app.use(express.json())

app.use('/api/health', healthRouter)
app.use('/api/auth', authRouter)
app.use('/api/auditoria', auditoriaRouter)
app.use('/api/admin', adminRouter)
app.use('/api/docentes', docentesRouter)

export default app
