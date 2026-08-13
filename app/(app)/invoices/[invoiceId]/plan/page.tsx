import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import {
  Badge,
  Breadcrumb,
  Card,
  PageHeader,
  Progress,
  StatGrid,
  Tabs,
  ui,
} from '@/components/ui'
import { PLAN_LABEL, planTone } from '@/components/ui/status'
import { getInvoice, getPlan } from '@/lib/data/billing'
import { getActiveOrg } from '@/lib/org/active'
import { frDate, money, percent } from '@/lib/format'

type Params = { params: Promise<{ invoiceId: string }> }

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { invoiceId } = await params
  return { title: `Échéancier ${decodeURIComponent(invoiceId)}` }
}

export default async function PlanPage({ params }: Params) {
  const { invoiceId } = await params
  const num = decodeURIComponent(invoiceId)
  const org = await getActiveOrg()
  const invoice = getInvoice(org.id, num)
  const plan = getPlan(org.id, num)
  if (!invoice || !plan) notFound()

  const collected = plan.reduce((sum, r) => sum + r.covered, 0)
  const scheduled = plan.reduce((sum, r) => sum + r.amount, 0)
  const late = plan.filter((r) => r.status === 'Overdue')
  const nextDue = plan.find((r) => r.status === 'Scheduled' || r.status === 'Partial')

  return (
    <>
      <Breadcrumb
        items={[
          { label: 'Factures', href: '/invoices' },
          { label: num, href: `/invoices/${num}` },
          { label: 'Échéancier' },
        ]}
      />

      <PageHeader title={`Échéancier · ${num}`} subtitle={`${invoice.client} · ${org.legal}`} />

      <StatGrid
        stats={[
          { label: 'Valeur du plan', value: money(scheduled), unit: org.base },
          {
            label: 'Encaissé',
            value: money(collected),
            unit: org.base,
            tone: 'primary',
            sub: `${percent(scheduled ? (collected / scheduled) * 100 : 0)} du plan`,
          },
          { label: 'Reste à encaisser', value: money(scheduled - collected), unit: org.base },
          {
            label: 'Échéances en retard',
            value: String(late.length),
            tone: late.length ? 'danger' : 'default',
            sub: nextDue ? `Prochaine : ${nextDue.month}` : 'Plan soldé',
          },
        ]}
      />

      <div style={{ marginBottom: 'var(--oc-space-5)' }}>
        <Tabs
          items={[
            { label: 'Document', href: `/invoices/${num}` },
            { label: 'Échéancier', href: `/invoices/${num}/plan`, active: true },
          ]}
        />
      </div>

      <Card title="Avancement">
        <Progress value={scheduled ? (collected / scheduled) * 100 : 0} />
      </Card>

      <div style={{ height: 'var(--oc-space-3)' }} />

      <Card title="Échéances" flush>
        <div className={ui.tableWrap}>
          <table className={ui.table}>
            <thead>
              <tr>
                <th>Échéance</th>
                <th>Mois</th>
                <th>Statut</th>
                <th className={ui.numeric}>Montant</th>
                <th className={ui.numeric}>Couvert</th>
                <th className={ui.numeric}>Reste</th>
              </tr>
            </thead>
            <tbody>
              {plan.map((row) => (
                <tr key={row.label}>
                  <td style={{ fontWeight: 500 }}>{row.label}</td>
                  <td className={ui.nowrap}>{frDate(row.month)}</td>
                  <td>
                    <Badge tone={planTone(row.status)}>{PLAN_LABEL[row.status]}</Badge>
                  </td>
                  <td className={ui.numeric}>{money(row.amount)}</td>
                  <td className={ui.numeric}>{money(row.covered)}</td>
                  <td className={ui.numeric} style={{ fontWeight: 600 }}>
                    {money(row.amount - row.covered)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className={ui.cardList}>
          {plan.map((row) => (
            <div key={row.label} className={ui.cardRow}>
              <div className={ui.cardRowTop}>
                <span className={ui.cardRowTitle}>{row.label}</span>
                <Badge tone={planTone(row.status)}>{PLAN_LABEL[row.status]}</Badge>
              </div>
              <div className={ui.cardRowFields}>
                <div className={ui.cardRowField}>
                  <span className={ui.cardRowKey}>Mois</span>
                  <span className={ui.cardRowValue}>{frDate(row.month)}</span>
                </div>
                <div className={ui.cardRowField}>
                  <span className={ui.cardRowKey}>Montant</span>
                  <span className={ui.cardRowValue}>{money(row.amount)}</span>
                </div>
                <div className={ui.cardRowField}>
                  <span className={ui.cardRowKey}>Couvert</span>
                  <span className={ui.cardRowValue}>{money(row.covered)}</span>
                </div>
                <div className={ui.cardRowField}>
                  <span className={ui.cardRowKey}>Reste</span>
                  <span className={ui.cardRowValue}>{money(row.amount - row.covered)}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </Card>
    </>
  )
}
