/** Cómo se presenta un profesional ante el cliente: su nombre comercial y su logo, o su nombre y su foto. */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function marcaDe(provider: any): { name: string; logo: string | null } {
  const u = Array.isArray(provider?.users) ? provider.users[0] : provider?.users;
  return {
    name: provider?.business_name || u?.full_name || 'Profesional I mendly',
    logo: provider?.logo_url || u?.avatar_url || null,
  };
}
