import { randomBytes, scrypt, timingSafeEqual } from 'crypto'
import { promisify } from 'util'

const scryptAsync = promisify(scrypt)
const KEY_LENGTH = 64

export const PIN_MAX_FAILED_ATTEMPTS = 5
export const PIN_LOCK_MINUTES = 15

/** PIN numérico de 4 a 6 dígitos. */
export function normalizePin(pin: unknown): string | null {
  const raw = String(pin ?? '').trim()
  return /^\d{4,6}$/.test(raw) ? raw : null
}

/** PINs triviais recusados na criação (ex: 0000, 1234, 987654). */
export function isWeakPin(pin: string): boolean {
  if (/^(\d)\1+$/.test(pin)) return true
  return '0123456789'.includes(pin) || '9876543210'.includes(pin)
}

/** Formato guardado: scrypt$<salt hex>$<hash hex> */
export async function hashPin(pin: string): Promise<string> {
  const salt = randomBytes(16).toString('hex')
  const derived = (await scryptAsync(pin, salt, KEY_LENGTH)) as Buffer
  return `scrypt$${salt}$${derived.toString('hex')}`
}

export async function verifyPin(pin: string, stored: string | null): Promise<boolean> {
  if (!stored) return false
  const [scheme, salt, hash] = stored.split('$')
  if (scheme !== 'scrypt' || !salt || !hash) return false
  try {
    const derived = (await scryptAsync(pin, salt, KEY_LENGTH)) as Buffer
    const expected = Buffer.from(hash, 'hex')
    return expected.length === derived.length && timingSafeEqual(expected, derived)
  } catch {
    return false
  }
}
