import type { Metadata } from 'next'
import { Card, PageHeader, StatGrid, ui } from '@/components/ui'
import { getInvoices, getKpi, getPayments, getQuotes } from '@/lib/data/billing'
import { getPipeline, isOpen } from '@/lib/data/pipeline'
import { getProjects, marginOf } from '@/lib/data/delivery'
import { getChannels } from '@/lib/data/steering'
import { getActiveOrg } from '@/lib/org/active'
import { money, percent, plural } from '@/lib/format'

export const metadata: Metadata = { title: 'Rapports' }

export default async function ReportsPage() {
  const org = await getActiveOrg()
  const kpi = getKpi(org.id)
  const invoices = getInvoices(org.id)
  const payments = getPayments(org.id)
  const quotes = getQuotes(org.id)
  const pipeline = getPipeline(org.id)
  const projects = getProjects(org.id)
  const channels = getChannels(org.id)

  const won = pipeline.filter((o) => o.stage === 'Won')
  const lost = pipeline.filter((o) => o.stage === 'Lost')
  const decided = won.length + lost.length
  const accepted = quotes.filter((q) => q.status === 'Accepted')
  const revenue = projects.reduce((s, p) => s + p.revenue, 0)
  const cost = projects.reduce((s, p) => s + p.cost, 0)
  const spend = channels.reduce((s, c) => s + c.spend, 0)

  /** Un rapport = un bloc de lignes chiffrées, imprimable tel quel. */
  const sections = [
    {
      title: 'Commercial',
      rows: [
        ['Affaires ouvertes', String(pipeline.filter(isOpen).length)],
        ['Valeur du pipeline', `${money(pipeline.filter(isOpen).reduce((s, o) => s + o.value, 0))} ${org.base}`],
        ['Affaires gagnées', String(won.length)],
        ['Affaires perdues', String(lost.length)],
        ['Taux de réussite', decided ? percent((won.length / decided) * 100) : '—'],
        ['Valeur signée', `${money(won.reduce((s, o) => s + o.value, 0))} ${org.base}`],
        [
          'Panier moyen',
          won.length ? `${money(won.reduce((s, o) => s + o.value, 0) / won.length)} ${org.base}` : '—',
        ],
      ],
    },
    {
      title: 'Devis',
      rows: [
        ['Devis émis', String(quotes.length)],
        ['Montant chiffré', `${money(quotes.reduce((s, q) => s + q.amount, 0))} ${org.base}`],
        ['Devis acceptés', String(accepted.length)],
        ['Montant accepté', `${money(accepted.reduce((s, q) => s + q.amount, 0))} ${org.base}`],
        [
          'Taux d’acceptation',
          quotes.length ? percent((accepted.length / quotes.length) * 100) : '—',
        ],
      ],
    },
    {
      title: 'Facturation et encaissement',
      rows: [
        ['Factures émises', String(invoices.length)],
        ['Total facturé', `${money(kpi.inv)} ${org.base}`],
        ['Encaissé', `${money(kpi.col)} ${org.base}`],
        ['Taux d’encaissement', percent(kpi.rate)],
        ['Reste à encaisser', `${money(kpi.out)} ${org.base}`],
        ['En retard', `${money(kpi.od)} ${org.base}`],
        ['Paiements enregistrés', String(payments.length)],
        [
          'Paiement moyen',
          payments.length
            ? `${money(payments.reduce((s, p) => s + p.amount, 0) / payments.length)} ${org.base}`
            : '—',
        ],
      ],
    },
    {
      title: 'Livraison',
      rows: [
        ['Projets', String(projects.length)],
        ['Chiffre d’affaires projets', `${money(revenue)} ${org.base}`],
        ['Coût de production', `${money(cost)} ${org.base}`],
        ['Marge brute', `${money(revenue - cost)} ${org.base}`],
        ['Taux de marge', revenue ? percent(((revenue - cost) / revenue) * 100) : '—'],
        [
          'Projets sous 35 % de marge',
          String(projects.filter((p) => marginOf(p) < 35).length),
        ],
      ],
    },
    {
      title: 'Marketing',
      rows: [
        ['Dépense', `${money(spend)} ${org.base}`],
        ['Leads générés', String(channels.reduce((s, c) => s + c.leads, 0))],
        ['Affaires issues du marketing', String(channels.reduce((s, c) => s + c.deals, 0))],
        ['Revenu attribué', `${money(channels.reduce((s, c) => s + c.revenue, 0))} ${org.base}`],
        [
          'Retour sur dépense',
          spend ? `${(channels.reduce((s, c) => s + c.revenue, 0) / spend).toFixed(1)}×` : '—',
        ],
      ],
    },
  ]

  return (
    <>
      <PageHeader
        title="Rapports"
        subtitle={`Synthèse chiffrée · ${org.legal} · août 2026`}
      />

      <StatGrid
        stats={[
          { label: 'Total facturé', value: money(kpi.inv), unit: org.base },
          { label: 'Encaissé', value: money(kpi.col), unit: org.base, tone: 'primary' },
          {
            label: 'Marge brute',
            value: money(revenue - cost),
            unit: org.base,
            sub: revenue ? percent(((revenue - cost) / revenue) * 100) : undefined,
          },
          {
            label: 'Affaires gagnées',
            value: String(won.length),
            sub: plural(pipeline.filter(isOpen).length, 'affaire encore ouverte', 'affaires encore ouvertes'),
          },
        ]}
      />

      <div className={ui.grid2}>
        {sections.map((section) => (
          <Card key={section.title} title={section.title} flush>
            <dl className={ui.reportList}>
              {section.rows.map(([label, value]) => (
                <div key={label} className={ui.reportRow}>
                  <dt className={ui.reportTerm}>{label}</dt>
                  <dd className={ui.reportValue}>{value}</dd>
                </div>
              ))}
            </dl>
          </Card>
        ))}
      </div>
    </>
  )
}
