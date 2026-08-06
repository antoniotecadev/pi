import { NextResponse } from 'next/server'
import prisma from '@/lib/prisma'
import { getAdminSessionUser } from '@/lib/session'

export async function GET() {
  try {
    const sessionUser = await getAdminSessionUser()
    if (!sessionUser) {
      return NextResponse.json({ users: [] }, { status: 401 })
    }

    const users = await prisma.$queryRaw`
      SELECT
        "id",
        "phone",
        "bi",
        "name",
        "avatar",
        "createdAt",
        "lastLogin",
        "status"::text AS "status",
        "accountType"::text AS "accountType",
        "accesses",
        "isPremium",
        "premiumActivatedAt",
        "role"::text AS "role"
      FROM "User"
      ORDER BY "createdAt" DESC
    `

    return NextResponse.json({ users })
  } catch (err) {
    console.error(err)
    return NextResponse.json({ users: [] })
  }
}
