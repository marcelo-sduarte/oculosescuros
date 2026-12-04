import { doorStats } from '@/lib/tickets'
import { getStaff, noStore } from '@/lib/staff'

export const dynamic = 'force-dynamic'

/** Counters and latest entries, polled by every phone at the door so they stay in sync. */
export async function GET() {
  const { payload, user, scanner } = await getStaff()
  if (!user || !scanner) return noStore({ error: 'Sessão terminada. Entre de novo.' }, 401)
  return noStore({ stats: await doorStats(payload) })
}
