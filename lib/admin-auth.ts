import { scrypt, timingSafeEqual } from 'crypto'
import { promisify } from 'util'
import { normalizePhone, normalizeUsername } from '@/lib/identity'

const scryptAsync = promisify(scrypt)

/**
 * Uma conta de administrador configurada nas variáveis de ambiente.
 * A senha nunca é guardada em texto: apenas o hash scrypt e o salt.
 */
export type AdminAccount = {
  phone: string // formato normalizado 2449XXXXXXXX
  username: string
  passwordHash: string
  passwordSalt: string
}

const HEX = /^[0-9a-f]+$/i

let cache: { key: string; accounts: AdminAccount[] } | null = null

/**
 * Lê as contas de administrador:
 *
 * - ADMIN_ACCOUNTS: "telefone:utilizador:hash:salt", entradas separadas por
 *   vírgula, ponto e vírgula ou mudança de linha. Cada admin tem a sua senha.
 * - Configuração antiga (continua suportada): ADMIN_PHONE / ADMIN_PHONES +
 *   ADMIN_USERNAME + ADMIN_PASSWORD_HASH + ADMIN_PASSWORD_SALT.
 *
 * Entradas inválidas são ignoradas com um aviso no log (sem revelar segredos).
 */
export function getAdminAccounts(): AdminAccount[] {
  const env = process.env
  const key = [
    env.ADMIN_ACCOUNTS,
    env.ADMIN_PHONE,
    env.ADMIN_PHONES,
    env.ADMIN_USERNAME,
    env.ADMIN_PASSWORD_HASH,
    env.ADMIN_PASSWORD_SALT,
  ].join('\u0000')
  if (cache?.key === key) return cache.accounts

  const accounts: AdminAccount[] = []

  const entries = String(env.ADMIN_ACCOUNTS || '')
    .split(/[,;\n]+/)
    .map((entry) => entry.trim())
    .filter(Boolean)

  entries.forEach((entry, index) => {
    const parts = entry.split(':').map((part) => part.trim())
    const phone = parts.length === 4 ? normalizePhone(parts[0]) : null
    const username = parts.length === 4 ? normalizeUsername(parts[1]) : null
    const [, , passwordHash = '', passwordSalt = ''] = parts
    if (!phone || !username || !HEX.test(passwordHash) || !passwordSalt) {
      console.warn(`[admin] ADMIN_ACCOUNTS: a entrada n.º ${index + 1} é inválida e foi ignorada (formato: telefone:utilizador:hash:salt).`)
      return
    }
    accounts.push({ phone, username, passwordHash, passwordSalt })
  })

  // Configuração antiga: um utilizador e uma senha partilhados por um ou mais telefones.
  const legacyUsername = env.ADMIN_USERNAME ? normalizeUsername(env.ADMIN_USERNAME) : null
  const legacyHash = String(env.ADMIN_PASSWORD_HASH || '').trim()
  const legacySalt = String(env.ADMIN_PASSWORD_SALT || '').trim()
  if (legacyUsername && legacyHash && legacySalt) {
    const legacyPhones = [env.ADMIN_PHONE, env.ADMIN_PHONES]
      .filter((value): value is string => Boolean(value))
      .flatMap((value) => value.split(/[\s,;]+/))
      .map((value) => normalizePhone(value))
      .filter((value): value is string => Boolean(value))
    for (const phone of legacyPhones) {
      accounts.push({ phone, username: legacyUsername, passwordHash: legacyHash, passwordSalt: legacySalt })
    }
  }

  // Avisar sobre configurações que o login não vai conseguir usar.
  const seenPhones = new Map<string, string>()
  const seenUsernames = new Map<string, string>()
  for (const account of accounts) {
    const usernameOwner = seenUsernames.get(account.username)
    if (usernameOwner && usernameOwner !== account.phone) {
      console.warn(`[admin] O utilizador "${account.username}" está configurado em mais de um telefone. Só o primeiro a entrar fica com a conta: usa um utilizador diferente para cada admin.`)
    }
    const phoneOwner = seenPhones.get(account.phone)
    if (phoneOwner && phoneOwner !== account.username) {
      console.warn(`[admin] O telefone terminado em ${account.phone.slice(-3)} está configurado com mais de um utilizador.`)
    }
    seenUsernames.set(account.username, account.phone)
    seenPhones.set(account.phone, account.username)
  }

  cache = { key, accounts }
  return accounts
}

/** Devolve o admin com este telefone E este nome de utilizador, ou null. */
export function findAdminAccount(phone: string, username?: string | null): AdminAccount | null {
  const normalizedPhone = normalizePhone(phone)
  const normalizedUsername = username ? normalizeUsername(username) : null
  if (!normalizedPhone || !normalizedUsername) return null
  return (
    getAdminAccounts().find(
      (account) => account.phone === normalizedPhone && account.username === normalizedUsername,
    ) ?? null
  )
}

/** Verifica a senha contra o hash scrypt da conta de administrador indicada. */
export async function verifyAdminPassword(password: string, account: AdminAccount | null): Promise<boolean> {
  if (!account || !password) return false
  try {
    const derived = (await scryptAsync(password, account.passwordSalt, 64)) as Buffer
    const expected = Buffer.from(account.passwordHash, 'hex')
    return expected.length === derived.length && timingSafeEqual(expected, derived)
  } catch {
    return false
  }
}
