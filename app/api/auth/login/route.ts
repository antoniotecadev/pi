import { NextResponse } from 'next/server'
import prisma from '@/lib/prisma'
import { findAdminAccount, verifyAdminPassword } from '@/lib/admin-auth'
import {
  createSession,
  normalizePhone,
  normalizeUsername,
  setSessionCookie,
} from '@/lib/session'
import {
  hashPin,
  isWeakPin,
  normalizePin,
  PIN_LOCK_MINUTES,
  PIN_MAX_FAILED_ATTEMPTS,
  verifyPin,
} from '@/lib/pin'
import { checkRateLimit, getRequestClientKey } from '@/lib/rate-limit'

const CONSENT_VERSION = 'v2-2026-11-15'
const INVALID_CREDENTIALS = 'Telefone, nome de utilizador ou PIN incorrectos.'

type Mode = 'login' | 'register'

type UserRow = {
  id: string
  username: string
  phone: string
  name: string | null
  status: string
  accountType: string
  isPremium: boolean
  role: string
  consentAcceptedAt: Date | null
  pinHash: string | null
  pinFailedAttempts: number
  pinLockedUntil: Date | null
}

function publicUser(u: {
  id: string
  username: string
  phone: string
  name: string | null
  status: string
  accountType: string
  isPremium: boolean
  role: string
}) {
  return {
    id: u.id,
    username: u.username,
    phone: u.phone,
    name: u.name,
    status: u.status,
    accountType: u.accountType,
    isPremium: u.isPremium,
    role: u.role,
  }
}

function tooMany(message: string, retryAfter: number) {
  return NextResponse.json({ error: message }, { status: 429, headers: { 'Retry-After': String(retryAfter) } })
}

export async function POST(req: Request) {
  try {
    const rate = checkRateLimit(getRequestClientKey(req, 'login'), 20, 15 * 60 * 1000)
    if (!rate.allowed) return tooMany('Muitas tentativas de login. Tenta novamente mais tarde.', rate.retryAfter)

    const body = await req.json().catch(() => ({}))
    const mode: Mode = body.mode === 'register' ? 'register' : 'login'
    const phone = normalizePhone(String(body.phone || ''))
    const username = normalizeUsername(String(body.username || ''))
    const pin = normalizePin(body.pin)
    const setupPin = Boolean(body.setupPin)

    if (!phone) {
      return NextResponse.json({ error: 'Número de telefone inválido. Use o formato 9XXXXXXXX ou +244 9XXXXXXXX.' }, { status: 400 })
    }
    if (!username) {
      return NextResponse.json({ error: 'Nome de utilizador inválido. Use 3 a 20 caracteres (letras, números ou _).' }, { status: 400 })
    }
    const phoneRate = checkRateLimit(`login-phone:${phone}`, 10, 15 * 60 * 1000)
    if (!phoneRate.allowed) return tooMany('Muitas tentativas para este número. Tenta novamente mais tarde.', phoneRate.retryAfter)

    const consent = Boolean(body.consent)
    const adminAccount = findAdminAccount(phone, username)
    const adminLogin = Boolean(adminAccount)

    // O admin autentica-se com a senha de administrador (scrypt); os restantes
    // utilizadores com PIN.
    if (!adminLogin && !pin) {
      return NextResponse.json({ error: 'O PIN deve ter entre 4 e 6 dígitos.' }, { status: 400 })
    }

    // O admin exige sempre a senha de administrador, além do PIN.
    if (adminLogin) {
      const adminRate = checkRateLimit(getRequestClientKey(req, 'admin-login'), 5, 15 * 60 * 1000)
      if (!adminRate.allowed) return tooMany('Muitas tentativas de login de administrador. Aguarda 15 minutos.', adminRate.retryAfter)

      const passwordOk = await verifyAdminPassword(String(body.password || ''), adminAccount)
      if (!passwordOk) {
        await prisma.auditLog.create({
          data: {
            adminId: null,
            action: 'admin_login_failed',
            reason: `Tentativa de acesso de administrador falhada (${phone})`,
            ip: getRequestClientKey(req, 'admin-login'),
          },
        }).catch((auditError) => console.error('Falha ao registar tentativa de admin:', auditError))
        return NextResponse.json({ error: 'Credenciais de administrador inválidas.' }, { status: 401 })
      }
    }

    const rows = await prisma.$queryRaw<UserRow[]>`
      SELECT
        "id", "username", "phone", "name",
        "status"::text AS "status",
        "accountType"::text AS "accountType",
        "isPremium",
        "role"::text AS "role",
        "consentAcceptedAt",
        "pinHash", "pinFailedAttempts", "pinLockedUntil"
      FROM "User"
      WHERE "phone" = ${phone} OR "username" = ${username}
      LIMIT 2
    `
    const byPhone = rows.find((u) => u.phone === phone) ?? null
    const byUsername = rows.find((u) => u.username === username) ?? null

    // ─── Registo de conta nova ─────────────────────────────────
    if (!byPhone) {
      if (mode !== 'register' && !adminLogin) {
        return NextResponse.json({ error: 'Não existe conta com este número. Cria uma conta nova.', needsRegister: true }, { status: 404 })
      }
      if (byUsername) {
        return NextResponse.json({ error: 'Este nome de utilizador já está em uso. Escolhe outro.' }, { status: 400 })
      }
      if (!consent && !adminLogin) {
        return NextResponse.json({ error: 'É necessário aceitares os Termos e a Política de Privacidade.' }, { status: 400 })
      }
      if (pin && isWeakPin(pin)) {
        return NextResponse.json({ error: 'PIN demasiado fácil (ex: 1234, 0000). Escolhe outro.' }, { status: 400 })
      }

      const created = await prisma.user.create({
        data: {
          phone,
          username,
          pinHash: pin ? await hashPin(pin) : null,
          lastLogin: new Date(),
          accesses: 1,
          role: adminLogin ? 'ADMIN' : 'USER',
          status: 'ACTIVE',
          accountType: adminLogin ? 'PREMIUM' : 'FREE',
          isPremium: adminLogin,
          consentAcceptedAt: new Date(),
          consentVersion: CONSENT_VERSION,
        },
      })
      const { token, expiresAt } = await createSession(created.id)
      await setSessionCookie(token, expiresAt)
      return NextResponse.json({ ok: true, user: publicUser(created) })
    }

    if (mode === 'register' && !adminLogin) {
      return NextResponse.json({ error: 'Já existe uma conta com este número. Entra com o teu PIN.', needsLogin: true }, { status: 409 })
    }

    const existing = byPhone

    // O username tem de corresponder ao da conta do telefone. A mensagem é
    // genérica para não revelar qual dos campos está errado.
    if (existing.username !== username) {
      return NextResponse.json({ error: INVALID_CREDENTIALS }, { status: 401 })
    }
    if (existing.status === 'BANNED') {
      return NextResponse.json({ error: 'Esta conta foi suspensa. Contacta o suporte.' }, { status: 403 })
    }
    if (existing.pinLockedUntil && existing.pinLockedUntil > new Date()) {
      const retryAfter = Math.ceil((existing.pinLockedUntil.getTime() - Date.now()) / 1000)
      return tooMany(`Conta bloqueada temporariamente por tentativas falhadas. Tenta daqui a ${Math.ceil(retryAfter / 60)} min.`, retryAfter)
    }

    let pinJustCreated = false
    if (adminLogin) {
      // Senha de administrador já verificada acima.
    } else if (!pin) {
      return NextResponse.json({ error: INVALID_CREDENTIALS }, { status: 401 })
    } else if (!existing.pinHash) {
      // Conta antiga (ou PIN reposto pelo admin): o utilizador define o PIN agora.
      if (!setupPin) {
        return NextResponse.json({ error: 'Esta conta ainda não tem PIN. Cria o teu PIN para continuar.', needsPinSetup: true }, { status: 409 })
      }
      if (isWeakPin(pin)) {
        return NextResponse.json({ error: 'PIN demasiado fácil (ex: 1234, 0000). Escolhe outro.' }, { status: 400 })
      }
      const pinHash = await hashPin(pin)
      // Só define o PIN se ninguém o definiu entretanto (corrida entre pedidos).
      const updated = await prisma.$executeRaw`
        UPDATE "User" SET "pinHash" = ${pinHash}, "pinFailedAttempts" = 0, "pinLockedUntil" = NULL
        WHERE "id" = ${existing.id} AND "pinHash" IS NULL
      `
      if (updated !== 1) {
        return NextResponse.json({ error: INVALID_CREDENTIALS }, { status: 401 })
      }
      // Terminar sessões abertas antes de existir PIN.
      await prisma.session.deleteMany({ where: { userId: existing.id } })
      pinJustCreated = true
    } else if (!(await verifyPin(pin, existing.pinHash))) {
      const attempts = existing.pinFailedAttempts + 1
      const lock = attempts >= PIN_MAX_FAILED_ATTEMPTS
      await prisma.$executeRaw`
        UPDATE "User"
        SET "pinFailedAttempts" = ${lock ? 0 : attempts},
            "pinLockedUntil" = ${lock ? new Date(Date.now() + PIN_LOCK_MINUTES * 60 * 1000) : null}
        WHERE "id" = ${existing.id}
      `
      return NextResponse.json({ error: INVALID_CREDENTIALS }, { status: 401 })
    }

    // Um admin retirado das variáveis de ambiente volta a utilizador normal.
    const role = adminLogin ? 'ADMIN' : 'USER'
    const status = adminLogin || existing.isPremium || existing.status === 'PENDING' ? 'ACTIVE' : existing.status
    const accountType = adminLogin ? 'PREMIUM' : existing.accountType
    const isPremium = adminLogin || existing.isPremium

    await prisma.$executeRaw`
      UPDATE "User"
      SET
        "lastLogin" = ${new Date()},
        "accesses" = "accesses" + 1,
        "pinFailedAttempts" = 0,
        "pinLockedUntil" = NULL,
        "role" = ${role}::"Role",
        "status" = ${status}::"UserStatus",
        "accountType" = ${accountType}::"AccountType",
        "isPremium" = ${isPremium},
        "consentAcceptedAt" = COALESCE("consentAcceptedAt", ${consent ? new Date() : null}),
        "consentVersion" = COALESCE("consentVersion", ${consent ? CONSENT_VERSION : null})
      WHERE "id" = ${existing.id}
    `

    const { token, expiresAt } = await createSession(existing.id)
    await setSessionCookie(token, expiresAt)

    return NextResponse.json({
      ok: true,
      pinCreated: pinJustCreated,
      user: publicUser({ ...existing, status, accountType, isPremium, role }),
    })
  } catch (err) {
    console.error('[login]', err)
    return NextResponse.json({ error: 'Erro interno ao autenticar.' }, { status: 500 })
  }
}
