import { scrypt, timingSafeEqual } from 'crypto'
import { promisify } from 'util'

const scryptAsync = promisify(scrypt)

/**
 * Verifica a senha de administrador usando scrypt (hash + salt em .env).
 * A senha do admin nunca é armazenada em texto limpo: apenas o hash.
 */
export async function verifyAdminPassword(password: string): Promise<boolean> {
  const hash = process.env.ADMIN_PASSWORD_HASH
  const salt = process.env.ADMIN_PASSWORD_SALT
  if (!hash || !salt || !password) return false
  try {
    const derived = (await scryptAsync(password, salt, 64)) as Buffer
    const expected = Buffer.from(hash, 'hex')
    return expected.length === derived.length && timingSafeEqual(expected, derived)
  } catch {
    return false
  }
}