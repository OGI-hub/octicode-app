import type { Metadata } from 'next'
import { Breadcrumb, PageHeader } from '@/components/ui'
import { DocumentForm } from '@/components/ui/DocumentForm'
import { getClients, getInvoices, getLineItems } from '@/lib/data/billing'
import { getActiveOrg } from '@/lib/org/active'

export const metadata: Metadata = { title: 'Nouvelle facture' }

export default async function NewInvoicePage() {
  const org = await getActiveOrg()
  const invoices = getInvoices(org.id)

  // Numérotation : on incrémente le plus grand suffixe existant plutôt que de
  // compter les factures — supprimer une facture ne doit pas réattribuer son numéro.
  const highest = invoices.reduce((max, i) => {
    const n = Number(i.num.split('-').pop())
    return Number.isFinite(n) && n > max ? n : max
  }, 0)
  const nextNumber = `INV-2026-${String(highest + 1).padStart(4, '0')}`

  return (
    <>
      <Breadcrumb items={[{ label: 'Factures', href: '/invoices' }, { label: 'Nouvelle' }]} />
      <PageHeader
        title="Nouvelle facture"
        subtitle={`Émise par ${org.legal} · ${org.base}`}
      />
      <DocumentForm
        kind="Facture"
        org={org}
        clients={getClients(org.id)}
        template={getLineItems()}
        nextNumber={nextNumber}
      />
    </>
  )
}
