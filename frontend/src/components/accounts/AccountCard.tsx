import { useState } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import { Account } from '@approcha/shared';
import { Avatar } from '../ui/Avatar';
import { StatusBadge } from '../ui/Badge';
import { accountsApi } from '../../api/accounts';
import { useAccountStore } from '../../store/accountStore';
import { useUIStore } from '../../store/uiStore';
import clsx from 'clsx';

interface Props {
  account: Account;
}

export function AccountCard({ account }: Props) {
  const [menuOpen, setMenuOpen] = useState(false);
  const queryClient = useQueryClient();
  const navigate = useNavigate();
  const { setActiveAccountId } = useAccountStore();
  const { openQrDialog } = useUIStore();

  const connectMutation = useMutation({
    mutationFn: async () => {
      await accountsApi.connect(account.id);
      openQrDialog(account.id);
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['accounts'] }),
  });

  const disconnectMutation = useMutation({
    mutationFn: () => accountsApi.disconnect(account.id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['accounts'] }),
  });

  const logoutMutation = useMutation({
    mutationFn: () => accountsApi.logout(account.id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['accounts'] }),
  });

  const deleteMutation = useMutation({
    mutationFn: () => accountsApi.delete(account.id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['accounts'] }),
  });

  function handleOpenChat() {
    setActiveAccountId(account.id);
    navigate('/');
  }

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-5 hover:shadow-md transition-shadow relative">
      {/* Menu button */}
      <div className="absolute top-4 right-4">
        <button
          onClick={() => setMenuOpen(!menuOpen)}
          className="w-8 h-8 flex items-center justify-center rounded-full hover:bg-gray-100 text-gray-400 hover:text-gray-600 transition-colors"
        >
          <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
            <circle cx="12" cy="5" r="1.5" /><circle cx="12" cy="12" r="1.5" /><circle cx="12" cy="19" r="1.5" />
          </svg>
        </button>
        {menuOpen && (
          <>
            <div className="fixed inset-0 z-10" onClick={() => setMenuOpen(false)} />
            <div className="absolute right-0 top-9 z-20 bg-white border border-gray-100 rounded-xl shadow-lg py-1 w-44">
              {account.status === 'connected' ? (
                <>
                  <button
                    onClick={() => { setMenuOpen(false); disconnectMutation.mutate(); }}
                    className="w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-50"
                  >
                    Desconectar
                  </button>
                  <button
                    onClick={() => { setMenuOpen(false); logoutMutation.mutate(); }}
                    className="w-full text-left px-4 py-2 text-sm text-orange-600 hover:bg-orange-50"
                  >
                    Sair da conta
                  </button>
                </>
              ) : (
                <button
                  onClick={() => { setMenuOpen(false); connectMutation.mutate(); }}
                  className="w-full text-left px-4 py-2 text-sm text-green-700 hover:bg-green-50"
                >
                  Conectar
                </button>
              )}
              <hr className="my-1 border-gray-100" />
              <button
                onClick={() => { setMenuOpen(false); if (confirm('Excluir esta conta?')) deleteMutation.mutate(); }}
                className="w-full text-left px-4 py-2 text-sm text-red-600 hover:bg-red-50"
              >
                Excluir
              </button>
            </div>
          </>
        )}
      </div>

      {/* Avatar + info */}
      <div className="flex items-center gap-4 mb-4">
        <Avatar name={account.name} avatarUrl={account.avatar_url} size="lg" />
        <div className="min-w-0">
          <h3 className="font-semibold text-gray-900 truncate">{account.name}</h3>
          {account.phone && (
            <p className="text-sm text-gray-500 truncate">{account.phone}</p>
          )}
          <StatusBadge status={account.status} className="mt-1" />
        </div>
      </div>

      {/* Actions */}
      <div className="flex gap-2">
        {account.status === 'connected' ? (
          <button
            onClick={handleOpenChat}
            className="flex-1 py-2 px-3 bg-green-600 text-white rounded-xl text-sm font-medium hover:bg-green-700 transition-colors"
          >
            Abrir conversas
          </button>
        ) : account.status === 'disconnected' || account.status === 'banned' ? (
          <button
            onClick={() => connectMutation.mutate()}
            disabled={connectMutation.isPending}
            className="flex-1 py-2 px-3 border border-green-600 text-green-700 rounded-xl text-sm font-medium hover:bg-green-50 disabled:opacity-50 transition-colors"
          >
            {connectMutation.isPending ? 'Conectando...' : 'Conectar'}
          </button>
        ) : (
          <div className={clsx(
            'flex-1 py-2 px-3 rounded-xl text-sm font-medium text-center',
            account.status === 'qr_pending' ? 'bg-blue-50 text-blue-700' : 'bg-yellow-50 text-yellow-700'
          )}>
            {account.status === 'qr_pending' ? 'Aguardando QR scan...' : 'Conectando...'}
          </div>
        )}
      </div>
    </div>
  );
}
