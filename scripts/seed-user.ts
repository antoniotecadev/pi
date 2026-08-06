#!/usr/bin/env tsx
import prisma from '../lib/prisma'

function normalizePhone(phone: string): string | null {
  const digits = phone.replace(/\D/g, '')
  let normalized = digits
  if (normalized.startsWith('244')) normalized = normalized.slice(3)
  if (normalized.startsWith('0')) normalized = normalized.slice(1)
  if (!/^9\d{8}$/.test(normalized)) return null
  return `244${normalized}`
}

function normalizeBi(bi: string): string | null {
  const raw = bi.trim().toUpperCase().replace(/\s+/g, '')
  if (/^\d{9}[A-Z]{2}\d{3}$/.test(raw)) return raw
  if (/^\d{6,9}$/.test(raw)) return raw
  return null
}

async function main() {
  const readline = await import('readline')
  const rl = readline.createInterface({ input: process.stdin, output: process.stdout })
  const question = (q: string) => new Promise<string>((res) => rl.question(q, res))

  try {
    const rawPhone = (await question('Telefone (ex: 932359808 ou +244932359808): ')).trim()
    const rawBi = (await question('Número do BI (ex: 000123456LA040): ')).trim()

    const phone = normalizePhone(rawPhone)
    const bi = rawBi ? normalizeBi(rawBi) : null

    if (!phone) {
      console.error('\nNúmero de telefone inválido. Deve ser do formato 9XXXXXXXX (Angola).')
      process.exit(1)
    }
    if (rawBi && !bi) {
      console.error('\nNúmero do BI inválido. Formato esperado ex: 000123456LA040 ou 9-9 dígitos.')
      process.exit(1)
    }

    console.log('\nA inserir/atualizar utilizador...')

    const user = await prisma.user.upsert({
      where: { phone },
      create: {
        phone,
        bi: bi ?? undefined,
        lastLogin: new Date(),
        accesses: 1,
      },
      update: {
        bi: bi ?? undefined,
        lastLogin: new Date(),
        accesses: { increment: 1 },
      },
    })

    console.log('\n✅ Utilizador criado/atualizado:')
    console.log(`id: ${user.id}`)
    console.log(`phone: ${user.phone}`)
    console.log(`bi: ${user.bi}`)
    console.log(`role: ${user.role}`)
  } catch (err) {
    console.error('\nErro ao aceder à base de dados:', err)
    process.exit(1)
  } finally {
    rl.close()
    await prisma.$disconnect()
  }
}

main()
