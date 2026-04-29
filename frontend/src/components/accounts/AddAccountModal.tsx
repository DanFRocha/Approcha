import { useState } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { accountsApi } from '../../api/accounts';
import { useUIStore } from '../../store/uiStore';

interface Props {
  onClose: () => void;
}

export function AddAccountModal({ onClose }: Props) {
  const [name, setName] = useState('');
  const queryClient = useQueryClient();
  const { openQrDialog } = useUIStore();

  const createMutation = useMutation({
    mutationFn: async () => {
      const account = await accountsApi.create(name.trim());
      await accountsApi.connect(account.id);
      return account;
    },
    onSuccess: (account) => {
      queryClient.invalidateQueries({ queryKey: ['accounts'] });
      onClose();
      openQrDialog(account.id);
    },
  });

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
      <div className="bg-white rounded-2xl shadow-2xl p-8 w-full max-w-sm">
        <h2 className="text-xl font-bold text-gray-900 mb-4">Adicionar conta</h2>

        <label className="block text-sm font-medium text-gray-700 mb-1">
          Nome da conta
        </label>
        <input
          type="text"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Ex: Suporte, Vendas, Pessoal..."
          className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-green-500"
          onKeyDown={(e) => e.key === 'Enter' && name.trim() && createMutation.mutate()}
          autoFocus
        />

        {createMutation.isError && (
          <p className="text-sm text-red-600 mt-2">Erro ao criar conta. Tente novamente.</p>
        )}

        <div className="flex gap-3 mt-6">
          <button
            onClick={onClose}
            className="flex-1 px-4 py-2 border border-gray-300 rounded-lg text-sm text-gray-700 hover:bg-gray-50 transition-colors"
          >
            Cancelar
          </button>
          <button
            onClick={() => createMutation.mutate()}
            disabled={!name.trim() || createMutation.isPending}
            className="flex-1 px-4 py-2 bg-green-600 text-white rounded-lg text-sm font-medium hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            {createMutation.isPending ? 'Criando...' : 'Continuar'}
          </button>
        </div>
      </div>
    </div>
  );
}
