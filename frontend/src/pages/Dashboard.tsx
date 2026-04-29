import { AccountList } from '../components/accounts/AccountList';
import { useAccountStore } from '../store/accountStore';

export function Dashboard() {
  const accounts = useAccountStore((s) => s.accounts);
  const connected = accounts.filter((a) => a.status === 'connected').length;

  return (
    <div className="h-full overflow-y-auto bg-gray-50">
      <div className="max-w-5xl mx-auto px-6 py-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
          <p className="text-sm text-gray-500 mt-1">
            {accounts.length === 0
              ? 'Adicione sua primeira conta para começar'
              : `${connected} de ${accounts.length} conta${accounts.length !== 1 ? 's' : ''} conectada${connected !== 1 ? 's' : ''}`}
          </p>
        </div>

        {/* Stats */}
        {accounts.length > 0 && (
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-8">
            {[
              { label: 'Total de contas', value: accounts.length, color: 'text-gray-900' },
              { label: 'Conectadas', value: connected, color: 'text-green-600' },
              { label: 'Desconectadas', value: accounts.filter((a) => a.status === 'disconnected').length, color: 'text-gray-500' },
              { label: 'Com problema', value: accounts.filter((a) => a.status === 'banned').length, color: 'text-red-600' },
            ].map((stat) => (
              <div key={stat.label} className="bg-white rounded-2xl p-4 shadow-sm border border-gray-100">
                <p className="text-xs text-gray-400 mb-1">{stat.label}</p>
                <p className={`text-2xl font-bold ${stat.color}`}>{stat.value}</p>
              </div>
            ))}
          </div>
        )}

        {/* Account cards */}
        <AccountList />
      </div>
    </div>
  );
}
