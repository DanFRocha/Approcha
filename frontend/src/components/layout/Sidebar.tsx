import { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAccountStore } from '../../store/accountStore';
import { Avatar } from '../ui/Avatar';
import { StatusBadge } from '../ui/Badge';
import { AddAccountModal } from '../accounts/AddAccountModal';
import { Account } from '@approcha/shared';
import clsx from 'clsx';

export function Sidebar() {
  const { accounts, activeAccountId, setActiveAccountId } = useAccountStore();
  const [showAddModal, setShowAddModal] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();

  function handleSelectAccount(account: Account) {
    setActiveAccountId(account.id);
    navigate(`/contacts/${account.id}`);
  }

  function handleChatClick(account: Account) {
    setActiveAccountId(account.id);
    navigate('/');
  }

  return (
    <aside className="w-64 bg-white border-r border-gray-200 flex flex-col h-full shadow-sm">
      {/* Header */}
      <div className="px-4 py-4 border-b border-gray-100 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 bg-green-500 rounded-lg flex items-center justify-center">
            <svg className="w-5 h-5 text-white" fill="currentColor" viewBox="0 0 24 24">
              <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/>
            </svg>
          </div>
          <span className="font-bold text-gray-900 text-lg">Approcha</span>
        </div>
        <button
          onClick={() => setShowAddModal(true)}
          className="w-7 h-7 flex items-center justify-center rounded-full bg-green-50 hover:bg-green-100 text-green-700 transition-colors"
          title="Adicionar conta"
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
          </svg>
        </button>
      </div>

      {/* Account list */}
      <div className="flex-1 overflow-y-auto scrollbar-thin py-2">
        {accounts.length === 0 ? (
          <div className="px-4 py-8 text-center">
            <p className="text-sm text-gray-400 mb-3">Nenhuma conta adicionada</p>
            <button
              onClick={() => setShowAddModal(true)}
              className="text-sm text-green-600 hover:text-green-700 font-medium"
            >
              + Adicionar conta
            </button>
          </div>
        ) : (
          accounts.map((account) => {
            const isActive = account.id === activeAccountId;
            return (
              <div
                key={account.id}
                className={clsx(
                  'mx-2 mb-1 rounded-xl p-3 cursor-pointer transition-colors group',
                  isActive ? 'bg-green-50 border border-green-200' : 'hover:bg-gray-50'
                )}
                onClick={() => handleChatClick(account)}
              >
                <div className="flex items-center gap-3">
                  <Avatar name={account.name} avatarUrl={account.avatar_url} size="md" />
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-semibold text-gray-900 truncate">{account.name}</p>
                    {account.phone && (
                      <p className="text-xs text-gray-400 truncate">{account.phone}</p>
                    )}
                    <StatusBadge status={account.status} className="mt-1" />
                  </div>
                </div>

                {/* Actions */}
                <div className="flex gap-1 mt-2 opacity-0 group-hover:opacity-100 transition-opacity">
                  <button
                    onClick={(e) => { e.stopPropagation(); handleSelectAccount(account); }}
                    className="text-xs text-gray-500 hover:text-gray-700 px-2 py-1 rounded hover:bg-gray-100"
                    title="Ver contatos"
                  >
                    Contatos
                  </button>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Footer */}
      <div className="px-4 py-3 border-t border-gray-100">
        <p className="text-xs text-gray-400 text-center">
          {accounts.length} conta{accounts.length !== 1 ? 's' : ''}
        </p>
      </div>

      {showAddModal && <AddAccountModal onClose={() => setShowAddModal(false)} />}
    </aside>
  );
}
