import { useNavigate } from 'react-router-dom';
import { Conversation } from '@approcha/shared';
import { Avatar } from '../ui/Avatar';
import { displayName } from '../../utils/jid';
import { formatConversationTime } from '../../utils/time';
import { useConversationStore } from '../../store/conversationStore';
import clsx from 'clsx';

interface Props {
  conversation: Conversation;
  accountId: string;
  isActive: boolean;
}

export function ConversationItem({ conversation, accountId, isActive }: Props) {
  const navigate = useNavigate();
  const { setActiveJid } = useConversationStore();

  function handleClick() {
    setActiveJid(conversation.id);
    navigate(`/chat/${accountId}/${encodeURIComponent(conversation.id)}`);
  }

  const name = displayName(conversation.name, conversation.id);

  return (
    <button
      onClick={handleClick}
      className={clsx(
        'w-full flex items-center gap-3 px-4 py-3 text-left hover:bg-gray-50 transition-colors border-b border-gray-50',
        isActive && 'bg-green-50 hover:bg-green-50'
      )}
    >
      <div className="relative flex-shrink-0">
        <Avatar name={name} avatarUrl={conversation.avatar_url} size="md" />
        {conversation.is_group && (
          <span className="absolute -bottom-0.5 -right-0.5 w-4 h-4 bg-gray-500 rounded-full flex items-center justify-center">
            <svg className="w-2.5 h-2.5 text-white" fill="currentColor" viewBox="0 0 24 24">
              <path d="M16 11c1.66 0 2.99-1.34 2.99-3S17.66 5 16 5c-1.66 0-3 1.34-3 3s1.34 3 3 3zm-8 0c1.66 0 2.99-1.34 2.99-3S9.66 5 8 5C6.34 5 5 6.34 5 8s1.34 3 3 3zm0 2c-2.33 0-7 1.17-7 3.5V19h14v-2.5c0-2.33-4.67-3.5-7-3.5zm8 0c-.29 0-.62.02-.97.05 1.16.84 1.97 1.97 1.97 3.45V19h6v-2.5c0-2.33-4.67-3.5-7-3.5z"/>
            </svg>
          </span>
        )}
      </div>

      <div className="flex-1 min-w-0">
        <div className="flex items-center justify-between mb-0.5">
          <span className="text-sm font-semibold text-gray-900 truncate pr-2">{name}</span>
          <span className="text-xs text-gray-400 flex-shrink-0">
            {formatConversationTime(conversation.last_message_at)}
          </span>
        </div>
        <div className="flex items-center justify-between">
          <p className="text-xs text-gray-500 truncate pr-2">
            {conversation.last_message_body || 'Sem mensagens'}
          </p>
          {conversation.unread_count > 0 && (
            <span className="flex-shrink-0 w-5 h-5 bg-green-500 text-white text-xs font-bold rounded-full flex items-center justify-center">
              {conversation.unread_count > 99 ? '99+' : conversation.unread_count}
            </span>
          )}
        </div>
      </div>
    </button>
  );
}
