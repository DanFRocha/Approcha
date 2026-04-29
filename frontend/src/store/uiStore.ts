import { create } from 'zustand';

interface UIStore {
  qrDialogOpen: boolean;
  qrAccountId: string | null;
  qrData: string | null;
  sidebarCollapsed: boolean;
  openQrDialog: (accountId: string) => void;
  closeQrDialog: () => void;
  setQrData: (qr: string) => void;
  toggleSidebar: () => void;
}

export const useUIStore = create<UIStore>((set) => ({
  qrDialogOpen: false,
  qrAccountId: null,
  qrData: null,
  sidebarCollapsed: false,
  openQrDialog: (accountId) => set({ qrDialogOpen: true, qrAccountId: accountId, qrData: null }),
  closeQrDialog: () => set({ qrDialogOpen: false, qrAccountId: null, qrData: null }),
  setQrData: (qr) => set({ qrData: qr }),
  toggleSidebar: () => set((s) => ({ sidebarCollapsed: !s.sidebarCollapsed })),
}));
