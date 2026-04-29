import { create } from 'zustand';
import { Account } from '@approcha/shared';

interface AccountStore {
  accounts: Account[];
  activeAccountId: string | null;
  setAccounts: (accounts: Account[]) => void;
  updateAccount: (updated: Partial<Account> & { id: string }) => void;
  setActiveAccountId: (id: string | null) => void;
}

export const useAccountStore = create<AccountStore>((set) => ({
  accounts: [],
  activeAccountId: null,
  setAccounts: (accounts) => set({ accounts }),
  updateAccount: (updated) =>
    set((state) => ({
      accounts: state.accounts.map((a) =>
        a.id === updated.id ? { ...a, ...updated } : a
      ),
    })),
  setActiveAccountId: (id) => set({ activeAccountId: id }),
}));
