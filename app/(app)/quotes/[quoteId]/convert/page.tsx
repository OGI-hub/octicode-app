import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { Breadcrumb, ButtonLink, Card, DefList, PageHeader, StatGrid, ui } from '@/components/ui'
import { getInvoices, getQuote } from '@/lib/data/billing'
import { getActiveOrg } from '@/lib/org/active'
import { money } from '@/lib/format'

type Params = { params: Promise<{ quoteId: string }> }

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { quoteId } = await params
  return { title: `Convertir ${decodeURIComponent(quoteId)}` }
}

export default async function ConvertPage({ params }: Params) {
  const { quoteId } = await params
  const num = decodeURIComponent(quoteId)
  const org = await getActiveOrg()
  const quote = getQuote(org.id, num)
  if (!quote) notFound()

  const highest = getInvoices(org.id).reduce((max, i) => {
    const n = Number(i.num.split('-').pop())
    return Number.isFinite(n) && n > max ? n : max
  }, 0)
  const nextInvoice = `INV-2026-${String(highest + 1).padStart(4, '0')}`

  // Acompte au tiers : c'est la structure la plus fréquente dans les
  // échéanciers du portefeuille. Modifiable à l'étape suivante.
  const deposit = Math.round(quote.amount / 3)

  return (
    <>
      <Breadcrumb
        items={[
          { label: 'Devis', href: '/quotes' },
          { label: num, href: `/quotes/${num}` },
          { label: 'Conversion' },
        ]}
      />

      <PageHeader
        title="Convertir en facture"
        subtitle={`${num} · ${quote.client}`}
        actions={
          <>
            <ButtonLink href={`/quotes/${num}`} variant="outline">
              Annuler
            </ButtonLink>
            <ButtonLink href="/invoices/new">Poursuivre</ButtonLink>
          </>
        }
      />

      <StatGrid
        stats={[
          { label: 'Montant du devis', value: money(quote.amount), unit: org.base },
          { label: 'Nouvelle facture', value: nextInvoice },
          {
            label: 'Acompte proposé',
            value: money(deposit),
            unit: org.base,
            tone: 'primary',
            sub: '33 % à la signature',
          },
          {
            label: 'Solde échelonné',
            value: money(quote.amount - deposit),
            unit: org.base,
            sub: 'Réparti sur 4 échéances',
          },
        ]}
      />

      <Card title="Ce qui sera repris">
        <DefList
          items={[
            { term: 'Client', value: quote.client },
            { term: 'Entité facturante', value: org.legal },
            { term: 'Devise', value: org.base },
            { term: 'Lignes du devis', value: 'Reprises à l’identique' },
            { term: 'Numéro attribué', value: nextInvoice },
            { term: 'Établi par', value: quote.by },
          ]}
        />
      </Card>

      <div style={{ height: 'var(--oc-space-3)' }} />

      <Card title="Échéancier proposé" flush>
        <div className={ui.tableWrap}>
          <table className={ui.table}>
            <thead>
              <tr>
                <th>Échéance</th>
                <th>Mois</th>
                <th className={ui.numeric}>Montant</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td style={{ fontWeight: 500 }}>Acompte</td>
                <td>Août 2026</td>
                <td className={ui.numeric}>{money(deposit)}</td>
              </tr>
              {['Septembre 2026', 'Octobre 2026', 'Novembre 2026', 'Décembre 2026'].map(
                (month, i, all) => {
                  const each = Math.round((quote.amount - deposit) / all.length)
                  const amount =
                    i === all.length - 1
                      ? quote.amount - deposit - each * (all.length - 1)
                      : each
                  return (
                    <tr key={month}>
                      <td style={{ fontWeight: 500 }}>Échéance {i + 1}</td>
                      <td>{month}</td>
                      <td className={ui.numeric}>{money(amount)}</td>
                    </tr>
                  )
                },
              )}
            </tbody>
          </table>
        </div>
      </Card>
    </>
  )
}
