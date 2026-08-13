import type { Metadata } from 'next'
import Link from 'next/link'
import { Avatar, Badge, ButtonLink, Card, PageHeader, StatGrid, ui } from '@/components/ui'
import { STAGE_LABEL, OPEN_STAGES, STAGE_ORDER, getPipeline, isOpen, weighted } from '@/lib/data/pipeline'
import { getActiveOrg } from '@/lib/org/active'
import { frDate, money, percent, plural } from '@/lib/format'
import type { BadgeTone } from '@/components/ui'
import type { Stage } from '@/lib/data/types'

export const metadata: Metadata = { title: 'Pipeline' }

const stageTone: Record<Stage, BadgeTone> = {
  New: 'neutral',
  Contacted: 'neutral',
  Qualified: 'info',
  Converted: 'info',
  Discovery: 'info',
  Negotiation: 'warning',
  Proposal: 'warning',
  Won: 'success',
  Lost: 'danger',
}

export default async function PipelinePage() {
  const org = await getActiveOrg()
  const all = getPipeline(org.id)
  const open = all.filter(isOpen)
  const won = all.filter((o) => o.stage === 'Won')
  const lost = all.filter((o) => o.stage === 'Lost')
  const decided = won.length + lost.length

  const openValue = open.reduce((sum, o) => sum + o.value, 0)
  const forecast = open.reduce((sum, o) => sum + weighted(o), 0)

  // Une colonne par étape ouverte : c'est la lecture qui montre où ça bloque.
  const columns = OPEN_STAGES.map((stage) => {
    const items = open.filter((o) => o.stage === stage)
    return { stage, items, value: items.reduce((sum, o) => sum + o.value, 0) }
  })

  return (
    <>
      <PageHeader
        title="Pipeline"
        subtitle={`${plural(open.length, 'affaire ouverte', 'affaires ouvertes')} · ${org.name}`}
        actions={<ButtonLink href="/quotes/new">Chiffrer une affaire</ButtonLink>}
      />

      <StatGrid
        stats={[
          {
            label: 'Pipeline ouvert',
            value: money(openValue),
            unit: org.base,
            sub: plural(open.length, 'affaire', 'affaires'),
          },
          {
            label: 'Prévision pondérée',
            value: money(forecast),
            unit: org.base,
            tone: 'primary',
            sub: 'Valeur × probabilité de closing',
          },
          {
            label: 'Gagné',
            value: money(won.reduce((sum, o) => sum + o.value, 0)),
            unit: org.base,
            sub: plural(won.length, 'affaire signée', 'affaires signées'),
          },
          {
            label: 'Taux de réussite',
            value: decided ? percent((won.length / decided) * 100) : '—',
            sub: `Sur ${plural(decided, 'affaire tranchée', 'affaires tranchées')}`,
          },
        ]}
      />

      <div className={ui.board}>
        {columns.map((col) => (
          <section key={col.stage} className={ui.boardColumn}>
            <header className={ui.boardHead}>
              <span className={ui.boardTitle}>{STAGE_LABEL[col.stage]}</span>
              <span className={ui.boardCount}>{col.items.length}</span>
            </header>
            <p className={ui.boardValue}>
              {money(col.value)} {org.base}
            </p>
            <div className={ui.boardCards}>
              {col.items.length === 0 ? (
                <p className={ui.boardEmpty}>Rien à cette étape</p>
              ) : (
                col.items.map((o) => (
                  <Link key={o.id} href={`/pipeline/${o.id}`} className={ui.dealCard}>
                    <span className={ui.dealTop}>
                      <Avatar initials={o.initials} />
                      <span className={ui.dealClient}>{o.client}</span>
                    </span>
                    <span className={ui.dealTitle}>{o.title}</span>
                    <span className={ui.dealFoot}>
                      <span className={ui.dealValue}>{money(o.value)}</span>
                      <span className={ui.dealOwner}>{o.owner}</span>
                    </span>
                  </Link>
                ))
              )}
            </div>
          </section>
        ))}
      </div>

      <div style={{ height: 'var(--oc-space-3)' }} />

      <Card title="Toutes les affaires" flush>
        <div className={ui.tableWrap}>
          <table className={ui.table}>
            <thead>
              <tr>
                <th>Affaire</th>
                <th>Client</th>
                <th>Étape</th>
                <th>Responsable</th>
                <th>Clôture</th>
                <th className={ui.numeric}>Valeur</th>
                <th className={ui.numeric}>Probabilité</th>
                <th className={ui.numeric}>Pondérée</th>
              </tr>
            </thead>
            <tbody>
              {[...all]
                .sort((a, b) => STAGE_ORDER.indexOf(a.stage) - STAGE_ORDER.indexOf(b.stage))
                .map((o) => (
                  <tr key={o.id}>
                    <td>
                      <Link href={`/pipeline/${o.id}`} className={ui.rowLink}>
                        {o.title}
                      </Link>
                    </td>
                    <td>{o.client}</td>
                    <td>
                      <Badge tone={stageTone[o.stage]}>{STAGE_LABEL[o.stage]}</Badge>
                    </td>
                    <td className={ui.muted}>{o.owner}</td>
                    <td className={ui.nowrap}>{o.close ? frDate(o.close) : '—'}</td>
                    <td className={ui.numeric}>{money(o.value)}</td>
                    <td className={ui.numeric}>{percent(o.probability)}</td>
                    <td className={ui.numeric} style={{ fontWeight: 600 }}>
                      {money(weighted(o))}
                    </td>
                  </tr>
                ))}
            </tbody>
          </table>
        </div>

        <div className={ui.cardList}>
          {all.map((o) => (
            <div key={o.id} className={ui.cardRow}>
              <div className={ui.cardRowTop}>
                <Link href={`/pipeline/${o.id}`} className={ui.cardRowTitle}>
                  {o.title}
                </Link>
                <Badge tone={stageTone[o.stage]}>{STAGE_LABEL[o.stage]}</Badge>
              </div>
              <div className={ui.cardRowFields}>
                <div className={ui.cardRowField}>
                  <span className={ui.cardRowKey}>Client</span>
                  <span className={ui.cardRowValue}>{o.client}</span>
                </div>
                <div className={ui.cardRowField}>
                  <span className={ui.cardRowKey}>Valeur</span>
                  <span className={ui.cardRowValue}>{money(o.value)}</span>
                </div>
                <div className={ui.cardRowField}>
                  <span className={ui.cardRowKey}>Responsable</span>
                  <span className={ui.cardRowValue}>{o.owner}</span>
                </div>
                <div className={ui.cardRowField}>
                  <span className={ui.cardRowKey}>Probabilité</span>
                  <span className={ui.cardRowValue}>{percent(o.probability)}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </Card>
    </>
  )
}
