import { Outlet } from 'react-router-dom';
import { useEffect } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Sidebar } from './Sidebar';
import { QRCodeModal } from '../accounts/QRCodeModal';
import { useSocket } from '../../hooks/useSocket';
import { useAccountStore } from '../../store/accountStore';
import { accountsApi } from '../../api/accounts';

export function AppShell() {
  useSocket();

  const setAccounts = useAccountStore((s) => s.setAccounts);
  const { data: accounts } = useQuery({
    queryKey: ['accounts'],
    queryFn: accountsApi.list,
    refetchInterval: 30_000,
  });

  useEffect(() => {
    if (accounts) setAccounts(accounts);
  }, [accounts]);

  return (
    <div className="flex h-screen overflow-hidden bg-gray-100">
      <Sidebar />
      <main className="flex-1 overflow-hidden">
        <Outlet />
      </main>
      <QRCodeModal />
    </div>
  );
}
