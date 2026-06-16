import { Response } from 'express'
import agentRegistry from '../agents'
import prisma from '../db'
import { AuthRequest } from '../middleware/auth'

export const chat = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { message, agent = 'default', conversationId } = req.body

    if (!message) {
      res.status(400).json({ error: 'Message is required' })
      return
    }

    let convId = conversationId
    if (!convId) {
      const conv = await prisma.conversation.create({
        data: { userId: req.user!.id, agent },
      })
      convId = conv.id
    }

    const history = await prisma.message.findMany({
      where: { conversationId: convId },
      orderBy: { createdAt: 'asc' },
    })

    const historyMessages = history.map(m => ({
      role: m.role as 'user' | 'assistant',
      content: m.content,
    }))

    const agentInstance = agentRegistry.get(agent)
    const response = await agentInstance.run(message, { history: historyMessages })

    await prisma.message.createMany({
      data: [
        { conversationId: convId, role: 'user', content: message },
        { conversationId: convId, role: 'assistant', content: response.message || '' },
      ],
    })

    res.json({
      reply: response.message,
      conversationId: convId,
      agent,
      usage: response.usage,
    })
  } catch (err) {
    console.error('Chat error:', err)
    res.status(500).json({ error: 'Internal server error' })
  }
}

export const agents = async (req: AuthRequest, res: Response): Promise<void> => {
  const list = agentRegistry.list()
  res.json({ agents: list })
}

export const conversations = async (req: AuthRequest, res: Response): Promise<void> => {
  const convs = await prisma.conversation.findMany({
    where: { userId: req.user!.id },
    orderBy: { createdAt: 'desc' },
    include: { messages: { take: 1, orderBy: { createdAt: 'desc' } } },
  })
  res.json({ conversations: convs })
}
