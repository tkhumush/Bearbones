import type { ConnectionStatus } from '../../types/nostr';

const statusStyles: Record<ConnectionStatus, string> = {
  connected: 'bg-emerald-500 shadow-[0_0_6px_theme(--color-emerald-500)]',
  connecting: 'bg-amber-500 shadow-[0_0_6px_theme(--color-amber-500)] animate-pulse',
  disconnected: 'bg-gray-400 dark:bg-gray-600',
};

interface StatusLEDProps {
  status: ConnectionStatus;
}

export function StatusLED({ status }: StatusLEDProps) {
  return (
    <span
      className={`inline-block w-2.5 h-2.5 rounded-full shrink-0 ${statusStyles[status]}`}
      title={status}
    />
  );
}
