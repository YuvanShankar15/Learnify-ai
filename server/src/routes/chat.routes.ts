import { Router } from 'express';
import { startConversation, getConversations, getMessages, sendMessage } from '../controllers/chat.controller';
import { requireAuth } from '../middleware/auth.middleware';

const router = Router();

router.post('/', requireAuth, startConversation);
router.get('/', requireAuth, getConversations);
router.get('/:conversationId/messages', requireAuth, getMessages);
router.post('/:conversationId/messages', requireAuth, sendMessage);

export default router;
