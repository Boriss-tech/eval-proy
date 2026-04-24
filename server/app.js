import express from 'express'
import cors from 'cors'
import authRouter from './routes/auth.routes.js'
import healthRouter from './routes/health.routes.js'
import auditoriaRouter from './routes/auditoria.routes.js'

const app = express()

app.use(cors({ origin: process.env.CORS_ORIGIN || 'http://localhost:5173' }))
app.use(express.json())

app.use('/api/health', healthRouter)
app.use('/api/auth', authRouter)
app.use('/api/auditoria', auditoriaRouter)

export default app
