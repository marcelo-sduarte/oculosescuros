import { EVENT, entriesCsv } from '@/lib/tickets'
import { getStaff } from '@/lib/staff'

export const dynamic = 'force-dynamic'

/** Editors only: every ticket and when it entered, for Excel. */
export async function GET() {
  const { payload, editor } = await getStaff()
  if (!editor) return new Response('Só a administração pode exportar as entradas.', { status: 403 })
  return new Response(await entriesCsv(payload), {
    headers: {
      'Content-Type': 'text/csv; charset=utf-8',
      'Content-Disposition': `attachment; filename="entradas_${EVENT.id}.csv"`,
      'Cache-Control': 'no-store',
    },
  })
}
