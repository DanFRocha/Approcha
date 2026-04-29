import { Router } from 'express';
import { SessionManager } from '../whatsapp/SessionManager';
import { createAccountsRouter } from './accounts';
import { createConversationsRouter } from './conversations';
import { createMessagesRouter } from './messages';
import { createContactsRouter } from './contacts';

export function createRouter(sessionManager: SessionManager): Router {
  const router = Router();

  router.use('/accounts', createAccountsRouter(sessionManager));
  router.use('/accounts/:accountId/conversations', createConversationsRouter());
  router.use(
    '/accounts/:accountId/conversations/:jid/messages',
    createMessagesRouter(sessionManager)
  );
  router.use('/accounts/:accountId/contacts', createContactsRouter());

  return router;
}
