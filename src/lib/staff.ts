/** Server-only: who is logged in on a staff page or route (Payload's cookie session). */
import config from '@payload-config'
import { headers as nextHeaders } from 'next/headers'
import { getPayload, type Payload } from 'payload'

import { canScan, isEditor } from '@/access'
import type { User } from '@/payload-types'

export type Staff = { payload: Payload; user: User | null; scanner: boolean; editor: boolean }

export async function getStaff(): Promise<Staff> {
  const payload = await getPayload({ config })
  const { user } = await payload.auth({ headers: await nextHeaders() })
  const staff = user && user.collection === 'users' ? (user as User) : null
  return { payload, user: staff, scanner: canScan(staff), editor: isEditor(staff) }
}

/** JSON reply that is never cached by the browser or a CDN. */
export const noStore = (body: unknown, status = 200) =>
  Response.json(body, { status, headers: { 'Cache-Control': 'no-store' } })
