import { Router, Request, Response } from 'express';
import { ConversationService } from '../services/ConversationService';

export function createConversationsRouter(): Router {
  const router = Router({ mergeParams: true });
  const service = new ConversationService();

  router.get('/', (req: Request, res: Response) => {
    res.json(service.list(req.params.accountId));
  });

  router.get('/:jid', (req: Request, res: Response) => {
    const conv = service.findById(req.params.accountId, decodeURIComponent(req.params.jid));
    if (!conv) return res.status(404).json({ error: 'Conversation not found' });
    res.json(conv);
  });

  router.post('/:jid/read', (req: Request, res: Response) => {
    service.markRead(req.params.accountId, decodeURIComponent(req.params.jid));
    res.json({ message: 'Marked as read' });
  });

  return router;
}
