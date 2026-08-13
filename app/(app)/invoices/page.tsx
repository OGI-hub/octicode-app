import type { Metadata } from 'next'
import Link from 'next/link'
import { Badge, ButtonLink, Card, PageHeader, StatGrid, ui } from '@/components/ui'
import { INVOICE_LABEL, invoiceTone } from '@/components/ui/status'
import { getInvoices, getInvoicesWithPlan } from '@/lib/data/billing'
import { getActiveOrg } from '@/lib/org/active'
import { frDate, money, plural } from '@/lib/format'

export const metadata: Metadata = { title: 'Factures' }

export default async function InvoicesPage() {
  const org = await getActiveOrg()
  const invoices = getInvoices(org.id)
  const withPlan = new Set(getInvoicesWithPlan(org.id).map((i) => i.num))

  const total = invoices.reduce((sum, i) => sum + i.total, 0)
  const paid = invoices.reduce((sum, i) => sum + i.paid, 0)
  const balance = total - paid
  const overdue = invoices.filter((i) => i.status === 'Overdue')

  return (
    <>
      <PageHeader
        title="Factures"
        subtitle={`${plural(invoices.length, 'facture émise', 'factures émises')} · ${org.legal}`}
        actions={<ButtonLink href="/invoices/new">Nouvelle facture</ButtonLink>}
      />

      <StatGrid
        stats={[
          { label: 'Total facturé', value: money(total), unit: org.base },
          { label: 'Encaissé', value: money(paid), unit: org.base, tone: 'primary' },
          { label: 'Reste dû', value: money(balance), unit: org.base },
          {
            label: 'En retard',
            value: money(overdue.reduce((sum, i) => sum + i.balance, 0)),
            unit: org.base,
            tone: overdue.length ? 'danger' : 'default',
            sub: `${plural(overdue.length, 'facture', 'factures')}`,
          },
        ]}
      />

      <Card title="Toutes les factures" flush>
        <div className={ui.tableWrap}>
          <table className={ui.table}>
            <thead>
              <tr>
                <th>Facture</th>
                <th>Client</th>
                <th>Échéance</th>
                <th>Statut</th>
                <th>Échéancier</th>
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
                  <td>{invoice.client}</td>
                  <td className={ui.nowrap}>{frDate(invoice.due)}</td>
                  <td>
                    <Badge tone={invoiceTone(invoice.status)}>{INVOICE_LABEL[invoice.status]}</Badge>
                  </td>
                  <td>
                    {withPlan.has(invoice.num) ? (
                      <Link href={`/invoices/${invoice.num}/plan`} className={ui.rowLink}>
                        Voir
                      </Link>
                    ) : (
                      <span className={ui.muted}>—</span>
                    )}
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
