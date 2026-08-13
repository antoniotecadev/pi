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

function normalizeUsername(username: string): string | null {
  const raw = username.trim().toLowerCase().replace(/\s+/g, '')
  if (!/^[a-z0-9_]{3,20}$/.test(raw)) return null
  return raw
}

async function main() {
  const readline = await import('readline')
  const rl = readline.createInterface({ input: process.stdin, output: process.stdout })
  const question = (q: string) => new Promise<string>((res) => rl.question(q, res))

  try {
    const rawPhone = (await question('Telefone (ex: 932359808 ou +244932359808): ')).trim()
    const rawUsername = (await question('Nome de utilizador (3-20 caracteres, letras/números/_): ')).trim()

    const phone = normalizePhone(rawPhone)
    const username = normalizeUsername(rawUsername)

    if (!phone) {
      console.error('\nNúmero de telefone inválido. Deve ser do formato 9XXXXXXXX (Angola).')
      process.exit(1)
    }
    if (!username) {
      console.error('\nNome de utilizador inválido. Use 3-20 caracteres (letras, números ou _).')
      process.exit(1)
    }

    console.log('\nA inserir/atualizar utilizador...')

    const user = await prisma.user.upsert({
      where: { phone },
      create: {
        phone,
        username,
        lastLogin: new Date(),
        accesses: 1,
        consentAcceptedAt: new Date(),
        consentVersion: 'v1-2026-08-13',
      },
      update: {
        username,
        lastLogin: new Date(),
        accesses: { increment: 1 },
      },
    })

    console.log('\nUtilizador criado/atualizado:')
    console.log(`id: ${user.id}`)
    console.log(`username: ${user.username}`)
    console.log(`phone: ${user.phone}`)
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
