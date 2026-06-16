import { Router } from 'express'
import { chat, agents, conversations } from '../controllers/agentController'
import { authenticate } from '../middleware/auth'

const router = Router()

router.post('/chat', authenticate, chat)
router.get('/agents', authenticate, agents)
router.get('/conversations', authenticate, conversations)

export default router
