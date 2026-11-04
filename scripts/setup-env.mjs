// Creates .env from .env.example with a freshly generated PAYLOAD_SECRET.
// Never overwrites an existing .env and never prints the secret.
import { randomBytes } from 'node:crypto'
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'

const envPath = new URL('../.env', import.meta.url)
const examplePath = new URL('../.env.example', import.meta.url)

mkdirSync(new URL('../data/', import.meta.url), { recursive: true })

if (existsSync(envPath)) {
  console.log('.env already exists: left untouched.')
} else {
  const secret = randomBytes(32).toString('hex')
  const env = readFileSync(examplePath, 'utf8').replace(/^PAYLOAD_SECRET=.*$/m, `PAYLOAD_SECRET=${secret}`)
  writeFileSync(envPath, env, { mode: 0o600 })
  console.log('Created .env with a new random PAYLOAD_SECRET (not shown).')
}
