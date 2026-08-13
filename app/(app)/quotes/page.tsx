import type { Metadata } from 'next'
import Link from 'next/link'
import { Badge, ButtonLink, Card, PageHeader, StatGrid, ui } from '@/components/ui'
import { QUOTE_LABEL, quoteTone } from '@/components/ui/status'
import { getQuotes } from '@/lib/data/billing'
import { getActiveOrg } from '@/lib/org/active'
import { frDate, money, percent, plural } from '@/lib/format'

export const metadata: Metadata = { title: 'Devis' }

export default async function QuotesPage() {
  const org = await getActiveOrg()
  const quotes = getQuotes(org.id)

  const accepted = quotes.filter((q) => q.status === 'Accepted')
  const sent = quotes.filter((q) => q.status === 'Sent')
  const decided = quotes.filter((q) => q.status === 'Accepted' || q.status === 'Declined')
  const winRate = decided.length ? (accepted.length / decided.length) * 100 : 0

  return (
    <>
      <PageHeader
        title="Devis"
        subtitle={`${plural(quotes.length, 'devis émis', 'devis émis')} · ${org.legal}`}
        actions={<ButtonLink href="/quotes/new">Nouveau devis</ButtonLink>}
      />

      <StatGrid
        stats={[
          {
            label: 'Total chiffré',
            value: money(quotes.reduce((sum, q) => sum + q.amount, 0)),
            unit: org.base,
          },
          {
            label: 'En attente de réponse',
            value: money(sent.reduce((sum, q) => sum + q.amount, 0)),
            unit: org.base,
            sub: plural(sent.length, 'devis envoyé', 'devis envoyés'),
          },
          {
            label: 'Accepté',
            value: money(accepted.reduce((sum, q) => sum + q.amount, 0)),
            unit: org.base,
            tone: 'primary',
            sub: plural(accepted.length, 'devis signé', 'devis signés'),
          },
          {
            label: 'Taux d’acceptation',
            value: decided.length ? percent(winRate) : '—',
            sub: `Sur ${plural(decided.length, 'devis tranché', 'devis tranchés')}`,
          },
        ]}
      />

      <Card title="Tous les devis" flush>
        <div className={ui.tableWrap}>
          <table className={ui.table}>
            <thead>
              <tr>
                <th>Devis</th>
                <th>Client</th>
                <th>Émis le</th>
                <th>Expire le</th>
                <th>Statut</th>
                <th>Établi par</th>
                <th className={ui.numeric}>Montant</th>
              </tr>
            </thead>
            <tbody>
              {quotes.map((quote) => (
                <tr key={quote.num}>
                  <td>
                    <Link href={`/quotes/${quote.num}`} className={ui.rowLink}>
                      {quote.num}
                    </Link>
                  </td>
                  <td>{quote.client}</td>
                  <td className={ui.nowrap}>{frDate(quote.date)}</td>
                  <td className={ui.nowrap}>{frDate(quote.expiry)}</td>
                  <td>
                    <Badge tone={quoteTone(quote.status)}>{QUOTE_LABEL[quote.status]}</Badge>
                  </td>
                  <td className={ui.muted}>{quote.by}</td>
                  <td className={ui.numeric} style={{ fontWeight: 600 }}>
                    {money(quote.amount)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className={ui.cardList}>
          {quotes.map((quote) => (
            <div key={quote.num} className={ui.cardRow}>
              <div className={ui.cardRowTop}>
                <Link href={`/quotes/${quote.num}`} className={ui.cardRowTitle}>
                  {quote.num}
                </Link>
                <Badge tone={quoteTone(quote.status)}>{QUOTE_LABEL[quote.status]}</Badge>
              </div>
              <div className={ui.cardRowFields}>
                <div className={ui.cardRowField}>
                  <span className={ui.cardRowKey}>Client</span>
                  <span className={ui.cardRowValue}>{quote.client}</span>
                </div>
                <div className={ui.cardRowField}>
                  <span className={ui.cardRowKey}>Montant</span>
                  <span className={ui.cardRowValue}>{money(quote.amount)}</span>
                </div>
                <div className={ui.cardRowField}>
                  <span className={ui.cardRowKey}>Expire le</span>
                  <span className={ui.cardRowValue}>{frDate(quote.expiry)}</span>
                </div>
                <div className={ui.cardRowField}>
                  <span className={ui.cardRowKey}>Établi par</span>
                  <span className={ui.cardRowValue}>{quote.by}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </Card>
    </>
  )
}
