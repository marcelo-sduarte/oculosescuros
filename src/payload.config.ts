import { sqliteAdapter } from '@payloadcms/db-sqlite'
import { en } from '@payloadcms/translations/languages/en'
import { pt } from '@payloadcms/translations/languages/pt'
import path from 'path'
import { buildConfig } from 'payload'
import sharp from 'sharp'
import { fileURLToPath } from 'url'

import { Availability } from './collections/Availability'
import { Concerts } from './collections/Concerts'
import { Media } from './collections/Media'
import { Members } from './collections/Members'
import { Releases } from './collections/Releases'
import { Users } from './collections/Users'
import { Videos } from './collections/Videos'
import { Site } from './globals/Site'
import { migrations } from './migrations'

const filename = fileURLToPath(import.meta.url)
const dirname = path.dirname(filename)

export default buildConfig({
  serverURL: process.env.NEXT_PUBLIC_SERVER_URL || '',
  admin: {
    user: Users.slug,
    importMap: { baseDir: path.resolve(dirname) },
    meta: { titleSuffix: ' · Óculos Escuros' },
  },
  i18n: { supportedLanguages: { pt, en }, fallbackLanguage: 'pt' },
  collections: [Concerts, Availability, Releases, Videos, Members, Media, Users],
  globals: [Site],
  secret: process.env.PAYLOAD_SECRET || '',
  graphQL: { disable: true },
  typescript: { outputFile: path.resolve(dirname, 'payload-types.ts') },
  db: sqliteAdapter({
    client: { url: process.env.DATABASE_URL || 'file:./data/oculos-escuros.db' },
    // Schema changes go through migrations (src/migrations), in development too.
    push: false,
    migrationDir: path.resolve(dirname, 'migrations'),
    // `next start` applies pending migrations on boot.
    prodMigrations: migrations,
  }),
  sharp,
})
