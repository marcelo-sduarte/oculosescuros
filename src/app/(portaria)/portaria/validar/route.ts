import { checkIn, doorStats } from '@/lib/tickets'
import { getStaff, noStore } from '@/lib/staff'

export const dynamic = 'force-dynamic'

/** POST { code } → result of checking that QR in, plus the updated counters. */
export async function POST(req: Request) {
  const { payload, user, scanner } = await getStaff()
  if (!user || !scanner) return noStore({ error: 'Sessão terminada. Entre de novo.' }, 401)
  let code: unknown
  try {
    code = ((await req.json()) as { code?: unknown }).code
  } catch {
    return noStore({ error: 'Pedido inválido.' }, 400)
  }
  const result = await checkIn(payload, code, user.id)
  return noStore({ result, stats: await doorStats(payload) })
}
