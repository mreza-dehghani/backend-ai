import { Router } from 'express'
import authRouter from './auth'
import agentRouter from './agent'

const router = Router()

router.use('/auth', authRouter)
router.use('/agents', agentRouter)

export default router
