import { useEffect } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useParams } from 'react-router-dom';
import { conversationsApi } from '../../api/conversations';
import { useConversationStore } from '../../store/conversationStore';
import { ConversationItem } from './ConversationItem';
import { ConversationSearch } from './ConversationSearch';
import { Spinner } from '../ui/Spinner';

export function ConversationList() {
  const { accountId } = useParams<{ accountId: string }>();
  const { conversations, activeJid, searchQuery, setConversations } = useConversationStore();

  const { data, isLoading } = useQuery({
    queryKey: ['conversations', accountId],
    queryFn: () => conversationsApi.list(accountId!),
    enabled: !!accountId,
    refetchInterval: 15_000,
  });

  useEffect(() => {
    if (data && accountId) setConversations(accountId, data);
  }, [data, accountId]);

  const list = (accountId ? conversations[accountId] : []) || [];
  const filtered = searchQuery
    ? list.filter((c) =>
        (c.name || c.id).toLowerCase().includes(searchQuery.toLowerCase())
      )
    : list;

  return (
    <div className="w-80 bg-white border-r border-gray-200 flex flex-col h-full">
      <div className="px-4 py-3 border-b border-gray-100">
        <h2 className="font-semibold text-gray-900">Conversas</h2>
      </div>

      <ConversationSearch />

      <div className="flex-1 overflow-y-auto scrollbar-thin">
        {isLoading ? (
          <div className="flex justify-center py-12">
            <Spinner className="text-green-500" />
          </div>
        ) : filtered.length === 0 ? (
          <div className="text-center py-12 px-4">
            <p className="text-sm text-gray-400">
              {searchQuery ? 'Nenhuma conversa encontrada' : 'Nenhuma conversa ainda'}
            </p>
          </div>
        ) : (
          filtered.map((conv) => (
            <ConversationItem
              key={conv.id}
              conversation={conv}
              accountId={accountId!}
              isActive={conv.id === activeJid}
            />
          ))
        )}
      </div>
    </div>
  );
}
