import { raw } from './source'
import type { CalendarEntry, Org, OrgId } from './types'

const orgs = raw.orgs as Org[]

export function getOrgs(): Org[] {
  return orgs
}

export function getOrg(id: OrgId): Org {
  const found = orgs.find((o) => o.id === id)
  if (!found) throw new Error(`Organisation inconnue : ${id}`)
  return found
}

export function isOrgId(value: string): value is OrgId {
  return orgs.some((o) => o.id === value)
}

export const DEFAULT_ORG: OrgId = 'octicode'

/** Échéances du mois, pour le calendrier d'encaissement. */
export function getCalendar(): CalendarEntry[] {
  const byDay = raw.calendar as Record<string, { client: string; amount: string; status: string }[]>
  return Object.entries(byDay).flatMap(([day, entries]) =>
    entries.map((e) => ({
      day: Number(day),
      client: e.client,
      amount: e.amount,
      status: e.status as CalendarEntry['status'],
    })),
  )
}
