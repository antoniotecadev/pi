import { NextResponse } from 'next/server'
import prisma from '@/lib/prisma'
import { getAdminSessionUser } from '@/lib/session'
import { getRequestClientKey } from '@/lib/rate-limit'

export async function GET(request: Request) {
  try {
    const sessionUser = await getAdminSessionUser()
    if (!sessionUser) {
      return NextResponse.json({ users: [] }, { status: 401 })
    }

    const users = await prisma.$queryRaw`
      SELECT
        "id",
        "username",
        "phone",
        "name",
        "avatar",
        "createdAt",
        "lastLogin",
        "status"::text AS "status",
        "accountType"::text AS "accountType",
        "accesses",
        "isPremium",
        "premiumActivatedAt",
        "role"::text AS "role",
        "consentAcceptedAt",
        "consentVersion"
      FROM "User"
      ORDER BY "createdAt" DESC
    `

    // Registo de auditoria: quem consultou a lista de utilizadores.
    try {
      await prisma.auditLog.create({
        data: {
          adminId: sessionUser.id,
          action: 'view_users',
          ip: getRequestClientKey(request, 'view-users'),
        },
      })
    } catch (auditError) {
      console.error('Falha ao registar consulta de utilizadores na auditoria:', auditError)
    }

    return NextResponse.json({ users })
  } catch (err) {
    console.error(err)
    return NextResponse.json({ users: [] })
  }
}
