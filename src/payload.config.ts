import { sqliteAdapter } from '@payloadcms/db-sqlite'
import { vercelBlobStorage } from '@payloadcms/storage-vercel-blob'
import { en } from '@payloadcms/translations/languages/en'
import { pt } from '@payloadcms/translations/languages/pt'
import path from 'path'
import { buildConfig } from 'payload'
import { payloadTotp } from 'payload-totp'
import sharp from 'sharp'
import { fileURLToPath } from 'url'

import { Availability } from './collections/Availability'
import { Concerts } from './collections/Concerts'
import { Media } from './collections/Media'
import { Members } from './collections/Members'
import { Releases } from './collections/Releases'
import { Tickets } from './collections/Tickets'
import { Users } from './collections/Users'
import { Videos } from './collections/Videos'
import { Site } from './globals/Site'
import { migrations } from './migrations'

const filename = fileURLToPath(import.meta.url)

/**
 * DATABASE_URL, or TURSO_DATABASE_URL as created by the Turso integration on Vercel.
 * Locally it falls back to a SQLite file; on Vercel there is no writable disk, so a missing URL fails clearly.
 */
function databaseUrl(): string {
  const url = process.env.DATABASE_URL || process.env.TURSO_DATABASE_URL
  if (url) return url
  if (process.env.VERCEL) {
    throw new Error('Falta DATABASE_URL (ou TURSO_DATABASE_URL) com o endereço libsql:// da base Turso nas variáveis da Vercel.')
  }
  return 'file:./data/oculos-escuros.db'
}
const dirname = path.dirname(filename)

export default buildConfig({
  serverURL: process.env.NEXT_PUBLIC_SERVER_URL || '',
  admin: {
    user: Users.slug,
    importMap: { baseDir: path.resolve(dirname) },
    meta: { titleSuffix: ' · Óculos Escuros' },
  },
  i18n: { supportedLanguages: { pt, en }, fallbackLanguage: 'pt' },
  collections: [Concerts, Availability, Releases, Videos, Members, Media, Tickets, Users],
  globals: [Site],
  secret: process.env.PAYLOAD_SECRET || '',
  graphQL: { disable: true },
  typescript: { outputFile: path.resolve(dirname, 'payload-types.ts') },
  db: sqliteAdapter({
    // Local file by default. On Vercel: a Turso (libSQL) URL, libsql://…, plus DATABASE_AUTH_TOKEN.
    client: { url: databaseUrl(), authToken: process.env.DATABASE_AUTH_TOKEN || process.env.TURSO_AUTH_TOKEN || undefined },
    // Schema changes go through migrations (src/migrations), in development too.
    push: false,
    migrationDir: path.resolve(dirname, 'migrations'),
    // `next start` applies pending migrations on boot.
    prodMigrations: migrations,
  }),
  sharp,
  plugins: [
    // On Vercel the disk is read-only, so uploads go to Vercel Blob when its token is set.
    // Files are still served through /api/media/file/… (same origin), like local uploads.
    vercelBlobStorage({
      enabled: Boolean(process.env.BLOB_READ_WRITE_TOKEN),
      collections: { media: true },
      token: process.env.BLOB_READ_WRITE_TOKEN,
    }),
    // Two-step login with an authenticator app, optional per account (/admin → account → Authenticator).
    // Its access wrapper is off: our own access rules (src/access) check the code step themselves,
    // so public pages keep working. Keep this plugin last.
    payloadTotp({
      collection: 'users',
      disableAccessWrapper: true,
      forceWhiteBackgroundOnQrCode: true,
      totp: { issuer: 'Óculos Escuros' },
    }),
  ],
})
