import { cookies } from 'next/headers'
import { getFounder, type Founder } from '@/lib/founders'

export const FOUNDER_COOKIE = 'oc-founder'

export async function getActiveFounder(): Promise<Founder> {
  const store = await cookies()
  return getFounder(store.get(FOUNDER_COOKIE)?.value)
}
