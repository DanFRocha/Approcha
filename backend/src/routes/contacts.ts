import { Router, Request, Response } from 'express';
import { ContactService } from '../services/ContactService';
import { z } from 'zod';

export function createContactsRouter(): Router {
  const router = Router({ mergeParams: true });
  const service = new ContactService();

  const contactSchema = z.object({
    jid: z.string().min(1),
    name: z.string().optional().nullable(),
    phone: z.string().optional().nullable(),
    notes: z.string().optional().nullable(),
    avatar_url: z.string().optional().nullable(),
  });

  router.get('/', (req: Request, res: Response) => {
    res.json(service.list(req.params.accountId));
  });

  router.post('/', (req: Request, res: Response) => {
    const data = contactSchema.parse(req.body);
    const contact = service.create(req.params.accountId, {
      jid: data.jid,
      name: data.name || null,
      phone: data.phone || null,
      avatar_url: data.avatar_url || null,
      notes: data.notes || null,
    });
    res.status(201).json(contact);
  });

  router.put('/:contactId', (req: Request, res: Response) => {
    const data = z.object({
      name: z.string().optional(),
      phone: z.string().optional(),
      notes: z.string().optional(),
    }).parse(req.body);
    const contact = service.update(req.params.contactId, data);
    if (!contact) return res.status(404).json({ error: 'Contact not found' });
    res.json(contact);
  });

  router.delete('/:contactId', (req: Request, res: Response) => {
    service.delete(req.params.contactId);
    res.status(204).end();
  });

  return router;
}
