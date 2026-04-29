export function jidToPhone(jid: string): string {
  return jid.replace(/@.*$/, '').replace(/\D/g, '');
}

export function formatPhone(jid: string): string {
  const phone = jidToPhone(jid);
  if (phone.startsWith('55') && phone.length === 13) {
    return `+${phone.slice(0, 2)} (${phone.slice(2, 4)}) ${phone.slice(4, 9)}-${phone.slice(9)}`;
  }
  return `+${phone}`;
}

export function isGroup(jid: string): boolean {
  return jid.endsWith('@g.us');
}

export function displayName(name: string | null, jid: string): string {
  if (name) return name;
  if (isGroup(jid)) return 'Grupo';
  return formatPhone(jid);
}
