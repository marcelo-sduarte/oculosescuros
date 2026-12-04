import { DoorScanner } from '@/components/portaria/DoorScanner'
import { StaffLogin } from '@/components/portaria/StaffLogin'
import { EVENT, doorStats } from '@/lib/tickets'
import { getStaff } from '@/lib/staff'

export const dynamic = 'force-dynamic'

const eventLabel = () => {
  const day = new Intl.DateTimeFormat('pt-PT', { day: '2-digit', month: 'long', year: 'numeric', timeZone: 'UTC' })
    .format(new Date(`${EVENT.date}T12:00:00Z`))
  return `${day} · ${EVENT.time.replace(':00', 'h')}`
}

export default async function PortariaPage() {
  const { payload, user, scanner, editor } = await getStaff()
  const event = { name: EVENT.name, label: eventLabel() }

  if (!user) return <StaffLogin event={event} />
  // Password accepted, but this account also uses an authenticator app.
  if (!scanner) return <StaffLogin event={event} needsCode />

  return (
    <DoorScanner
      event={event}
      staffName={user.name || user.email}
      editor={editor}
      initialStats={await doorStats(payload)}
    />
  )
}
