export type AccountStatus =
  | 'disconnected'
  | 'connecting'
  | 'qr_pending'
  | 'connected'
  | 'banned';

export interface Account {
  id: string;
  name: string;
  phone: string | null;
  status: AccountStatus;
  avatar_url: string | null;
  created_at: number;
  updated_at: number;
}
