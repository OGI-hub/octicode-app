import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { Badge, Breadcrumb, ButtonLink, PageHeader, StatGrid, Tabs, ui } from '@/components/ui'
import { DocumentSheet } from '@/components/ui/DocumentSheet'
import { INVOICE_LABEL, invoiceTone } from '@/components/ui/status'
import {
  getClients,
  getInvoice,
  getLineItems,
  getPaymentsForInvoice,
  getPlan,
} from '@/lib/data/billing'
import { getActiveOrg } from '@/lib/org/active'
import { frDate, money, percent } from '@/lib/format'
import type { LineItem } from '@/lib/data/types'

type Params = { params: Promise<{ invoiceId: string }> }

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { invoiceId } = await params
  return { title: decodeURIComponent(invoiceId) }
}

export default async function InvoicePage({ params }: Params) {
  const { invoiceId } = await params
  const num = decodeURIComponent(invoiceId)
  const org = await getActiveOrg()
  const invoice = getInvoice(org.id, num)
  if (!invoice) notFound()

  const client = getClients(org.id).find((c) => c.name === invoice.client)
  const payments = getPaymentsForInvoice(org.id, num)
  const hasPlan = getPlan(org.id, num) !== null

  // Les lignes du prototype sont un gabarit : on les met à l'échelle du total
  // réel de la facture pour que le document reste cohérent avec le tableau.
  const template = getLineItems()
  const templateTotal = template.reduce((sum, i) => sum + i.total, 0)
  const ratio = templateTotal ? invoice.total / templateTotal : 1
  const items: LineItem[] = template.map((i) => ({
    ...i,
    price: Math.round(i.price * ratio),
    disc: Math.round(i.disc * ratio),
    total: Math.round(i.total * ratio),
  }))

  return (
    <>
      <Breadcrumb items={[{ label: 'Factures', href: '/invoices' }, { label: num }]} />

      <PageHeader
        title={num}
        subtitle={`${invoice.client} · échéance le ${frDate(invoice.due)}`}
        actions={
          <>
            {hasPlan ? (
              <ButtonLink href={`/invoices/${num}/plan`} variant="outline">
                Échéancier
              </ButtonLink>
            ) : null}
            <ButtonLink href="/payments" variant="primary">
              Enregistrer un paiement
            </ButtonLink>
          </>
        }
      />

      <StatGrid
        stats={[
          { label: 'Total', value: money(invoice.total), unit: org.base },
          {
            label: 'Payé',
            value: money(invoice.paid),
            unit: org.base,
            tone: 'primary',
            sub: `${percent(invoice.total ? (invoice.paid / invoice.total) * 100 : 0)} réglé`,
          },
          {
            label: 'Solde dû',
            value: money(invoice.balance),
            unit: org.base,
            tone: invoice.status === 'Overdue' ? 'danger' : 'default',
          },
          {
            label: 'Statut',
            value: INVOICE_LABEL[invoice.status],
            sub: `${payments.length} paiement${payments.length > 1 ? 's' : ''} rapproché${payments.length > 1 ? 's' : ''}`,
          },
        ]}
      />

      <div style={{ marginBottom: 'var(--oc-space-5)' }}>
        <Tabs
          items={[
            { label: 'Document', href: `/invoices/${num}`, active: true },
            ...(hasPlan ? [{ label: 'Échéancier', href: `/invoices/${num}/plan` }] : []),
          ]}
        />
      </div>

      <div style={{ marginBottom: 'var(--oc-space-4)' }}>
        <Badge tone={invoiceTone(invoice.status)}>{INVOICE_LABEL[invoice.status]}</Badge>
      </div>

      <DocumentSheet
        kind="Facture"
        num={num}
        org={org}
        client={
          client ?? { name: invoice.client, contact: '—', email: '—', phone: '—' }
        }
        items={items}
        issued="01 août 2026"
        dueLabel="Échéance le"
        due={frDate(invoice.due)}
      />

      {payments.length > 0 ? (
        <div style={{ marginTop: 'var(--oc-space-5)', maxWidth: 900 }}>
          <div className={ui.card}>
            <div className={ui.cardHeader}>
              <h2 className={ui.cardTitle}>Paiements rapprochés</h2>
            </div>
            <div className={ui.cardList} style={{ display: 'flex' }}>
              {payments.map((p) => (
                <div key={p.ref} className={ui.cardRow}>
                  <div className={ui.cardRowTop}>
                    <span className={ui.cardRowTitle}>{frDate(p.date)}</span>
                    <span style={{ fontWeight: 600 }}>
                      {money(p.amount)} {org.base}
                    </span>
                  </div>
                  <div className={ui.cardRowFields}>
                    <div className={ui.cardRowField}>
                      <span className={ui.cardRowKey}>Référence</span>
                      <span className={ui.cardRowValue}>{p.ref}</span>
                    </div>
                    <div className={ui.cardRowField}>
                      <span className={ui.cardRowKey}>Enregistré par</span>
                      <span className={ui.cardRowValue}>{p.by}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      ) : null}
    </>
  )
}
