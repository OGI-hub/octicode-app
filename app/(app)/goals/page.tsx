import type { Metadata } from 'next'
import { Badge, Card, PageHeader, Progress, StatGrid, ui } from '@/components/ui'
import { getGoals } from '@/lib/data/steering'
import { getPipeline, isOpen, weighted } from '@/lib/data/pipeline'
import { getActiveOrg } from '@/lib/org/active'
import { money, percent } from '@/lib/format'

export const metadata: Metadata = { title: 'Objectifs' }

export default async function GoalsPage() {
  const org = await getActiveOrg()
  const goals = getGoals(org.id)
  const pipeline = getPipeline(org.id).filter(isOpen)

  const booked = goals.actual.reduce((sum, v) => sum + v, 0)
  const weightedPipeline = pipeline.reduce((sum, o) => sum + weighted(o), 0)
  const forecast = booked + weightedPipeline
  const gap = Math.max(0, goals.annual - forecast)
  const onTrack = forecast >= goals.annual

  const maxQuarter = Math.max(...goals.quarters, ...goals.actual, 1)
  const currentQuarter = 2 // Août 2026 → T3, index 2

  return (
    <>
      <PageHeader title="Objectifs" subtitle={`Exercice 2026 · ${org.name}`} />

      <StatGrid
        stats={[
          { label: 'Objectif annuel', value: money(goals.annual), unit: org.base },
          {
            label: 'Signé à date',
            value: money(booked),
            unit: org.base,
            sub: `${percent(goals.annual ? (booked / goals.annual) * 100 : 0)} de l’objectif`,
          },
          {
            label: 'Prévision',
            value: money(forecast),
            unit: org.base,
            tone: onTrack ? 'primary' : 'warning',
            sub: 'Signé plus pipeline pondéré',
          },
          {
            label: 'Écart à l’objectif',
            value: gap ? money(gap) : 'Atteint',
            unit: gap ? org.base : undefined,
            tone: gap ? 'danger' : 'primary',
            sub: gap ? 'À trouver d’ici décembre' : 'La prévision couvre l’objectif',
          },
        ]}
      />

      <Card title="Trimestres" subtitle="Objectif contre réalisé" flush>
        <div className={ui.quarters}>
          {goals.quarters.map((target, i) => {
            const actual = goals.actual[i] ?? 0
            const done = actual >= target
            const current = i === currentQuarter
            return (
              <div key={i} className={`${ui.quarter} ${current ? ui.quarterCurrent : ''}`}>
                <div className={ui.quarterHead}>
                  <span className={ui.quarterLabel}>T{i + 1}</span>
                  {current ? <Badge tone="info">En cours</Badge> : null}
                </div>
                <div className={ui.quarterBars}>
                  <div className={ui.quarterBarTrack} title={`Objectif ${money(target)}`}>
                    <div
                      className={ui.quarterBarTarget}
                      style={{ height: `${(target / maxQuarter) * 100}%` }}
                    />
                    <div
                      className={ui.quarterBarActual}
                      style={{
                        height: `${(actual / maxQuarter) * 100}%`,
                        background: done
                          ? 'var(--oc-blue-primary)'
                          : current
                            ? 'var(--oc-blue-secondary)'
                            : 'var(--oc-warning)',
                      }}
                    />
                  </div>
                </div>
                <p className={ui.quarterValue}>
                  {money(actual)}
                  <span className={ui.muted}> / {money(target)}</span>
                </p>
                <p className={ui.quarterPct}>
                  {target ? percent((actual / target) * 100) : '—'}
                </p>
              </div>
            )
          })}
        </div>
        <div className={ui.quartersLegend}>
          <span className={ui.legendPair}>
            <span className={ui.swatchTarget} aria-hidden="true" /> Objectif
          </span>
          <span className={ui.legendPair}>
            <span className={ui.swatchActual} aria-hidden="true" /> Réalisé
          </span>
        </div>
      </Card>

      <div style={{ height: 'var(--oc-space-3)' }} />

      <Card title="Répartition par responsable" subtitle="Part de l'objectif portée par chacun" flush>
        <div className={ui.tableWrap}>
          <table className={ui.table}>
            <thead>
              <tr>
                <th>Responsable</th>
                <th className={ui.numeric}>Objectif</th>
                <th className={ui.numeric}>Réalisé</th>
                <th className={ui.numeric}>Reste</th>
                <th style={{ width: 190 }}>Avancement</th>
              </tr>
            </thead>
            <tbody>
              {goals.owners.map((owner) => {
                const pct = owner.target ? (owner.actual / owner.target) * 100 : 0
                return (
                  <tr key={owner.name}>
                    <td style={{ fontWeight: 500 }}>{owner.name}</td>
                    <td className={ui.numeric}>{money(owner.target)}</td>
                    <td className={ui.numeric}>{money(owner.actual)}</td>
                    <td className={ui.numeric}>
                      {money(Math.max(0, owner.target - owner.actual))}
                    </td>
                    <td>
                      <span className={ui.inlineMeter}>
                        <Progress
                          value={pct}
                          color={pct >= 75 ? 'var(--oc-blue-primary)' : 'var(--oc-warning)'}
                        />
                        <span className={ui.meterValue}>{percent(pct)}</span>
                      </span>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>

        <div className={ui.cardList}>
          {goals.owners.map((owner) => {
            const pct = owner.target ? (owner.actual / owner.target) * 100 : 0
            return (
              <div key={owner.name} className={ui.cardRow}>
                <div className={ui.cardRowTop}>
                  <span className={ui.cardRowTitle}>{owner.name}</span>
                  <span style={{ fontWeight: 600 }}>{percent(pct)}</span>
                </div>
                <Progress value={pct} />
                <div className={ui.cardRowFields}>
                  <div className={ui.cardRowField}>
                    <span className={ui.cardRowKey}>Objectif</span>
                    <span className={ui.cardRowValue}>{money(owner.target)}</span>
                  </div>
                  <div className={ui.cardRowField}>
                    <span className={ui.cardRowKey}>Réalisé</span>
                    <span className={ui.cardRowValue}>{money(owner.actual)}</span>
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      </Card>
    </>
  )
}
