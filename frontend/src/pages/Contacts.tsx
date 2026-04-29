import { useState } from 'react';
import { useParams } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { contactsApi } from '../api/contacts';
import { Contact } from '@approcha/shared';
import { Avatar } from '../components/ui/Avatar';
import { Spinner } from '../components/ui/Spinner';

export function Contacts() {
  const { accountId } = useParams<{ accountId: string }>();
  const queryClient = useQueryClient();
  const [showForm, setShowForm] = useState(false);
  const [editContact, setEditContact] = useState<Contact | null>(null);
  const [form, setForm] = useState({ jid: '', name: '', phone: '', notes: '' });

  const { data: contacts = [], isLoading } = useQuery({
    queryKey: ['contacts', accountId],
    queryFn: () => contactsApi.list(accountId!),
    enabled: !!accountId,
  });

  const createMutation = useMutation({
    mutationFn: () => contactsApi.create(accountId!, { jid: form.jid, name: form.name || null, phone: form.phone || null, notes: form.notes || null }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['contacts', accountId] });
      setShowForm(false);
      setForm({ jid: '', name: '', phone: '', notes: '' });
    },
  });

  const updateMutation = useMutation({
    mutationFn: (contact: Contact) =>
      contactsApi.update(accountId!, contact.id, { name: form.name || null, phone: form.phone || null, notes: form.notes || null }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['contacts', accountId] });
      setEditContact(null);
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => contactsApi.delete(accountId!, id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['contacts', accountId] }),
  });

  function openEdit(c: Contact) {
    setEditContact(c);
    setForm({ jid: c.jid, name: c.name || '', phone: c.phone || '', notes: c.notes || '' });
  }

  return (
    <div className="h-full overflow-y-auto bg-gray-50">
      <div className="max-w-3xl mx-auto px-6 py-8">
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-2xl font-bold text-gray-900">Contatos</h1>
          <button
            onClick={() => { setShowForm(true); setForm({ jid: '', name: '', phone: '', notes: '' }); }}
            className="px-4 py-2 bg-green-600 text-white rounded-xl text-sm font-medium hover:bg-green-700 transition-colors"
          >
            + Novo contato
          </button>
        </div>

        {/* Form */}
        {(showForm || editContact) && (
          <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100 mb-6">
            <h2 className="font-semibold text-gray-900 mb-4">
              {editContact ? 'Editar contato' : 'Novo contato'}
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {!editContact && (
                <div className="sm:col-span-2">
                  <label className="block text-xs font-medium text-gray-600 mb-1">JID / Número *</label>
                  <input
                    value={form.jid}
                    onChange={(e) => setForm((f) => ({ ...f, jid: e.target.value }))}
                    placeholder="5511999999999@s.whatsapp.net"
                    className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-green-400"
                  />
                </div>
              )}
              <div>
                <label className="block text-xs font-medium text-gray-600 mb-1">Nome</label>
                <input
                  value={form.name}
                  onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
                  className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-green-400"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-600 mb-1">Telefone</label>
                <input
                  value={form.phone}
                  onChange={(e) => setForm((f) => ({ ...f, phone: e.target.value }))}
                  className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-green-400"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-xs font-medium text-gray-600 mb-1">Notas</label>
                <textarea
                  value={form.notes}
                  onChange={(e) => setForm((f) => ({ ...f, notes: e.target.value }))}
                  rows={2}
                  className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-green-400 resize-none"
                />
              </div>
            </div>
            <div className="flex gap-3 mt-4">
              <button
                onClick={() => { setShowForm(false); setEditContact(null); }}
                className="px-4 py-2 border border-gray-200 rounded-lg text-sm text-gray-700 hover:bg-gray-50"
              >
                Cancelar
              </button>
              <button
                onClick={() => editContact ? updateMutation.mutate(editContact) : createMutation.mutate()}
                disabled={createMutation.isPending || updateMutation.isPending || (!editContact && !form.jid)}
                className="px-4 py-2 bg-green-600 text-white rounded-lg text-sm font-medium hover:bg-green-700 disabled:opacity-50"
              >
                {createMutation.isPending || updateMutation.isPending ? 'Salvando...' : 'Salvar'}
              </button>
            </div>
          </div>
        )}

        {/* Contact list */}
        {isLoading ? (
          <div className="flex justify-center py-12"><Spinner className="text-green-500 w-8 h-8" /></div>
        ) : contacts.length === 0 ? (
          <div className="text-center py-16 text-gray-400">
            <p className="text-sm">Nenhum contato cadastrado</p>
          </div>
        ) : (
          <div className="space-y-2">
            {contacts.map((c) => (
              <div key={c.id} className="bg-white rounded-xl p-4 shadow-sm border border-gray-100 flex items-center gap-4">
                <Avatar name={c.name || c.jid} avatarUrl={c.avatar_url} size="md" />
                <div className="flex-1 min-w-0">
                  <p className="font-semibold text-gray-900 truncate">{c.name || '—'}</p>
                  <p className="text-xs text-gray-400 truncate">{c.phone || c.jid}</p>
                  {c.notes && <p className="text-xs text-gray-500 mt-0.5 truncate">{c.notes}</p>}
                </div>
                <div className="flex gap-2">
                  <button
                    onClick={() => openEdit(c)}
                    className="text-xs text-gray-500 hover:text-gray-700 px-3 py-1.5 rounded-lg hover:bg-gray-100 transition-colors"
                  >
                    Editar
                  </button>
                  <button
                    onClick={() => { if (confirm('Excluir contato?')) deleteMutation.mutate(c.id); }}
                    className="text-xs text-red-500 hover:text-red-700 px-3 py-1.5 rounded-lg hover:bg-red-50 transition-colors"
                  >
                    Excluir
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
