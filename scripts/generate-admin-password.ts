#!/usr/bin/env tsx
// Gera a senha de um administrador e a entrada para ADMIN_ACCOUNTS.
//
//   npx tsx scripts/generate-admin-password.ts <telefone> <utilizador> [senha]
//
// Sem senha, é gerada uma aleatória de 16 caracteres.
// Sem telefone e utilizador, imprime só ADMIN_PASSWORD_HASH/SALT (configuração antiga).
import { randomBytes, randomInt, scrypt } from 'crypto'
import { promisify } from 'util'
import { normalizePhone, normalizeUsername } from '../lib/identity'

const scryptAsync = promisify(scrypt)

function generatePassword(length = 16): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789!@#$%'
  let out = ''
  for (let i = 0; i < length; i++) {
    out += chars.charAt(randomInt(chars.length))
  }
  return out
}

async function main() {
  const args = process.argv.slice(2)
  const withAccount = args.length >= 2
  const [rawPhone, rawUsername] = withAccount ? args : []
  const password = (withAccount ? args[2] : args[0]) || generatePassword()

  let phone: string | null = null
  let username: string | null = null
  if (withAccount) {
    phone = normalizePhone(rawPhone)
    username = normalizeUsername(rawUsername)
    if (!phone) {
      console.error(`Telefone inválido: "${rawPhone}". Usa o formato 9XXXXXXXX ou 2449XXXXXXXX.`)
      process.exit(1)
    }
    if (!username) {
      console.error(`Utilizador inválido: "${rawUsername}". Usa 3 a 20 caracteres: a-z, 0-9 ou _.`)
      process.exit(1)
    }
  }

  const salt = randomBytes(16).toString('hex')
  const hash = ((await scryptAsync(password, salt, 64)) as Buffer).toString('hex')

  console.log('\nSenha de administrador (entrega-a ao admin por um canal seguro):')
  console.log('  ' + password)

  if (withAccount) {
    console.log(`\nEntrada para ADMIN_ACCOUNTS (telefone ${phone}, utilizador ${username}):`)
    console.log(`  ${phone}:${username}:${hash}:${salt}`)
    console.log('\nPara vários admins, separa as entradas por vírgula, sem espaços:')
    console.log('  ADMIN_ACCOUNTS="entrada1,entrada2"')
  } else {
    console.log('\nAdicione ao .env (configuração antiga, um único admin):')
    console.log(`ADMIN_PASSWORD_HASH="${hash}"`)
    console.log(`ADMIN_PASSWORD_SALT="${salt}"`)
  }
  console.log('\nGuarde a senha num local seguro. Não é possível recuperá-la.')
}

main()
