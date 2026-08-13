import { AppShell } from '@/components/shell/AppShell'
import type { SearchEntry } from '@/components/shell/Topbar'
import { getOrgs } from '@/lib/data/orgs'
import { getActiveOrg } from '@/lib/org/active'
import { getActiveFounder } from '@/lib/org/founder'
import { getClients, getInvoices, getPayments, getQuotes } from '@/lib/data/billing'
import { money } from '@/lib/format'

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const org = await getActiveOrg()
  const founder = await getActiveFounder()

  const clients = getClients(org.id)
  const quotes = getQuotes(org.id)
  const invoices = getInvoices(org.id)
  const payments = getPayments(org.id)

  const counts = {
    clients: clients.length,
    quotes: quotes.length,
    invoices: invoices.length,
    payments: payments.length,
  }

  // L'index de recherche est construit côté serveur : à cette volumétrie, le
  // filtrage se fait en mémoire côté client sans appel réseau.
  const searchEntries: SearchEntry[] = [
    ...clients.map((c) => ({
      kind: 'Client',
      label: c.name,
      meta: `${money(c.outstanding)} ${org.base} en attente`,
      href: `/clients/${c.id}`,
    })),
    ...invoices.map((i) => ({
      kind: 'Facture',
      label: `${i.num} · ${i.client}`,
      meta: `${money(i.balance)} ${org.base} dû`,
      href: `/invoices/${i.num}`,
    })),
    ...quotes.map((q) => ({
      kind: 'Devis',
      label: `${q.num} · ${q.client}`,
      meta: q.status,
      href: `/quotes/${q.num}`,
    })),
  ]

  return (
    <AppShell org={org} founder={founder} orgs={getOrgs()} counts={counts} searchEntries={searchEntries}>
      {children}
    </AppShell>
  )
}
