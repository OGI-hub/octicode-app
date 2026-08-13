import type { Metadata } from 'next'
import { Badge, Card, PageHeader, Progress, StatGrid, ui } from '@/components/ui'
import { CATEGORY_LABEL, YEAR_FRACTION, getBudget } from '@/lib/data/steering'
import { getActiveOrg } from '@/lib/org/active'
import { money, percent } from '@/lib/format'

export const metadata: Metadata = { title: 'Budgets' }

export default async function BudgetsPage() {
  const org = await getActiveOrg()
  const budget = getBudget(org.id)

  const actual = budget.lines.reduce((sum, l) => sum + l.actual, 0)
  const consumed = budget.annual ? (actual / budget.annual) * 100 : 0
  // Projection linéaire : la dépense à date rapportée à la fraction d'année
  // écoulée. Grossier, mais suffisant pour repérer un dérapage.
  const projected = actual / YEAR_FRACTION
  const overrun = projected > budget.annual

  // Une ligne dérape si elle consomme plus vite que le temps ne passe.
  const drifting = budget.lines.filter((l) => l.budget && l.actual / l.budget > YEAR_FRACTION)

  return (
    <>
      <PageHeader title="Budgets" subtitle={`Exercice 2026 · ${org.legal}`} />

      <StatGrid
        stats={[
          { label: 'Budget annuel', value: money(budget.annual), unit: org.base },
          {
            label: 'Dépensé à date',
            value: money(actual),
            unit: org.base,
            sub: `${percent(consumed)} du budget · ${percent(YEAR_FRACTION * 100)} de l’année`,
          },
          {
            label: 'Reste disponible',
            value: money(budget.annual - actual),
            unit: org.base,
            tone: 'primary',
            sub: `Sur ${budget.lines.length} postes`,
          },
          {
            label: 'Projection fin d’année',
            value: money(projected),
            unit: org.base,
            tone: overrun ? 'danger' : 'default',
            sub: overrun
              ? `Dépassement de ${money(projected - budget.annual)}`
              : `Sous le budget de ${money(budget.annual - projected)}`,
          },
        ]}
      />

      {drifting.length > 0 ? (
        <p className={ui.notice}>
          <span aria-hidden="true">⚠</span>
          <span>
            {drifting.length === 1 ? 'Un poste consomme' : `${drifting.length} postes consomment`}{' '}
            plus vite que le temps ne passe :{' '}
            {drifting.map((l) => CATEGORY_LABEL[l.category] ?? l.category).join(', ')}. À ce
            rythme, l&apos;enveloppe sera épuisée avant décembre.
          </span>
        </p>
      ) : null}

      <Card title="Consommation par poste" subtitle={`Repère : ${percent(YEAR_FRACTION * 100)} de l'année écoulée`} flush>
        <div className={ui.tableWrap}>
          <table className={ui.table}>
            <thead>
              <tr>
                <th>Poste</th>
                <th className={ui.numeric}>Budget</th>
                <th className={ui.numeric}>Dépensé</th>
                <th className={ui.numeric}>Reste</th>
                <th style={{ width: 190 }}>Consommation</th>
                <th>État</th>
              </tr>
            </thead>
            <tbody>
              {budget.lines.map((line) => {
                const pct = line.budget ? (line.actual / line.budget) * 100 : 0
                const drift = pct / 100 > YEAR_FRACTION
                return (
                  <tr key={line.category}>
                    <td style={{ fontWeight: 500 }}>
                      {CATEGORY_LABEL[line.category] ?? line.category}
                    </td>
                    <td className={ui.numeric}>{money(line.budget)}</td>
                    <td className={ui.numeric}>{money(line.actual)}</td>
                    <td className={ui.numeric}>{money(line.budget - line.actual)}</td>
                    <td>
                      <span className={ui.inlineMeter}>
                        <Progress
                          value={pct}
                          color={drift ? 'var(--oc-warning)' : 'var(--oc-blue-primary)'}
                        />
                        <span className={ui.meterValue}>{percent(pct)}</span>
                      </span>
                    </td>
                    <td>
                      <Badge tone={drift ? 'warning' : 'success'}>
                        {drift ? 'En avance' : 'Dans le rythme'}
                      </Badge>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>

        <div className={ui.cardList}>
          {budget.lines.map((line) => {
            const pct = line.budget ? (line.actual / line.budget) * 100 : 0
            return (
              <div key={line.category} className={ui.cardRow}>
                <div className={ui.cardRowTop}>
                  <span className={ui.cardRowTitle}>
                    {CATEGORY_LABEL[line.category] ?? line.category}
                  </span>
                  <span style={{ fontWeight: 600 }}>{percent(pct)}</span>
                </div>
                <Progress
                  value={pct}
                  color={pct / 100 > YEAR_FRACTION ? 'var(--oc-warning)' : 'var(--oc-blue-primary)'}
                />
                <div className={ui.cardRowFields}>
                  <div className={ui.cardRowField}>
                    <span className={ui.cardRowKey}>Budget</span>
                    <span className={ui.cardRowValue}>{money(line.budget)}</span>
                  </div>
                  <div className={ui.cardRowField}>
                    <span className={ui.cardRowKey}>Dépensé</span>
                    <span className={ui.cardRowValue}>{money(line.actual)}</span>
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
