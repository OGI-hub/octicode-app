import type { Metadata } from 'next'
import { Card, PageHeader, StatGrid, ui } from '@/components/ui'
import { InvoiceRef } from '@/components/ui/InvoiceRef'
import { METHOD_LABEL } from '@/components/ui/status'
import { getInvoices, getOrphanPayments, getPayments } from '@/lib/data/billing'
import { getActiveOrg } from '@/lib/org/active'
import { frDate, money, plural } from '@/lib/format'

export const metadata: Metadata = { title: 'Paiements' }

export default async function PaymentsPage() {
  const org = await getActiveOrg()
  const payments = getPayments(org.id)
  const invoices = getInvoices(org.id)

  const orphans = getOrphanPayments(org.id)
  const total = payments.reduce((sum, p) => sum + p.amount, 0)
  const outstanding = invoices.reduce((sum, i) => sum + i.balance, 0)

  // Répartition par moyen de paiement : c'est l'information qui manque le plus
  // souvent au moment du rapprochement bancaire.
  const byMethod = payments.reduce<Record<string, number>>((acc, p) => {
    acc[p.method] = (acc[p.method] ?? 0) + p.amount
    return acc
  }, {})
  const methods = Object.entries(byMethod).sort((a, b) => b[1] - a[1])
  const topMethod = methods[0]

  return (
    <>
      <PageHeader
        title="Paiements"
        subtitle={`${plural(payments.length, 'paiement enregistré', 'paiements enregistrés')} · ${org.base}`}
      />

      <StatGrid
        stats={[
          { label: 'Total encaissé', value: money(total), unit: org.base, tone: 'primary' },
          { label: 'Reste à encaisser', value: money(outstanding), unit: org.base },
          {
            label: 'Paiement moyen',
            value: payments.length ? money(total / payments.length) : '—',
            unit: org.base,
          },
          {
            label: 'Moyen dominant',
            value: topMethod ? (METHOD_LABEL[topMethod[0]] ?? topMethod[0]) : '—',
            sub: topMethod ? `${money(topMethod[1])} ${org.base}` : undefined,
          },
        ]}
      />

      {orphans.length > 0 ? (
        <p className={ui.notice}>
          <span aria-hidden="true">⚠</span>
          <span>
            {orphans.length === 1
              ? "Un paiement est rattaché à une facture absente du référentiel"
              : `${orphans.length} paiements sont rattachés à des factures absentes du référentiel`}{' '}
            ({orphans.map((p) => p.invoice).join(', ')}). Le montant est bien compté dans le
            total encaissé, mais le rapprochement est à vérifier.
          </span>
        </p>
      ) : null}

      <Card title="Répartition par moyen de paiement">
        <div className={ui.stack}>
          {methods.map(([method, amount]) => (
            <div key={method}>
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  gap: 12,
                  marginBottom: 6,
                  fontSize: 'var(--oc-size-label)',
                }}
              >
                <span style={{ fontWeight: 500 }}>{METHOD_LABEL[method] ?? method}</span>
                <span className={ui.muted}>
                  {money(amount)} {org.base}
                </span>
              </div>
              <div className={ui.progressTrack}>
                <div
                  className={ui.progressFill}
                  style={{
                    width: `${total ? (amount / total) * 100 : 0}%`,
                    background: 'var(--oc-blue-primary)',
                  }}
                />
              </div>
            </div>
          ))}
        </div>
      </Card>

      <div style={{ height: 'var(--oc-space-3)' }} />

      <Card title="Historique" flush>
        <div className={ui.tableWrap}>
          <table className={ui.table}>
            <thead>
              <tr>
                <th>Date</th>
                <th>Client</th>
                <th>Facture</th>
                <th>Moyen</th>
                <th>Référence</th>
                <th>Enregistré par</th>
                <th className={ui.numeric}>Montant</th>
              </tr>
            </thead>
            <tbody>
              {payments.map((payment) => (
                <tr key={`${payment.invoice}-${payment.ref}`}>
                  <td className={ui.nowrap}>{frDate(payment.date)}</td>
                  <td>{payment.client}</td>
                  <td>
                    <InvoiceRef orgId={org.id} num={payment.invoice} />
                  </td>
                  <td>{METHOD_LABEL[payment.method] ?? payment.method}</td>
                  <td className={ui.muted}>{payment.ref}</td>
                  <td className={ui.muted}>{payment.by}</td>
                  <td className={ui.numeric} style={{ fontWeight: 600 }}>
                    {money(payment.amount)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className={ui.cardList}>
          {payments.map((payment) => (
            <div key={`${payment.invoice}-${payment.ref}`} className={ui.cardRow}>
              <div className={ui.cardRowTop}>
                <span className={ui.cardRowTitle}>{payment.client}</span>
                <span style={{ fontWeight: 600 }}>{money(payment.amount)}</span>
              </div>
              <div className={ui.cardRowFields}>
                <div className={ui.cardRowField}>
                  <span className={ui.cardRowKey}>Date</span>
                  <span className={ui.cardRowValue}>{frDate(payment.date)}</span>
                </div>
                <div className={ui.cardRowField}>
                  <span className={ui.cardRowKey}>Facture</span>
                  <InvoiceRef orgId={org.id} num={payment.invoice} className={ui.cardRowValue} />
                </div>
                <div className={ui.cardRowField}>
                  <span className={ui.cardRowKey}>Moyen</span>
                  <span className={ui.cardRowValue}>
                    {METHOD_LABEL[payment.method] ?? payment.method}
                  </span>
                </div>
                <div className={ui.cardRowField}>
                  <span className={ui.cardRowKey}>Référence</span>
                  <span className={ui.cardRowValue}>{payment.ref}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </Card>
    </>
  )
}
