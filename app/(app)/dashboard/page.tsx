import type { Metadata } from 'next'
import Link from 'next/link'
import { Badge, ButtonLink, Card, DefList, PageHeader, Progress, StatGrid, ui } from '@/components/ui'
import { InvoiceRef } from '@/components/ui/InvoiceRef'
import { INVOICE_LABEL, invoiceTone } from '@/components/ui/status'
import { getInvoices, getKpi, getPayments, getQuotes } from '@/lib/data/billing'
import { getActiveOrg } from '@/lib/org/active'
import { frDate, money, percent, plural } from '@/lib/format'

export const metadata: Metadata = { title: 'Tableau de bord' }

export default async function DashboardPage() {
  const org = await getActiveOrg()
  const kpi = getKpi(org.id)
  const invoices = getInvoices(org.id)
  const payments = getPayments(org.id)
  const quotes = getQuotes(org.id)

  const overdue = invoices.filter((i) => i.status === 'Overdue')
  const awaiting = invoices.filter((i) => i.balance > 0)
  const pendingQuotes = quotes.filter((q) => q.status === 'Sent')

  const stats = [
    {
      label: 'Encaissé',
      value: money(kpi.col),
      unit: org.base,
      sub: `${percent(kpi.rate)} du total facturé`,
      tone: 'primary' as const,
    },
    {
      label: 'En attente',
      value: money(kpi.out),
      unit: org.base,
      sub: `${plural(awaiting.length, 'facture ouverte', 'factures ouvertes')}`,
    },
    {
      label: 'En retard',
      value: money(kpi.od),
      unit: org.base,
      sub: overdue.length
        ? `${plural(overdue.length, 'facture à relancer', 'factures à relancer')}`
        : 'Rien à relancer',
      tone: kpi.od > 0 ? ('danger' as const) : ('default' as const),
    },
    {
      label: 'Devis en attente',
      value: money(kpi.quo),
      unit: org.base,
      sub: `${plural(pendingQuotes.length, 'devis envoyé', 'devis envoyés')}`,
    },
  ]

  return (
    <>
      <PageHeader
        title="Tableau de bord"
        subtitle={`${org.name} · août 2026`}
        actions={
          <>
            <ButtonLink href="/quotes/new" variant="outline">
              Nouveau devis
            </ButtonLink>
            <ButtonLink href="/invoices/new">Nouvelle facture</ButtonLink>
          </>
        }
      />

      <StatGrid stats={stats} />

      <div className={ui.grid2}>
        <Card
          title="À relancer"
          subtitle="Factures dont l'échéance est passée"
          action={
            <Link href="/invoices" className={ui.rowLink}>
              Toutes les factures
            </Link>
          }
          flush
        >
          {overdue.length === 0 ? (
            <div className={ui.empty}>
              <p className={ui.emptyTitle}>Aucun retard</p>
              <p>Toutes les factures émises sont dans les délais.</p>
            </div>
          ) : (
            <div className={ui.cardList} style={{ display: 'flex' }}>
              {overdue.map((invoice) => (
                <div key={invoice.num} className={ui.cardRow}>
                  <div className={ui.cardRowTop}>
                    <Link href={`/invoices/${invoice.num}`} className={ui.cardRowTitle}>
                      {invoice.client}
                    </Link>
                    <Badge tone="danger">Échue le {frDate(invoice.due)}</Badge>
                  </div>
                  <div className={ui.cardRowFields}>
                    <div className={ui.cardRowField}>
                      <span className={ui.cardRowKey}>Facture</span>
                      <span className={ui.cardRowValue}>{invoice.num}</span>
                    </div>
                    <div className={ui.cardRowField}>
                      <span className={ui.cardRowKey}>Solde dû</span>
                      <span className={ui.cardRowValue}>
                        {money(invoice.balance)} {org.base}
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </Card>

        <Card
          title="Derniers encaissements"
          action={
            <Link href="/payments" className={ui.rowLink}>
              Tous les paiements
            </Link>
          }
          flush
        >
          <div className={ui.cardList} style={{ display: 'flex' }}>
            {payments.slice(0, 5).map((payment) => (
              <div key={`${payment.invoice}-${payment.ref}`} className={ui.cardRow}>
                <div className={ui.cardRowTop}>
                  <span className={ui.cardRowTitle}>{payment.client}</span>
                  <span style={{ fontWeight: 600 }}>
                    {money(payment.amount)} {org.base}
                  </span>
                </div>
                <div className={ui.cardRowFields}>
                  <div className={ui.cardRowField}>
                    <span className={ui.cardRowKey}>Facture</span>
                    <InvoiceRef orgId={org.id} num={payment.invoice} className={ui.cardRowValue} />
                  </div>
                  <div className={ui.cardRowField}>
                    <span className={ui.cardRowKey}>Reçu le</span>
                    <span className={ui.cardRowValue}>{frDate(payment.date)}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </Card>
      </div>

      <div style={{ height: 'var(--oc-space-3)' }} />

      <Card title="Encaissement du portefeuille">
        <div style={{ marginBottom: 'var(--oc-space-4)' }}>
          <Progress value={kpi.rate} />
        </div>
        <DefList
          items={[
            { term: 'Total facturé', value: `${money(kpi.inv)} ${org.base}` },
            { term: 'Encaissé', value: `${money(kpi.col)} ${org.base}` },
            { term: 'Reste à encaisser', value: `${money(kpi.out)} ${org.base}` },
            { term: 'Échéant sous 30 jours', value: `${money(kpi.due)} ${org.base}` },
          ]}
        />
      </Card>

      <div style={{ height: 'var(--oc-space-3)' }} />

      <Card title="Factures ouvertes" flush>
        <div className={ui.tableWrap}>
          <table className={ui.table}>
            <thead>
              <tr>
                <th>Facture</th>
                <th>Client</th>
                <th>Échéance</th>
                <th>Statut</th>
                <th className={ui.numeric}>Total</th>
                <th className={ui.numeric}>Solde</th>
              </tr>
            </thead>
            <tbody>
              {awaiting.map((invoice) => (
                <tr key={invoice.num}>
                  <td>
                    <Link href={`/invoices/${invoice.num}`} className={ui.rowLink}>
                      {invoice.num}
                    </Link>
                  </td>
                  <td>{invoice.client}</td>
                  <td className={ui.nowrap}>{frDate(invoice.due)}</td>
                  <td>
                    <Badge tone={invoiceTone(invoice.status)}>{INVOICE_LABEL[invoice.status]}</Badge>
                  </td>
                  <td className={ui.numeric}>{money(invoice.total)}</td>
                  <td className={ui.numeric} style={{ fontWeight: 600 }}>
                    {money(invoice.balance)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className={ui.cardList}>
          {awaiting.map((invoice) => (
            <div key={invoice.num} className={ui.cardRow}>
              <div className={ui.cardRowTop}>
                <Link href={`/invoices/${invoice.num}`} className={ui.cardRowTitle}>
                  {invoice.num}
                </Link>
                <Badge tone={invoiceTone(invoice.status)}>{INVOICE_LABEL[invoice.status]}</Badge>
              </div>
              <div className={ui.cardRowFields}>
                <div className={ui.cardRowField}>
                  <span className={ui.cardRowKey}>Client</span>
                  <span className={ui.cardRowValue}>{invoice.client}</span>
                </div>
                <div className={ui.cardRowField}>
                  <span className={ui.cardRowKey}>Échéance</span>
                  <span className={ui.cardRowValue}>{frDate(invoice.due)}</span>
                </div>
                <div className={ui.cardRowField}>
                  <span className={ui.cardRowKey}>Total</span>
                  <span className={ui.cardRowValue}>{money(invoice.total)}</span>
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
    </>
  )
}
