#!/usr/bin/env tsx
import { randomBytes, randomInt, scrypt } from 'crypto'
import { promisify } from 'util'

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
  const password = process.argv[2] || generatePassword()
  const salt = randomBytes(16).toString('hex')
  const hash = (await scryptAsync(password, salt, 64)) as Buffer

  console.log('\nSenha de administrador:')
  console.log('  ' + password)
  console.log('\nAdicione ao .env:')
  console.log(`ADMIN_PASSWORD_HASH="${hash.toString('hex')}"`)
  console.log(`ADMIN_PASSWORD_SALT="${salt}"`)
  console.log('\nGuarde a senha num local seguro. Não é possível recuperá-la.')
}

main()