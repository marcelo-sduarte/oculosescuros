import { randomBytes } from 'crypto'
import { mkdirSync, rmSync } from 'fs'
import path from 'path'
import type { Payload } from 'payload'

/** Boots Payload on a fresh SQLite file + media folder under .tmp-test/<name> and applies the migrations. */
export async function bootPayload(name: string) {
  const dir = path.resolve('.tmp-test', name)
  rmSync(dir, { recursive: true, force: true })
  mkdirSync(dir, { recursive: true })
  process.env.DATABASE_URL = `file:${path.join(dir, 'test.db')}`
  process.env.PAYLOAD_SECRET = randomBytes(24).toString('hex')
  process.env.PAYLOAD_MEDIA_DIR = path.join(dir, 'media')
  const { default: config } = await import('@payload-config')
  const { getPayload } = await import('payload')
  const { migrations } = await import('@/migrations')
  const payload = await getPayload({ config })
  // Generated migrations are typed with the SQLite adapter's args; migrate() takes the generic shape.
  await payload.db.migrate({ migrations: migrations as unknown as NonNullable<Parameters<Payload['db']['migrate']>[0]>['migrations'] })
  return { payload, dir }
}
