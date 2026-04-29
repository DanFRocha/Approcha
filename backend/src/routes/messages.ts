import { Router, Request, Response } from 'express';
import { MessageService } from '../services/MessageService';
import { SessionManager } from '../whatsapp/SessionManager';
import { z } from 'zod';

export function createMessagesRouter(sessionManager: SessionManager): Router {
  const router = Router({ mergeParams: true });
  const service = new MessageService();

  router.get('/', (req: Request, res: Response) => {
    const limit = parseInt(req.query.limit as string || '50', 10);
    const before = req.query.before ? parseInt(req.query.before as string, 10) : undefined;
    const messages = service.getMessages(
      req.params.accountId,
      decodeURIComponent(req.params.jid),
      limit,
      before
    );
    res.json(messages.reverse());
  });

  router.post('/', async (req: Request, res: Response) => {
    const { text } = z.object({ text: z.string().min(1) }).parse(req.body);
    const jid = decodeURIComponent(req.params.jid);
    const msgId = await sessionManager.sendTextMessage(req.params.accountId, jid, text);
    res.status(201).json({ id: msgId });
  });

  return router;
}
