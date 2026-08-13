import { NextResponse } from 'next/server'
import prisma from '@/lib/prisma'
import { verifyAdminPassword } from '@/lib/admin-auth'
import {
  createSession,
  isAdminLogin,
  normalizePhone,
  normalizeUsername,
  setSessionCookie,
} from '@/lib/session'
import { checkRateLimit, getRequestClientKey } from '@/lib/rate-limit'

const CONSENT_VERSION = 'v1-2026-08-13'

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

export async function POST(req: Request) {
  try {
    const rate = checkRateLimit(getRequestClientKey(req, 'login'), 20, 15 * 60 * 1000)
    if (!rate.allowed) {
      return NextResponse.json({ error: 'Muitas tentativas de login. Tenta novamente mais tarde.' }, { status: 429, headers: { 'Retry-After': String(rate.retryAfter) } })
    }

    const body = await req.json()
    const phone = normalizePhone(String(body.phone || ''))
    const username = normalizeUsername(String(body.username || ''))

    if (!phone) {
      return NextResponse.json({ error: 'Número de telefone inválido. Use o formato 9XXXXXXXX ou +244 9XXXXXXXX.' }, { status: 400 })
    }
    if (!username) {
      return NextResponse.json({ error: 'Nome de utilizador inválido. Use 3 a 20 caracteres (letras, números ou _).' }, { status: 400 })
    }

    const phoneRate = checkRateLimit(`login-phone:${phone}`, 10, 15 * 60 * 1000)
    if (!phoneRate.allowed) {
      return NextResponse.json({ error: 'Muitas tentativas de login para este número. Tenta novamente mais tarde.' }, { status: 429, headers: { 'Retry-After': String(phoneRate.retryAfter) } })
    }

    const consent = Boolean(body.consent)

    const adminLogin = isAdminLogin(phone, username)

    // ─── Segurança do administrador ─────────────────────────────
    // O admin NUNCA entra só com telefone+username: exige senha.
    if (adminLogin) {
      const adminRate = checkRateLimit(getRequestClientKey(req, 'admin-login'), 5, 15 * 60 * 1000)
      if (!adminRate.allowed) {
        return NextResponse.json({ error: 'Muitas tentativas de login de administrador. Aguarda 15 minutos.' }, { status: 429, headers: { 'Retry-After': String(adminRate.retryAfter) } })
      }

      const passwordOk = await verifyAdminPassword(String(body.password || ''))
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

    const existingRows = await prisma.$queryRaw<{
      id: string;
      username: string;
      phone: string;
      name: string | null;
      status: string;
      accountType: string;
      isPremium: boolean;
      role: string;
      consentAcceptedAt: Date | null;
    }[]>`
      SELECT
        "id",
        "username",
        "phone",
        "name",
        "status"::text AS "status",
        "accountType"::text AS "accountType",
        "isPremium",
        "role"::text AS "role",
        "consentAcceptedAt"
      FROM "User"
      WHERE "phone" = ${phone} OR "username" = ${username}
      LIMIT 2
    `

    const byPhone = existingRows.find((u) => u.phone === phone) ?? null
    const byUsername = existingRows.find((u) => u.username === username) ?? null

    if (byUsername && byPhone && byUsername.id !== byPhone.id) {
      return NextResponse.json({ error: 'Este nome de utilizador já está registado por outra conta. Escolhe outro.' }, { status: 400 })
    }

    // O telefone é a chave da conta. Sempre que o username pertence a outra
    // conta (mesmo sem correspondência de telefone), o login é recusado.
    if (!byPhone && byUsername) {
      return NextResponse.json({ error: 'Este nome de utilizador já está registado por outra conta. Escolhe outro.' }, { status: 400 })
    }

    const existing = byPhone ?? byUsername

    // Consentimento prévio obrigatório (Lei n.º 22/11): sem aceitação dos
    // termos não há registo nem sessão.
    if (!consent) {
      return NextResponse.json({ error: 'É necessário aceitares os Termos e a Política de Privacidade para entrar.' }, { status: 400 })
    }

    const user = existing
      ? await (async () => {
          const role = adminLogin ? 'ADMIN' : existing.role
          // Login e Premium são estados independentes. Uma conta gratuita
          // continua activa e pode usar o conteúdo gratuito normalmente.
          // Normalizamos contas antigas que foram criadas como PENDING.
          const status = adminLogin || existing.isPremium || existing.status === 'PENDING'
            ? 'ACTIVE'
            : existing.status
          const accountType = adminLogin ? 'PREMIUM' : existing.accountType
          const isPremium = adminLogin || existing.isPremium

          await prisma.$executeRaw`
            UPDATE "User"
            SET
              "phone" = ${phone},
              "username" = ${username},
              "lastLogin" = ${new Date()},
              "accesses" = "accesses" + 1,
              "role" = ${role}::"Role",
              "status" = ${status}::"UserStatus",
              "accountType" = ${accountType}::"AccountType",
              "isPremium" = ${isPremium},
              "consentAcceptedAt" = COALESCE("consentAcceptedAt", ${new Date()}),
              "consentVersion" = COALESCE("consentVersion", ${CONSENT_VERSION})
            WHERE "id" = ${existing.id}
          `

          return {
            ...existing,
            phone,
            username,
            status,
            accountType,
            isPremium,
            role,
          }
        })()
      : await prisma.user.create({
          data: {
            phone,
            username,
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

    const { token, expiresAt } = await createSession(user.id)
    await setSessionCookie(token, expiresAt)

    return NextResponse.json({ ok: true, user: publicUser(user) })
  } catch (err) {
    console.error('[login]', err)
    return NextResponse.json({ error: 'Erro interno ao autenticar.' }, { status: 500 })
  }
}
