import type { Metadata } from 'next'
import { Badge, Card, PageHeader, StatGrid, ui } from '@/components/ui'
import {
  CHANNEL_LABEL,
  CHANNEL_TYPE_LABEL,
  channelTint,
  getChannels,
} from '@/lib/data/steering'
import { getActiveOrg } from '@/lib/org/active'
import { money, percent } from '@/lib/format'

export const metadata: Metadata = { title: 'Marketing' }

export default async function MarketingPage() {
  const org = await getActiveOrg()
  const channels = getChannels(org.id)

  const spend = channels.reduce((sum, c) => sum + c.spend, 0)
  const revenue = channels.reduce((sum, c) => sum + c.revenue, 0)
  const leads = channels.reduce((sum, c) => sum + c.leads, 0)
  const deals = channels.reduce((sum, c) => sum + c.deals, 0)
  const maxRevenue = Math.max(...channels.map((c) => c.revenue), 1)

  // Classement par retour sur dépense, pas par volume : dépenser beaucoup sur
  // un canal qui rapporte peu est le problème qu'on cherche à voir.
  const ranked = [...channels].sort((a, b) => b.revenue / b.spend - a.revenue / a.spend)
  const best = ranked[0]
  const worst = ranked[ranked.length - 1]

  return (
    <>
      <PageHeader
        title="Marketing"
        subtitle={`Retour sur dépense par canal · ${org.name}`}
      />

      <StatGrid
        stats={[
          { label: 'Dépense', value: money(spend), unit: org.base },
          {
            label: 'Revenu attribué',
            value: money(revenue),
            unit: org.base,
            tone: 'primary',
            sub: `${deals} affaires gagnées`,
          },
          {
            label: 'Retour global',
            value: `${(revenue / spend).toFixed(1)}×`,
            sub: `Soit ${percent(((revenue - spend) / spend) * 100)} de retour net`,
          },
          {
            label: 'Coût par lead',
            value: money(spend / leads),
            unit: org.base,
            sub: `${leads} leads · ${money(spend / deals)} par affaire gagnée`,
          },
        ]}
      />

      {best && worst && best !== worst ? (
        <p className={ui.notice} style={{ background: 'var(--oc-blue-050)', color: 'var(--oc-text-muted)' }}>
          <span aria-hidden="true">→</span>
          <span>
            {CHANNEL_LABEL[best.channel] ?? best.channel} rapporte{' '}
            {(best.revenue / best.spend).toFixed(1)}× sa dépense,{' '}
            {CHANNEL_LABEL[worst.channel] ?? worst.channel} seulement{' '}
            {(worst.revenue / worst.spend).toFixed(1)}×. Un transfert de budget entre les deux se
            discute avant toute augmentation d&apos;enveloppe.
          </span>
        </p>
      ) : null}

      <Card title="Revenu attribué par canal" subtitle="Classé par retour sur dépense">
        <div className={ui.stack}>
          {ranked.map((c) => (
            <div key={c.channel}>
              <div className={ui.lineBetween} style={{ marginBottom: 6 }}>
                <span style={{ fontWeight: 500, fontSize: 'var(--oc-size-label)' }}>
                  {CHANNEL_LABEL[c.channel] ?? c.channel}
                </span>
                <span className={ui.muted} style={{ fontSize: 'var(--oc-size-helper)' }}>
                  {money(c.revenue)} {org.base} · {(c.revenue / c.spend).toFixed(1)}×
                </span>
              </div>
              <div className={ui.progressTrack}>
                <div
                  className={ui.progressFill}
                  style={{
                    width: `${(c.revenue / maxRevenue) * 100}%`,
                    background: channelTint(c.channel),
                  }}
                />
              </div>
            </div>
          ))}
        </div>
      </Card>

      <div style={{ height: 'var(--oc-space-3)' }} />

      <Card title="Détail par canal" flush>
        <div className={ui.tableWrap}>
          <table className={ui.table}>
            <thead>
              <tr>
                <th>Canal</th>
                <th>Type</th>
                <th className={ui.numeric}>Dépense</th>
                <th className={ui.numeric}>Leads</th>
                <th className={ui.numeric}>Coût par lead</th>
                <th className={ui.numeric}>Affaires</th>
                <th className={ui.numeric}>Revenu</th>
                <th className={ui.numeric}>Retour</th>
              </tr>
            </thead>
            <tbody>
              {ranked.map((c) => {
                const roi = c.revenue / c.spend
                return (
                  <tr key={c.channel}>
                    <td style={{ fontWeight: 500 }}>{CHANNEL_LABEL[c.channel] ?? c.channel}</td>
                    <td>
                      <Badge tone={c.type === 'Paid' ? 'info' : 'neutral'}>
                        {CHANNEL_TYPE_LABEL[c.type]}
                      </Badge>
                    </td>
                    <td className={ui.numeric}>{money(c.spend)}</td>
                    <td className={ui.numeric}>{c.leads}</td>
                    <td className={ui.numeric}>{money(c.spend / c.leads)}</td>
                    <td className={ui.numeric}>{c.deals}</td>
                    <td className={ui.numeric}>{money(c.revenue)}</td>
                    <td
                      className={ui.numeric}
                      style={{
                        fontWeight: 600,
                        color: roi < 1 ? 'var(--oc-danger)' : 'var(--oc-blue-primary)',
                      }}
                    >
                      {roi.toFixed(1)}×
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>

        <div className={ui.cardList}>
          {ranked.map((c) => (
            <div key={c.channel} className={ui.cardRow}>
              <div className={ui.cardRowTop}>
                <span className={ui.cardRowTitle}>{CHANNEL_LABEL[c.channel] ?? c.channel}</span>
                <span style={{ fontWeight: 600 }}>{(c.revenue / c.spend).toFixed(1)}×</span>
              </div>
              <div className={ui.cardRowFields}>
                <div className={ui.cardRowField}>
                  <span className={ui.cardRowKey}>Dépense</span>
                  <span className={ui.cardRowValue}>{money(c.spend)}</span>
                </div>
                <div className={ui.cardRowField}>
                  <span className={ui.cardRowKey}>Revenu</span>
                  <span className={ui.cardRowValue}>{money(c.revenue)}</span>
                </div>
                <div className={ui.cardRowField}>
                  <span className={ui.cardRowKey}>Leads</span>
                  <span className={ui.cardRowValue}>{c.leads}</span>
                </div>
                <div className={ui.cardRowField}>
                  <span className={ui.cardRowKey}>Affaires</span>
                  <span className={ui.cardRowValue}>{c.deals}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </Card>
    </>
  )
}
