/**
 * `pnpm seed`          → seeds the demo once (no-op afterwards)
 * `pnpm seed:missing`  → also re-creates demo records you deleted (never overwrites anything)
 * `pnpm seed:band`     → real band content (photos, members, concerts, album) and takes the demo off the site
 * `pnpm seed:first`    → seed:band only on a brand-new database (no `seededAt` yet); used by the Vercel build
 * Runs through `payload run`, which imports this module, hence the top-level await.
 */
import { getPayload } from 'payload'

import config from '../payload.config'
import { seedBand } from './band'
import { seed } from './seed'

async function main() {
  const addMissing = process.env.SEED_MISSING === '1'
  const payload = await getPayload({ config })
  if (process.env.SEED_FIRST === '1') {
    const site = await payload.findGlobal({ slug: 'site', depth: 0 })
    if (site.seededAt) {
      payload.logger.info('Database already has content: first-run seed skipped.')
      process.exit(0)
    }
  }
  if (process.env.SEED_BAND === '1' || process.env.SEED_FIRST === '1') {
    const b = await seedBand(payload)
    const list = (r: Record<string, number>) => Object.entries(r).map(([k, n]) => `${k}: ${n}`).join(', ') || 'nothing'
    payload.logger.info(`Band content. Created → ${list(b.created)}. Demo taken off → ${list(b.unpublished)}.`)
    if (b.siteFieldsSet.length) payload.logger.info(`Site fields set: ${b.siteFieldsSet.join(', ')}.`)
    process.exit(0)
  }
  const r = await seed(payload, { addMissing })
  if (r.status === 'already-seeded') {
    payload.logger.info(`Demo already seeded on ${r.seededAt}. Nothing changed. Use "pnpm seed:missing" to restore deleted demo records.`)
  } else {
    const created = Object.entries(r.created).map(([k, n]) => `${k}: ${n}`).join(', ') || 'nothing new'
    payload.logger.info(`Seed done. Created → ${created}.`)
    if (r.siteFieldsFilled.length) payload.logger.info(`Site fields filled: ${r.siteFieldsFilled.join(', ')}.`)
    for (const s of r.skipped) payload.logger.warn(`Skipped ${s}.`)
  }
  process.exit(0)
}

await main().catch((err) => {
  console.error(err)
  process.exit(1)
})
