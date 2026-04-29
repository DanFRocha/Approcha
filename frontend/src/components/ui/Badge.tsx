import { AccountStatus } from '@approcha/shared';
import clsx from 'clsx';

const statusConfig: Record<AccountStatus, { label: string; className: string }> = {
  connected: { label: 'Conectado', className: 'bg-green-100 text-green-800' },
  connecting: { label: 'Conectando...', className: 'bg-yellow-100 text-yellow-800' },
  qr_pending: { label: 'Aguardando QR', className: 'bg-blue-100 text-blue-800' },
  disconnected: { label: 'Desconectado', className: 'bg-gray-100 text-gray-600' },
  banned: { label: 'Banido', className: 'bg-red-100 text-red-800' },
};

interface BadgeProps {
  status: AccountStatus;
  className?: string;
}

export function StatusBadge({ status, className }: BadgeProps) {
  const cfg = statusConfig[status] || statusConfig.disconnected;
  return (
    <span className={clsx('inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium', cfg.className, className)}>
      <span className={clsx('w-1.5 h-1.5 rounded-full mr-1.5',
        status === 'connected' && 'bg-green-500',
        status === 'connecting' && 'bg-yellow-500 animate-pulse',
        status === 'qr_pending' && 'bg-blue-500 animate-pulse',
        status === 'disconnected' && 'bg-gray-400',
        status === 'banned' && 'bg-red-500',
      )} />
      {cfg.label}
    </span>
  );
}
