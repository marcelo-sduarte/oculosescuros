import type { Access, FieldAccess } from 'payload'

/** Staff roles. `portaria` only scans tickets at the door; `admin` (or an account with no role yet) edits the site. */
export type StaffRole = 'admin' | 'portaria'

type MaybeUser = { collection?: string; role?: string | null; hasTotp?: boolean | null; _strategy?: string } | null | undefined

/**
 * Two-step login (payload-totp): an account that has an authenticator app set up only counts as
 * logged in once its code was entered (the session then comes from the "totp" strategy).
 */
export const totpDone = (user: MaybeUser): boolean =>
  Boolean(user) && (!user?.hasTotp || user?._strategy === 'totp' || user?._strategy === 'api-key')

/** True for site editors. Door staff are logged in but are not editors. */
export const isEditor = (user: MaybeUser): boolean => totpDone(user) && user?.role !== 'portaria'

/** True for anyone allowed to use the ticket scanner: editors and door staff. */
export const canScan = (user: MaybeUser): boolean => totpDone(user)

export const anyone: Access = () => true

/** Editors only. Door-staff accounts can log in but never change site content. */
export const authenticated: Access = ({ req }) => isEditor(req.user)

export const authenticatedField: FieldAccess = ({ req }) => isEditor(req.user)

/** Visitors only see published documents; editors also see drafts. */
export const publishedOrAuthenticated: Access = ({ req }) =>
  isEditor(req.user) ? true : { _status: { equals: 'published' } }

export const editorsOnly = {
  create: authenticated,
  update: authenticated,
  delete: authenticated,
}
