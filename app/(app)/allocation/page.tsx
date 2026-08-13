import type { Metadata } from 'next'
import { Avatar, Badge, Card, PageHeader, StatGrid, ui } from '@/components/ui'
import {
  WEEKS,
  WEEK_HOURS,
  freeHours,
  getStaffingNeeds,
  getTeam,
  overloaded,
} from '@/lib/data/delivery'
import { getActiveOrg } from '@/lib/org/active'
import { percent, plural } from '@/lib/format'
import a from './allocation.module.css'

export const metadata: Metadata = { title: 'Affectation' }

/**
 * Palier de charge → couleur et libellé.
 *
 * Le brief §9 interdit de porter une information par la seule couleur : chaque
 * cellule affiche donc son pourcentage, et la légende nomme les paliers.
 */
function band(u: number): { className: string; label: string } {
  if (u >= 105) return { className: a.over!, label: 'Surcharge' }
  if (u >= 96) return { className: a.full!, label: 'Plein' }
  if (u >= 75) return { className: a.high!, label: 'Chargé' }
  if (u >= 40) return { className: a.mid!, label: 'Disponible' }
  return { className: a.low!, label: 'Peu chargé' }
}

const BANDS = [105, 96, 75, 40, 0]

export default async function AllocationPage() {
  const org = await getActiveOrg()
  const team = getTeam()
  const needs = getStaffingNeeds()
  const free = freeHours(team)
  const over = overloaded(team)

  // La semaine de pointe : celle où la charge moyenne est la plus élevée.
  const weekAverages = WEEKS.map((week, i) => ({
    week,
    average: Math.round(team.reduce((sum, p) => sum + (p.utilisation[i] ?? 0), 0) / team.length),
  }))
  const peak = weekAverages.reduce((max, w) => (w.average > max.average ? w : max), weekAverages[0]!)

  return (
    <>
      <PageHeader
        title="Affectation"
        subtitle={`Charge de l'équipe sur huit semaines · ${org.name}`}
      />

      <StatGrid
        stats={[
          {
            label: 'Charge moyenne',
            value: percent(
              weekAverages.reduce((sum, w) => sum + w.average, 0) / weekAverages.length,
            ),
            sub: `Sur ${WEEKS.length} semaines`,
          },
          {
            label: 'Heures libres',
            value: String(free),
            unit: 'h',
            sub: 'Cette semaine, toute l’équipe',
          },
          {
            label: 'En surcharge',
            value: String(over.length),
            tone: over.length ? 'danger' : 'default',
            sub: over.length ? over.map((p) => p.name.split(' ')[0]).join(', ') : 'Personne',
          },
          {
            label: 'Postes non pourvus',
            value: String(needs.length),
            tone: needs.length ? 'warning' : 'default',
            sub: `Semaine de pointe : ${peak.week}`,
          },
        ]}
      />

      {over.length > 0 ? (
        <p className={ui.notice}>
          <span aria-hidden="true">⚠</span>
          <span>
            {over.map((p) => p.name.split(' ')[0]).join(' et ')} dépasse
            {over.length > 1 ? 'nt' : ''} 100 % de charge en {peak.week}. Il reste {free} heures
            non réservées dans l&apos;équipe et {needs.length} poste
            {needs.length > 1 ? 's' : ''} non pourvu{needs.length > 1 ? 's' : ''} : la
            redistribution passe avant le recrutement.
          </span>
        </p>
      ) : null}

      <Card title="Charge hebdomadaire" subtitle="Heures réservées rapportées à 40 h" flush>
        <div className={a.scroll}>
          <table className={a.heat}>
            <thead>
              <tr>
                <th className={a.nameCol}>Personne</th>
                {WEEKS.map((week) => (
                  <th key={week} className={a.weekCol}>
                    {week}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {team.map((person) => (
                <tr key={person.name}>
                  <th className={a.nameCol} scope="row">
                    <span className={a.person}>
                      <Avatar initials={person.initials} />
                      <span>
                        <span className={a.personName}>{person.name}</span>
                        <span className={a.personRole}>{person.role}</span>
                      </span>
                    </span>
                  </th>
                  {person.utilisation.map((u, i) => {
                    const b = band(u)
                    return (
                      <td key={WEEKS[i]} className={`${a.cell} ${b.className}`}>
                        <abbr title={`${person.name}, ${WEEKS[i]} : ${b.label}`}>{u} %</abbr>
                      </td>
                    )
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className={a.legend}>
          {BANDS.map((threshold) => {
            const b = band(threshold)
            return (
              <span key={threshold} className={a.legendItem}>
                <span className={`${a.legendSwatch} ${b.className}`} aria-hidden="true" />
                {b.label}
                <span className={ui.muted}>
                  {threshold === 0 ? ' < 40 %' : ` ≥ ${threshold} %`}
                </span>
              </span>
            )
          })}
        </div>
      </Card>

      <div style={{ height: 'var(--oc-space-3)' }} />

      <div className={ui.grid2}>
        <Card
          title="Postes non pourvus"
          subtitle="Projets en cours avec un rôle à couvrir"
          flush
        >
          <div className={ui.cardList} style={{ display: 'flex' }}>
            {needs.length === 0 ? (
              <div className={ui.empty}>
                <p className={ui.emptyTitle}>Tout est staffé</p>
              </div>
            ) : (
              needs.map((need) => (
                <div key={`${need.project}-${need.role}`} className={ui.cardRow}>
                  <div className={ui.cardRowTop}>
                    <span className={ui.cardRowTitle}>{need.role}</span>
                    <Badge tone="warning">à partir de {need.from}</Badge>
                  </div>
                  <div className={ui.cardRowFields}>
                    <div className={ui.cardRowField}>
                      <span className={ui.cardRowKey}>Projet</span>
                      <span className={ui.cardRowValue}>{need.project}</span>
                    </div>
                    <div className={ui.cardRowField}>
                      <span className={ui.cardRowKey}>Besoin</span>
                      <span className={ui.cardRowValue}>{need.hours} h par semaine</span>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </Card>

        <Card title="Qui est sur quoi" subtitle="Réservations de la semaine en cours" flush>
          <div className={ui.cardList} style={{ display: 'flex' }}>
            {team.map((person) => (
              <div key={person.name} className={ui.cardRow}>
                <div className={ui.cardRowTop}>
                  <Avatar initials={person.initials} />
                  <span className={ui.cardRowTitle}>{person.name}</span>
                  <span className={ui.muted}>
                    {person.booked} / {WEEK_HOURS} h
                  </span>
                </div>
                {person.projects.length === 0 ? (
                  <p className={ui.muted} style={{ fontSize: 'var(--oc-size-helper)' }}>
                    Aucun projet réservé — {plural(WEEK_HOURS, 'heure libre', 'heures libres')}.
                  </p>
                ) : (
                  <ul className={a.bookingList}>
                    {person.projects.map((p) => (
                      <li key={p.name} className={a.booking}>
                        <span>{p.name}</span>
                        <span className={ui.muted}>{p.hours} h</span>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            ))}
          </div>
        </Card>
      </div>
    </>
  )
}
