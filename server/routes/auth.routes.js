import { Router } from 'express'
import { loginController, verifyMfaController } from '../controllers/auth.controller.js'

const authRouter = Router()

authRouter.post('/login', loginController)
authRouter.post('/mfa/verify', verifyMfaController)

export default authRouter
