import type { Metadata } from 'next'
import Link from 'next/link'
import { Badge, Card, PageHeader, Progress, StatGrid, ui } from '@/components/ui'
import { getProjects, marginOf } from '@/lib/data/delivery'
import { getActiveOrg } from '@/lib/org/active'
import { money, percent, plural } from '@/lib/format'
import type { BadgeTone } from '@/components/ui'
import type { ProjectStatus } from '@/lib/data/types'

export const metadata: Metadata = { title: 'Projets' }

const STATUS_LABEL: Record<ProjectStatus, string> = {
  'In progress': 'En cours',
  Delivered: 'Livré',
  'On hold': 'En pause',
  Planning: 'Cadrage',
}

const statusTone: Record<ProjectStatus, BadgeTone> = {
  'In progress': 'info',
  Delivered: 'success',
  'On hold': 'warning',
  Planning: 'neutral',
}

/** En dessous, la rentabilité du projet mérite qu'on regarde. */
const TARGET_MARGIN = 35

export default async function ProjectsPage() {
  const org = await getActiveOrg()
  const projects = getProjects(org.id)

  const revenue = projects.reduce((sum, p) => sum + p.revenue, 0)
  const cost = projects.reduce((sum, p) => sum + p.cost, 0)
  const margin = revenue ? ((revenue - cost) / revenue) * 100 : 0
  const under = projects.filter((p) => marginOf(p) < TARGET_MARGIN)

  return (
    <>
      <PageHeader
        title="Projets"
        subtitle={`${plural(projects.length, 'projet', 'projets')} · ${org.name}`}
      />

      <StatGrid
        stats={[
          { label: 'Chiffre d’affaires', value: money(revenue), unit: org.base },
          { label: 'Coût de production', value: money(cost), unit: org.base },
          {
            label: 'Marge brute',
            value: money(revenue - cost),
            unit: org.base,
            tone: 'primary',
            sub: `${percent(margin)} du chiffre d’affaires`,
          },
          {
            label: 'Sous l’objectif',
            value: String(under.length),
            tone: under.length ? 'warning' : 'default',
            sub: `Marge inférieure à ${TARGET_MARGIN} %`,
          },
        ]}
      />

      <Card title="Rentabilité par projet" flush>
        <div className={ui.tableWrap}>
          <table className={ui.table}>
            <thead>
              <tr>
                <th>Projet</th>
                <th>Client</th>
                <th>Statut</th>
                <th className={ui.numeric}>Signé</th>
                <th className={ui.numeric}>Coût</th>
                <th className={ui.numeric}>Marge</th>
                <th style={{ width: 150 }}>Taux de marge</th>
              </tr>
            </thead>
            <tbody>
              {projects.map((p) => {
                const m = marginOf(p)
                return (
                  <tr key={p.id}>
                    <td>
                      <Link href={`/projects/${p.id}`} className={ui.rowLink}>
                        {p.name}
                      </Link>
                    </td>
                    <td>{p.client}</td>
                    <td>
                      <Badge tone={statusTone[p.status]}>{STATUS_LABEL[p.status]}</Badge>
                    </td>
                    <td className={ui.numeric}>{money(p.revenue)}</td>
                    <td className={ui.numeric}>{money(p.cost)}</td>
                    <td className={ui.numeric} style={{ fontWeight: 600 }}>
                      {money(p.revenue - p.cost)}
                    </td>
                    <td>
                      <span className={ui.inlineMeter}>
                        <Progress
                          value={m}
                          color={m < TARGET_MARGIN ? 'var(--oc-warning)' : 'var(--oc-blue-primary)'}
                        />
                        <span className={ui.meterValue}>{percent(m)}</span>
                      </span>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>

        <div className={ui.cardList}>
          {projects.map((p) => (
            <div key={p.id} className={ui.cardRow}>
              <div className={ui.cardRowTop}>
                <Link href={`/projects/${p.id}`} className={ui.cardRowTitle}>
                  {p.name}
                </Link>
                <Badge tone={statusTone[p.status]}>{STATUS_LABEL[p.status]}</Badge>
              </div>
              <div className={ui.cardRowFields}>
                <div className={ui.cardRowField}>
                  <span className={ui.cardRowKey}>Client</span>
                  <span className={ui.cardRowValue}>{p.client}</span>
                </div>
                <div className={ui.cardRowField}>
                  <span className={ui.cardRowKey}>Marge</span>
                  <span className={ui.cardRowValue}>
                    {money(p.revenue - p.cost)} · {percent(marginOf(p))}
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </Card>
    </>
  )
}
