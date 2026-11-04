/**
 * `pnpm seed`          → seeds the demo once (no-op afterwards)
 * `pnpm seed:missing`  → also re-creates demo records you deleted (never overwrites anything)
 * Runs through `payload run`, which imports this module, hence the top-level await.
 */
import { getPayload } from 'payload'

import config from '../payload.config'
import { seed } from './seed'

async function main() {
  const addMissing = process.env.SEED_MISSING === '1'
  const payload = await getPayload({ config })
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
