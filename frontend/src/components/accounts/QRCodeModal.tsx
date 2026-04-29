import { useEffect } from 'react';
import { QRCodeSVG } from 'qrcode.react';
import { socket, SOCKET_EVENTS } from '../../socket/client';
import { useUIStore } from '../../store/uiStore';
import { QREvent } from '@approcha/shared';
import { Spinner } from '../ui/Spinner';

export function QRCodeModal() {
  const { qrDialogOpen, qrAccountId, qrData, closeQrDialog, setQrData } = useUIStore();

  useEffect(() => {
    if (!qrAccountId) return;

    socket.emit(SOCKET_EVENTS.ROOM_JOIN, { accountId: qrAccountId });

    const handler = (event: QREvent) => {
      if (event.accountId === qrAccountId) {
        setQrData(event.qr);
      }
    };
    socket.on(SOCKET_EVENTS.ACCOUNT_QR, handler);

    const statusHandler = (event: { accountId: string; status: string }) => {
      if (event.accountId === qrAccountId && event.status === 'connected') {
        closeQrDialog();
      }
    };
    socket.on(SOCKET_EVENTS.ACCOUNT_STATUS, statusHandler);

    return () => {
      socket.off(SOCKET_EVENTS.ACCOUNT_QR, handler);
      socket.off(SOCKET_EVENTS.ACCOUNT_STATUS, statusHandler);
    };
  }, [qrAccountId]);

  if (!qrDialogOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
      <div className="bg-white rounded-2xl shadow-2xl p-8 w-full max-w-sm">
        <div className="text-center">
          <h2 className="text-xl font-bold text-gray-900 mb-2">Conectar WhatsApp</h2>
          <p className="text-sm text-gray-500 mb-6">
            Abra o WhatsApp no seu celular e escaneie o QR code abaixo
          </p>

          <div className="flex items-center justify-center min-h-[256px] bg-gray-50 rounded-xl border-2 border-dashed border-gray-200">
            {qrData ? (
              <QRCodeSVG value={qrData} size={220} level="M" />
            ) : (
              <div className="flex flex-col items-center gap-3 text-gray-400">
                <Spinner className="w-8 h-8" />
                <span className="text-sm">Aguardando QR code...</span>
              </div>
            )}
          </div>

          <p className="text-xs text-gray-400 mt-4">
            WhatsApp &gt; Aparelhos conectados &gt; Conectar aparelho
          </p>

          <button
            onClick={closeQrDialog}
            className="mt-6 w-full px-4 py-2 border border-gray-300 rounded-lg text-sm text-gray-700 hover:bg-gray-50 transition-colors"
          >
            Cancelar
          </button>
        </div>
      </div>
    </div>
  );
}
