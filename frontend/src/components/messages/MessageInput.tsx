import { useState, useRef, KeyboardEvent } from 'react';
import { useMutation } from '@tanstack/react-query';
import { messagesApi } from '../../api/messages';
import { useMessageStore } from '../../store/messageStore';
import clsx from 'clsx';

interface Props {
  accountId: string;
  jid: string;
}

export function MessageInput({ accountId, jid }: Props) {
  const [text, setText] = useState('');
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const { appendMessage } = useMessageStore();

  const sendMutation = useMutation({
    mutationFn: () => messagesApi.send(accountId, jid, text.trim()),
    onSuccess: (result) => {
      const optimistic = {
        id: result.id,
        account_id: accountId,
        conversation_id: jid,
        from_jid: `me@${accountId}`,
        body: text.trim(),
        media_type: null,
        media_url: null,
        is_from_me: true,
        status: 'sent' as const,
        timestamp: Math.floor(Date.now() / 1000),
        created_at: Math.floor(Date.now() / 1000),
      };
      appendMessage(accountId, jid, optimistic);
      setText('');
      textareaRef.current?.focus();
    },
  });

  function handleKeyDown(e: KeyboardEvent<HTMLTextAreaElement>) {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      if (text.trim()) sendMutation.mutate();
    }
  }

  function handleInput() {
    const el = textareaRef.current;
    if (!el) return;
    el.style.height = 'auto';
    el.style.height = `${Math.min(el.scrollHeight, 160)}px`;
  }

  return (
    <div className="px-4 py-3 bg-white border-t border-gray-100 flex items-end gap-3">
      <textarea
        ref={textareaRef}
        value={text}
        onChange={(e) => setText(e.target.value)}
        onKeyDown={handleKeyDown}
        onInput={handleInput}
        placeholder="Digite uma mensagem..."
        rows={1}
        className="flex-1 resize-none rounded-2xl border border-gray-200 px-4 py-2.5 text-sm text-gray-800 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-green-400 focus:border-transparent max-h-40 scrollbar-thin"
      />
      <button
        onClick={() => text.trim() && sendMutation.mutate()}
        disabled={!text.trim() || sendMutation.isPending}
        className={clsx(
          'w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0 transition-colors',
          text.trim()
            ? 'bg-green-500 hover:bg-green-600 text-white'
            : 'bg-gray-100 text-gray-300 cursor-not-allowed'
        )}
      >
        <svg className="w-5 h-5 rotate-45" fill="currentColor" viewBox="0 0 24 24">
          <path d="M2.01 21L23 12 2.01 3 2 10l15 2-15 2z" />
        </svg>
      </button>
    </div>
  );
}
