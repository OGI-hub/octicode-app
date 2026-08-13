import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { Badge, Breadcrumb, ButtonLink, PageHeader, StatGrid } from '@/components/ui'
import { DocumentSheet } from '@/components/ui/DocumentSheet'
import { QUOTE_LABEL, quoteTone } from '@/components/ui/status'
import { getClients, getLineItems, getQuote } from '@/lib/data/billing'
import { getActiveOrg } from '@/lib/org/active'
import { frDate, money } from '@/lib/format'
import type { LineItem } from '@/lib/data/types'

type Params = { params: Promise<{ quoteId: string }> }

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { quoteId } = await params
  return { title: decodeURIComponent(quoteId) }
}

export default async function QuotePage({ params }: Params) {
  const { quoteId } = await params
  const num = decodeURIComponent(quoteId)
  const org = await getActiveOrg()
  const quote = getQuote(org.id, num)
  if (!quote) notFound()

  const client = getClients(org.id).find((c) => c.name === quote.client)

  const template = getLineItems()
  const templateTotal = template.reduce((sum, i) => sum + i.total, 0)
  const ratio = templateTotal ? quote.amount / templateTotal : 1
  const items: LineItem[] = template.map((i) => ({
    ...i,
    price: Math.round(i.price * ratio),
    disc: Math.round(i.disc * ratio),
    total: Math.round(i.total * ratio),
  }))

  const convertible = quote.status === 'Accepted' || quote.status === 'Sent'

  return (
    <>
      <Breadcrumb items={[{ label: 'Devis', href: '/quotes' }, { label: num }]} />

      <PageHeader
        title={num}
        subtitle={`${quote.client} · établi par ${quote.by}`}
        actions={
          convertible ? (
            <ButtonLink href={`/quotes/${num}/convert`}>Convertir en facture</ButtonLink>
          ) : undefined
        }
      />

      <StatGrid
        stats={[
          { label: 'Montant', value: money(quote.amount), unit: org.base },
          { label: 'Émis le', value: quote.date },
          { label: 'Expire le', value: quote.expiry },
          { label: 'Statut', value: QUOTE_LABEL[quote.status] },
        ]}
      />

      <div style={{ marginBottom: 'var(--oc-space-4)' }}>
        <Badge tone={quoteTone(quote.status)}>{QUOTE_LABEL[quote.status]}</Badge>
      </div>

      <DocumentSheet
        kind="Devis"
        num={num}
        org={org}
        client={client ?? { name: quote.client, contact: '—', email: '—', phone: '—' }}
        items={items}
        issued={frDate(quote.date)}
        dueLabel="Valable jusqu'au"
        due={frDate(quote.expiry)}
      />
    </>
  )
}
