// Normalização de telefone e nome de utilizador. Fica num ficheiro próprio
// para poder ser usada por lib/session.ts e lib/admin-auth.ts sem criar uma
// importação circular entre os dois.

export function normalizeUsername(username: string): string | null {
  const raw = username.trim().toLowerCase().replace(/\s+/g, '')
  if (!/^[a-z0-9_]{3,20}$/.test(raw)) return null
  return raw
}

export function normalizePhone(phone: string): string | null {
  const digits = phone.replace(/\D/g, '')
  let normalized = digits
  if (normalized.startsWith('244')) normalized = normalized.slice(3)
  if (normalized.startsWith('0')) normalized = normalized.slice(1)
  if (!/^9\d{8}$/.test(normalized)) return null
  return `244${normalized}`
}
