import { NextResponse } from 'next/server'
import prisma from '@/lib/prisma'
import { getSessionUser } from '@/lib/session'

export async function DELETE(req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const user = await getSessionUser()
    if (!user) return NextResponse.json({ ok: false, error: 'Sessão expirada. Entra novamente.' }, { status: 401 })

    const { id } = await params
    const deleted = await prisma.quizResult.deleteMany({
      where: { id, userId: user.id },
    })
    if (deleted.count === 0) {
      return NextResponse.json({ ok: false, error: 'Resultado não encontrado.' }, { status: 404 })
    }
    return NextResponse.json({ ok: true })
  } catch (err) {
    console.error('[DELETE /api/quizzes/:id]', err)
    return NextResponse.json({ ok: false, error: 'Erro interno.' }, { status: 500 })
  }
}