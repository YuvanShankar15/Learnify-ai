import { Request, Response } from 'express';
import prisma from '../prisma';
import { chatWithAI } from '../services/ai.service';

export const startConversation = async (req: Request, res: Response): Promise<void> => {
  try {
    const userId = (req as any).user.userId;
    const { title } = req.body;

    const conversation = await prisma.conversation.create({
      data: {
        userId,
        title: title || 'New Session'
      }
    });

    res.status(201).json(conversation);
  } catch (error) {
    console.error('Start conversation error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

export const getConversations = async (req: Request, res: Response): Promise<void> => {
  try {
    const userId = (req as any).user.userId;
    const conversations = await prisma.conversation.findMany({
      where: { userId },
      orderBy: { updatedAt: 'desc' }
    });

    res.json(conversations);
  } catch (error) {
    console.error('Get conversations error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

export const getMessages = async (req: Request, res: Response): Promise<void> => {
  try {
    const conversationId = req.params.conversationId as string;
    const messages = await prisma.message.findMany({
      where: { conversationId },
      orderBy: { createdAt: 'asc' }
    });

    res.json(messages);
  } catch (error) {
    console.error('Get messages error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

export const sendMessage = async (req: Request, res: Response): Promise<void> => {
  try {
    const userId = (req as any).user.userId;
    const conversationId = req.params.conversationId as string;
    const { content } = req.body;

    // 1. Get profile for personalization
    const profile = await prisma.profile.findUnique({ where: { userId } });

    // 2. Get past messages in this conversation for history
    const pastMessages = await prisma.message.findMany({
      where: { conversationId },
      orderBy: { createdAt: 'asc' }
    });

    // 3. Save User message to db
    const userMessage = await prisma.message.create({
      data: {
        conversationId,
        role: 'user',
        content
      }
    });

    // 4. Generate response with AI
    const conversationHistory = pastMessages.map(msg => ({
      role: msg.role,
      content: msg.content
    }));

    const aiResponseText = await chatWithAI(profile, conversationHistory, content);

    // 5. Save AI message to db
    const aiMessage = await prisma.message.create({
      data: {
        conversationId,
        role: 'ai',
        content: aiResponseText
      }
    });

    // 6. Update conversation timestamp
    await prisma.conversation.update({
      where: { id: conversationId },
      data: { updatedAt: new Date() }
    });

    res.status(201).json({ userMessage, aiMessage });
  } catch (error) {
    console.error('Send message error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};
