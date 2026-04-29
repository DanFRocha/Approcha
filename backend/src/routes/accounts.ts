import { Router, Request, Response } from 'express';
import { AccountService } from '../services/AccountService';
import { SessionManager } from '../whatsapp/SessionManager';
import { z } from 'zod';

export function createAccountsRouter(sessionManager: SessionManager): Router {
  const router = Router();
  const service = new AccountService();

  router.get('/', (_req: Request, res: Response) => {
    res.json(service.list());
  });

  router.post('/', (req: Request, res: Response) => {
    const { name } = z.object({ name: z.string().min(1) }).parse(req.body);
    const account = service.create(name);
    res.status(201).json(account);
  });

  router.get('/:id', (req: Request, res: Response) => {
    const account = service.findById(req.params.id);
    if (!account) return res.status(404).json({ error: 'Account not found' });
    res.json(account);
  });

  router.put('/:id', (req: Request, res: Response) => {
    const { name } = z.object({ name: z.string().min(1) }).parse(req.body);
    const account = service.update(req.params.id, name);
    if (!account) return res.status(404).json({ error: 'Account not found' });
    res.json(account);
  });

  router.delete('/:id', async (req: Request, res: Response) => {
    await sessionManager.stopSession(req.params.id);
    service.delete(req.params.id);
    res.status(204).end();
  });

  router.post('/:id/connect', async (req: Request, res: Response) => {
    const account = service.findById(req.params.id);
    if (!account) return res.status(404).json({ error: 'Account not found' });
    sessionManager.startSession(req.params.id).catch(console.error);
    res.json({ message: 'Connecting...' });
  });

  router.post('/:id/disconnect', async (req: Request, res: Response) => {
    await sessionManager.stopSession(req.params.id);
    res.json({ message: 'Disconnected' });
  });

  router.post('/:id/logout', async (req: Request, res: Response) => {
    await sessionManager.logoutSession(req.params.id);
    res.json({ message: 'Logged out' });
  });

  return router;
}
