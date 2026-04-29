import { Message } from '@approcha/shared';
import { formatMessageTime } from '../../utils/time';
import clsx from 'clsx';

interface Props {
  message: Message;
}

const statusIcons: Record<string, string> = {
  pending: '🕐',
  sent: '✓',
  delivered: '✓✓',
  read: '✓✓',
  failed: '✗',
};

export function MessageBubble({ message }: Props) {
  const isMe = Boolean(message.is_from_me);

  return (
    <div className={clsx('flex mb-1', isMe ? 'justify-end' : 'justify-start')}>
      <div
        className={clsx(
          'max-w-[70%] px-3 py-2 rounded-2xl shadow-sm',
          isMe
            ? 'bg-whatsapp-light rounded-br-sm'
            : 'bg-white rounded-bl-sm'
        )}
      >
        {message.media_type === 'image' && message.media_url && (
          <img
            src={message.media_url}
            alt="imagem"
            className="rounded-lg max-w-full mb-1"
          />
        )}
        {message.media_type && message.media_type !== 'image' && (
          <div className="flex items-center gap-2 py-1 mb-1 text-gray-600">
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.172 7l-6.586 6.586a2 2 0 102.828 2.828l6.414-6.586a4 4 0 00-5.656-5.656l-6.415 6.585a6 6 0 108.486 8.486L20.5 13" />
            </svg>
            <span className="text-sm">{message.media_type}</span>
          </div>
        )}
        {message.body && (
          <p className="text-sm text-gray-800 whitespace-pre-wrap break-words leading-relaxed">
            {message.body}
          </p>
        )}
        <div className={clsx('flex items-center gap-1 mt-1', isMe ? 'justify-end' : 'justify-start')}>
          <span className="text-[10px] text-gray-400">
            {formatMessageTime(message.timestamp)}
          </span>
          {isMe && (
            <span className={clsx(
              'text-[10px]',
              message.status === 'read' ? 'text-blue-500' : 'text-gray-400'
            )}>
              {statusIcons[message.status] || '✓'}
            </span>
          )}
        </div>
      </div>
    </div>
  );
}
