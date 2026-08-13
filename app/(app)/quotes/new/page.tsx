import type { Metadata } from 'next'
import { Breadcrumb, PageHeader } from '@/components/ui'
import { DocumentForm } from '@/components/ui/DocumentForm'
import { getClients, getLineItems, getQuotes } from '@/lib/data/billing'
import { getActiveOrg } from '@/lib/org/active'

export const metadata: Metadata = { title: 'Nouveau devis' }

export default async function NewQuotePage() {
  const org = await getActiveOrg()
  const quotes = getQuotes(org.id)

  const highest = quotes.reduce((max, q) => {
    const n = Number(q.num.split('-').pop())
    return Number.isFinite(n) && n > max ? n : max
  }, 0)
  const nextNumber = `QUO-2026-${String(highest + 1).padStart(3, '0')}`

  return (
    <>
      <Breadcrumb items={[{ label: 'Devis', href: '/quotes' }, { label: 'Nouveau' }]} />
      <PageHeader title="Nouveau devis" subtitle={`Émis par ${org.legal} · ${org.base}`} />
      <DocumentForm
        kind="Devis"
        org={org}
        clients={getClients(org.id)}
        template={getLineItems()}
        nextNumber={nextNumber}
      />
    </>
  )
}
