import { cookies } from 'next/headers'
import { DEFAULT_ORG, getOrg, isOrgId } from '@/lib/data/orgs'
import type { Org } from '@/lib/data/types'

export const ORG_COOKIE = 'oc-org'

/**
 * L'organisation active est portée par un cookie plutôt que par l'URL.
 *
 * Deux raisons : elle n'a pas à polluer chaque lien de l'application, et un
 * Server Component peut la lire directement sans qu'on la fasse descendre de
 * proche en proche. Le revers est qu'elle n'est pas partageable par URL —
 * acceptable ici, un lien vers une facture d'une autre entité n'a pas de sens.
 */
export async function getActiveOrg(): Promise<Org> {
  const store = await cookies()
  const value = store.get(ORG_COOKIE)?.value
  return getOrg(value && isOrgId(value) ? value : DEFAULT_ORG)
}
