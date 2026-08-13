'use server'

import { cookies } from 'next/headers'
import { revalidatePath } from 'next/cache'
import { isOrgId } from '@/lib/data/orgs'
import { ORG_COOKIE } from './active'
import { FOUNDER_COOKIE } from './founder'
import { FOUNDERS } from '@/lib/founders'

export async function switchOrg(orgId: string): Promise<void> {
  if (!isOrgId(orgId)) return
  const store = await cookies()
  store.set(ORG_COOKIE, orgId, {
    path: '/',
    maxAge: 60 * 60 * 24 * 365,
    sameSite: 'lax',
  })
  revalidatePath('/', 'layout')
}

/**
 * Bascule de point de vue entre les deux fondateurs.
 *
 * Ce n'est pas de l'authentification — il n'y en a pas. C'est un choix de
 * perspective : savoir au nom de qui on enregistre une action, et voir
 * l'application telle que l'autre la voit.
 */
export async function switchFounder(founderId: string): Promise<void> {
  if (!FOUNDERS.some((f) => f.id === founderId)) return
  const store = await cookies()
  store.set(FOUNDER_COOKIE, founderId, {
    path: '/',
    maxAge: 60 * 60 * 24 * 365,
    sameSite: 'lax',
  })
  revalidatePath('/', 'layout')
}
