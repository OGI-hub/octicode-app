import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import {
  Badge,
  Breadcrumb,
  ButtonLink,
  Card,
  DefList,
  PageHeader,
  Progress,
  StatGrid,
  ui,
} from '@/components/ui'
import { InvoiceRef } from '@/components/ui/InvoiceRef'
import {
  INVOICE_LABEL,
  METHOD_LABEL,
  QUOTE_LABEL,
  invoiceTone,
  quoteTone,
} from '@/components/ui/status'
import {
  getClient,
  getInvoicesForClient,
  getPaymentsForClient,
  getQuotesForClient,
} from '@/lib/data/billing'
import { getActiveOrg } from '@/lib/org/active'
import { frDate, money, percent } from '@/lib/format'

type Params = { params: Promise<{ clientId: string }> }

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { clientId } = await params
  const org = await getActiveOrg()
  const client = getClient(org.id, clientId)
  return { title: client?.name ?? 'Client' }
}

export default async function ClientPage({ params }: Params) {
  const { clientId } = await params
  const org = await getActiveOrg()
  const client = getClient(org.id, clientId)
  if (!client) notFound()

  const invoices = getInvoicesForClient(org.id, client.name)
  const quotes = getQuotesForClient(org.id, client.name)
  const payments = getPaymentsForClient(org.id, client.name)
  const collectionRate = client.invoiced ? (client.paid / client.invoiced) * 100 : 0

  return (
    <>
      <Breadcrumb items={[{ label: 'Clients', href: '/clients' }, { label: client.name }]} />

      <PageHeader
        title={client.name}
        subtitle={`${client.contact} · ${client.email} · ${client.phone}`}
        actions={
          <>
            <ButtonLink href="/quotes/new" variant="outline">
              Nouveau devis
            </ButtonLink>
            <ButtonLink href="/invoices/new">Nouvelle facture</ButtonLink>
          </>
        }
      />

      <StatGrid
        stats={[
          { label: 'Total facturé', value: money(client.invoiced), unit: org.base },
          {
            label: 'Encaissé',
            value: money(client.paid),
            unit: org.base,
            tone: 'primary',
            sub: `${percent(collectionRate)} du facturé`,
          },
          { label: 'En attente', value: money(client.outstanding), unit: org.base },
          {
            label: 'En retard',
            value: client.overdue ? money(client.overdue) : '—',
            unit: client.overdue ? org.base : undefined,
            tone: client.overdue ? 'danger' : 'default',
            sub: client.overdue ? `Échéance du ${frDate(client.nextDue)}` : 'Aucun retard',
          },
        ]}
      />

      <Card title="Taux d'encaissement">
        <div style={{ marginBottom: 'var(--oc-space-4)' }}>
          <Progress value={collectionRate} />
        </div>
        <DefList
          items={[
            { term: 'Entité facturante', value: org.legal },
            { term: 'Devise', value: org.base },
            { term: 'Prochaine échéance', value: client.nextDue },
            { term: 'Documents', value: `${quotes.length} devis · ${invoices.length} factures` },
          ]}
        />
      </Card>

      <div style={{ height: 'var(--oc-space-3)' }} />

      <Card title="Factures" flush>
        <div className={ui.tableWrap}>
          <table className={ui.table}>
            <thead>
              <tr>
                <th>Facture</th>
                <th>Échéance</th>
                <th>Statut</th>
                <th className={ui.numeric}>Total</th>
                <th className={ui.numeric}>Payé</th>
                <th className={ui.numeric}>Solde</th>
              </tr>
            </thead>
            <tbody>
              {invoices.map((invoice) => (
                <tr key={invoice.num}>
                  <td>
                    <Link href={`/invoices/${invoice.num}`} className={ui.rowLink}>
                      {invoice.num}
                    </Link>
                  </td>
                  <td className={ui.nowrap}>{frDate(invoice.due)}</td>
                  <td>
                    <Badge tone={invoiceTone(invoice.status)}>{INVOICE_LABEL[invoice.status]}</Badge>
                  </td>
                  <td className={ui.numeric}>{money(invoice.total)}</td>
                  <td className={ui.numeric}>{money(invoice.paid)}</td>
                  <td className={ui.numeric} style={{ fontWeight: 600 }}>
                    {money(invoice.balance)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className={ui.cardList}>
          {invoices.map((invoice) => (
            <div key={invoice.num} className={ui.cardRow}>
              <div className={ui.cardRowTop}>
                <Link href={`/invoices/${invoice.num}`} className={ui.cardRowTitle}>
                  {invoice.num}
                </Link>
                <Badge tone={invoiceTone(invoice.status)}>{INVOICE_LABEL[invoice.status]}</Badge>
              </div>
              <div className={ui.cardRowFields}>
                <div className={ui.cardRowField}>
                  <span className={ui.cardRowKey}>Échéance</span>
                  <span className={ui.cardRowValue}>{frDate(invoice.due)}</span>
                </div>
                <div className={ui.cardRowField}>
                  <span className={ui.cardRowKey}>Solde</span>
                  <span className={ui.cardRowValue}>{money(invoice.balance)}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </Card>

      <div style={{ height: 'var(--oc-space-3)' }} />

      <div className={ui.grid2}>
        <Card title="Devis" flush>
          <div className={ui.cardList} style={{ display: 'flex' }}>
            {quotes.length === 0 ? (
              <div className={ui.empty}>
                <p className={ui.emptyTitle}>Aucun devis</p>
              </div>
            ) : (
              quotes.map((quote) => (
                <div key={quote.num} className={ui.cardRow}>
                  <div className={ui.cardRowTop}>
                    <Link href={`/quotes/${quote.num}`} className={ui.cardRowTitle}>
                      {quote.num}
                    </Link>
                    <Badge tone={quoteTone(quote.status)}>{QUOTE_LABEL[quote.status]}</Badge>
                  </div>
                  <div className={ui.cardRowFields}>
                    <div className={ui.cardRowField}>
                      <span className={ui.cardRowKey}>Montant</span>
                      <span className={ui.cardRowValue}>
                        {money(quote.amount)} {org.base}
                      </span>
                    </div>
                    <div className={ui.cardRowField}>
                      <span className={ui.cardRowKey}>Expire le</span>
                      <span className={ui.cardRowValue}>{frDate(quote.expiry)}</span>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </Card>

        <Card title="Paiements reçus" flush>
          <div className={ui.cardList} style={{ display: 'flex' }}>
            {payments.length === 0 ? (
              <div className={ui.empty}>
                <p className={ui.emptyTitle}>Aucun paiement</p>
              </div>
            ) : (
              payments.map((payment) => (
                <div key={`${payment.invoice}-${payment.ref}`} className={ui.cardRow}>
                  <div className={ui.cardRowTop}>
                    <span className={ui.cardRowTitle}>{frDate(payment.date)}</span>
                    <span style={{ fontWeight: 600 }}>
                      {money(payment.amount)} {org.base}
                    </span>
                  </div>
                  <div className={ui.cardRowFields}>
                    <div className={ui.cardRowField}>
                      <span className={ui.cardRowKey}>Facture</span>
                      <InvoiceRef
                        orgId={org.id}
                        num={payment.invoice}
                        className={ui.cardRowValue}
                      />
                    </div>
                    <div className={ui.cardRowField}>
                      <span className={ui.cardRowKey}>Moyen</span>
                      <span className={ui.cardRowValue}>
                        {METHOD_LABEL[payment.method] ?? payment.method}
                      </span>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </Card>
      </div>
    </>
  )
}
