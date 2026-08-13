import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { Badge, Breadcrumb, ButtonLink, Card, PageHeader, Progress, StatGrid, ui } from '@/components/ui'
import { getCostLines, getProject, marginOf } from '@/lib/data/delivery'
import { getInvoice } from '@/lib/data/billing'
import { getActiveOrg } from '@/lib/org/active'
import { money, percent } from '@/lib/format'

type Params = { params: Promise<{ projectId: string }> }

const KIND_LABEL = {
  Hourly: 'Temps passé',
  Allocation: 'Quote-part',
  External: 'Externe',
} as const

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { projectId } = await params
  const org = await getActiveOrg()
  return { title: getProject(org.id, projectId)?.name ?? 'Projet' }
}

export default async function ProjectPage({ params }: Params) {
  const { projectId } = await params
  const org = await getActiveOrg()
  const project = getProject(org.id, projectId)
  if (!project) notFound()

  const lines = getCostLines(org.id, project.id)
  const invoice = getInvoice(org.id, project.plan)
  const margin = marginOf(project)

  // Ce que le projet a rapporté vs ce qui a été encaissé : deux choses
  // différentes, et c'est l'écart qui compte pour la trésorerie.
  const invoiced = invoice?.total ?? 0
  const collected = invoice?.paid ?? 0

  return (
    <>
      <Breadcrumb items={[{ label: 'Projets', href: '/projects' }, { label: project.name }]} />

      <PageHeader
        title={project.name}
        subtitle={`${project.client} · ${org.legal}`}
        actions={
          invoice ? (
            <ButtonLink href={`/invoices/${invoice.num}/plan`} variant="outline">
              Échéancier
            </ButtonLink>
          ) : undefined
        }
      />

      <StatGrid
        stats={[
          { label: 'Montant signé', value: money(project.revenue), unit: org.base },
          { label: 'Coût de production', value: money(project.cost), unit: org.base },
          {
            label: 'Marge',
            value: money(project.revenue - project.cost),
            unit: org.base,
            tone: margin < 35 ? 'warning' : 'primary',
            sub: `${percent(margin)} du montant signé`,
          },
          {
            label: 'Encaissé',
            value: money(collected),
            unit: org.base,
            sub: invoiced
              ? `${percent((collected / invoiced) * 100)} de la facture ${invoice?.num}`
              : 'Aucune facture rattachée',
          },
        ]}
      />

      <div className={ui.grid2}>
        <Card title="Facturé et encaissé">
          <div style={{ marginBottom: 'var(--oc-space-4)' }}>
            <Progress value={invoiced ? (collected / invoiced) * 100 : 0} />
          </div>
          <div className={ui.stack}>
            <div className={ui.lineBetween}>
              <span className={ui.muted}>Signé</span>
              <span>
                {money(project.revenue)} {org.base}
              </span>
            </div>
            <div className={ui.lineBetween}>
              <span className={ui.muted}>Facturé</span>
              <span>
                {invoice ? (
                  <Link href={`/invoices/${invoice.num}`} className={ui.rowLink}>
                    {money(invoiced)} {org.base}
                  </Link>
                ) : (
                  '—'
                )}
              </span>
            </div>
            <div className={ui.lineBetween}>
              <span className={ui.muted}>Encaissé</span>
              <span style={{ fontWeight: 600 }}>
                {money(collected)} {org.base}
              </span>
            </div>
            <div className={ui.lineBetween}>
              <span className={ui.muted}>Reste à encaisser</span>
              <span>
                {money(invoiced - collected)} {org.base}
              </span>
            </div>
          </div>
        </Card>

        <Card title="Marge">
          <div style={{ marginBottom: 'var(--oc-space-4)' }}>
            <Progress
              value={margin}
              color={margin < 35 ? 'var(--oc-warning)' : 'var(--oc-blue-primary)'}
            />
          </div>
          <p className={ui.muted}>
            {margin < 35
              ? `À ${percent(margin)}, ce projet passe sous l’objectif de 35 %. L’écart vient du poste le plus lourd ci-dessous.`
              : `À ${percent(margin)}, ce projet est au-dessus de l’objectif de 35 %.`}
          </p>
        </Card>
      </div>

      <div style={{ height: 'var(--oc-space-3)' }} />

      <Card title="Qui a travaillé dessus" subtitle="Coût de production ligne à ligne" flush>
        <div className={ui.tableWrap}>
          <table className={ui.table}>
            <thead>
              <tr>
                <th>Intervenant</th>
                <th>Rôle</th>
                <th>Nature</th>
                <th className={ui.numeric}>Heures</th>
                <th className={ui.numeric}>Taux</th>
                <th className={ui.numeric}>Coût</th>
              </tr>
            </thead>
            <tbody>
              {lines.map((line) => (
                <tr key={`${line.who}-${line.role}`}>
                  <td style={{ fontWeight: 500 }}>{line.who}</td>
                  <td className={ui.muted}>{line.role}</td>
                  <td>
                    <Badge tone={line.kind === 'External' ? 'neutral' : 'info'}>
                      {KIND_LABEL[line.kind]}
                    </Badge>
                  </td>
                  <td className={ui.numeric}>{line.hours ?? '—'}</td>
                  <td className={ui.numeric}>
                    {line.rate
                      ? `${money(line.rate)}/h`
                      : line.pctOf
                        ? `${line.pctOf} % du salaire`
                        : (line.basis ?? '—')}
                  </td>
                  <td className={ui.numeric} style={{ fontWeight: 600 }}>
                    {money(line.amount)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className={ui.cardList}>
          {lines.map((line) => (
            <div key={`${line.who}-${line.role}`} className={ui.cardRow}>
              <div className={ui.cardRowTop}>
                <span className={ui.cardRowTitle}>{line.who}</span>
                <span style={{ fontWeight: 600 }}>{money(line.amount)}</span>
              </div>
              <div className={ui.cardRowFields}>
                <div className={ui.cardRowField}>
                  <span className={ui.cardRowKey}>Rôle</span>
                  <span className={ui.cardRowValue}>{line.role}</span>
                </div>
                <div className={ui.cardRowField}>
                  <span className={ui.cardRowKey}>Nature</span>
                  <span className={ui.cardRowValue}>{KIND_LABEL[line.kind]}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </Card>
    </>
  )
}
