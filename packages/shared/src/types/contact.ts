export interface Contact {
  id: string;
  account_id: string;
  jid: string;
  name: string | null;
  phone: string | null;
  avatar_url: string | null;
  notes: string | null;
  created_at: number;
  updated_at: number;
}
