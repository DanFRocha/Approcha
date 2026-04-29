import { useEffect, useRef } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Virtuoso, VirtuosoHandle } from 'react-virtuoso';
import { messagesApi } from '../../api/messages';
import { useMessageStore } from '../../store/messageStore';
import { MessageBubble } from './MessageBubble';
import { Spinner } from '../ui/Spinner';
import { Message } from '@approcha/shared';
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';

interface Props {
  accountId: string;
  jid: string;
}

function dateSeparator(timestamp: number): string {
  return format(new Date(timestamp * 1000), "d 'de' MMMM 'de' yyyy", { locale: ptBR });
}

export function MessageList({ accountId, jid }: Props) {
  const { messages, setMessages } = useMessageStore();
  const virtuosoRef = useRef<VirtuosoHandle>(null);

  const key = `${accountId}:${jid}`;
  const msgList: Message[] = messages[key] || [];

  const { isLoading, data: fetchedMessages } = useQuery({
    queryKey: ['messages', accountId, jid],
    queryFn: () => messagesApi.list(accountId, jid, { limit: 50 }),
    enabled: !!accountId && !!jid,
  });

  useEffect(() => {
    if (fetchedMessages) setMessages(accountId, jid, fetchedMessages);
  }, [fetchedMessages]);

  // Scroll to bottom when new message arrives
  useEffect(() => {
    if (msgList.length > 0) {
      setTimeout(() => virtuosoRef.current?.scrollToIndex({ index: msgList.length - 1, behavior: 'smooth' }), 50);
    }
  }, [msgList.length]);

  if (isLoading) {
    return (
      <div className="flex-1 flex items-center justify-center">
        <Spinner className="text-green-500 w-8 h-8" />
      </div>
    );
  }

  // Build items with date separators
  const items: ({ type: 'separator'; label: string } | { type: 'message'; msg: Message })[] = [];
  let lastDate = '';
  for (const msg of msgList) {
    const dateLabel = dateSeparator(msg.timestamp);
    if (dateLabel !== lastDate) {
      items.push({ type: 'separator', label: dateLabel });
      lastDate = dateLabel;
    }
    items.push({ type: 'message', msg });
  }

  if (items.length === 0) {
    return (
      <div className="flex-1 flex items-center justify-center">
        <p className="text-sm text-gray-400">Nenhuma mensagem ainda. Diga olá!</p>
      </div>
    );
  }

  return (
    <div className="flex-1 overflow-hidden">
      <Virtuoso
        ref={virtuosoRef}
        data={items}
        initialTopMostItemIndex={items.length - 1}
        followOutput="smooth"
        style={{ height: '100%' }}
        className="px-4 py-2"
        itemContent={(_, item) => {
          if (item.type === 'separator') {
            return (
              <div className="flex items-center gap-3 my-3">
                <div className="flex-1 h-px bg-gray-200" />
                <span className="text-xs text-gray-400 bg-gray-100 px-3 py-1 rounded-full">
                  {item.label}
                </span>
                <div className="flex-1 h-px bg-gray-200" />
              </div>
            );
          }
          return <MessageBubble message={item.msg} />;
        }}
      />
    </div>
  );
}
