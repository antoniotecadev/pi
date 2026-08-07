import { cookies } from 'next/headers'
import { randomBytes } from 'crypto'
import prisma from '@/lib/prisma'

export const SESSION_COOKIE = 'pi_session'
export const SESSION_TTL_DAYS = 30
export const OTP_TTL_MS = 5 * 60 * 1000
export const OTP_RESEND_COOLDOWN_MS = 60 * 1000
export const MAX_OTP_ATTEMPTS = 5

type SessionUserRow = {
  sessionId: string
  expiresAt: Date
  id: string
  phone: string
  bi: string | null
  name: string | null
  avatar: string | null
  createdAt: Date
  lastLogin: Date | null
  status: string
  accountType: string
  accesses: number
  isPremium: boolean
  premiumActivatedAt: Date | null
  role: string
}

export function normalizeBi(bi: string): string | null {
  const raw = bi.trim().toUpperCase().replace(/\s+/g, '')
  if (/^\d{9}[A-Z]{2}\d{3}$/.test(raw)) return raw
  if (/^\d{6,9}$/.test(raw)) return raw
  return null
}

export function normalizePhone(phone: string): string | null {
  const digits = phone.replace(/\D/g, '')
  let normalized = digits
  if (normalized.startsWith('244')) normalized = normalized.slice(3)
  if (normalized.startsWith('0')) normalized = normalized.slice(1)
  if (!/^9\d{8}$/.test(normalized)) return null
  return `244${normalized}`
}

export async function createSession(userId: string) {
  const token = randomBytes(32).toString('hex')
  const expiresAt = new Date(Date.now() + SESSION_TTL_DAYS * 24 * 60 * 60 * 1000)
  await prisma.session.create({ data: { token, userId, expiresAt } })
  return { token, expiresAt }
}

export async function getSessionUser() {
  const store = await cookies()
  const token = store.get(SESSION_COOKIE)?.value
  if (!token) return null

  // Read enum columns as text so sessions belonging to PENDING users work
  // even when the local Prisma client predates that enum value.
  const rows = await prisma.$queryRaw<SessionUserRow[]>`
    SELECT
      s."id" AS "sessionId",
      s."expiresAt",
      u."id",
      u."phone",
      u."bi",
      u."name",
      u."avatar",
      u."createdAt",
      u."lastLogin",
      u."status"::text AS "status",
      u."accountType"::text AS "accountType",
      u."accesses",
      u."isPremium",
      u."premiumActivatedAt",
      u."role"::text AS "role"
    FROM "Session" s
    INNER JOIN "User" u ON u."id" = s."userId"
    WHERE s."token" = ${token}
    LIMIT 1
  `
  const row = rows[0]
  if (!row) return null
  if (row.expiresAt < new Date()) {
    await prisma.session.delete({ where: { id: row.sessionId } }).catch(() => {})
    return null
  }
  return {
    id: row.id,
    phone: row.phone,
    bi: row.bi,
    name: row.name,
    avatar: row.avatar,
    createdAt: row.createdAt,
    lastLogin: row.lastLogin,
    status: row.status,
    accountType: row.accountType,
    accesses: row.accesses,
    isPremium: row.isPremium,
    premiumActivatedAt: row.premiumActivatedAt,
    role: row.role,
  }
}

export async function getAdminSessionUser() {
  const user = await getSessionUser()
  if (!user || user.role !== 'ADMIN') return null
  return user
}

export async function getPremiumSessionUser() {
  const user = await getSessionUser()
  // isPremium is the source of truth for legacy accounts that were activated
  // before their status was normalized to ACTIVE.
  if (!user || user.status === 'BANNED' || user.status === 'INACTIVE' || !user.isPremium) return null
  return user
}

export async function getActiveSessionUser() {
  const user = await getSessionUser()
  if (!user || user.status === 'BANNED' || user.status === 'INACTIVE') return null
  return user
}

export function isAdminLogin(phone: string, bi?: string | null) {
  const configuredPhones = [process.env.ADMIN_PHONE, process.env.ADMIN_PHONES]
    .filter((value): value is string => Boolean(value))
    .flatMap((value) => value.split(/[\s,;]+/))
    .map((value) => value.trim())
    .map((value) => normalizePhone(value) || value)
    .filter(Boolean)

  const adminBi = normalizeBi(String(process.env.BI_ADMIN || ''))
  const normalizedBi = bi ? normalizeBi(bi) : null

  return configuredPhones.includes(phone) && Boolean(adminBi) && normalizedBi === adminBi
}

export async function destroySession() {
  const store = await cookies()
  const token = store.get(SESSION_COOKIE)?.value
  if (token) {
    await prisma.session.deleteMany({ where: { token } }).catch(() => {})
  }
  store.delete(SESSION_COOKIE)
}

export async function setSessionCookie(token: string, expiresAt: Date) {
  const store = await cookies()
  store.set(SESSION_COOKIE, token, {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    path: '/',
    expires: expiresAt,
  })
}
