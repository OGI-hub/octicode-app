import type { Metadata } from 'next'
import { Avatar, Badge, Card, PageHeader, Progress, StatGrid, ui } from '@/components/ui'
import { WEEK_HOURS, getTeam } from '@/lib/data/delivery'
import { getActiveOrg } from '@/lib/org/active'
import { money, percent, plural } from '@/lib/format'

export const metadata: Metadata = { title: 'Équipe' }

/**
 * Qui fait quoi.
 *
 * C'est la demande explicite du staff : le rôle de chacun doit être clair.
 * Chaque personne a donc son rôle, son taux, sa charge et la liste de ses
 * projets en cours — sur un seul écran, sans avoir à croiser trois vues.
 */
export default async function TeamPage() {
  const org = await getActiveOrg()
  const team = getTeam()

  const payroll = team.reduce((sum, p) => sum + p.salary, 0)
  const booked = team.reduce((sum, p) => sum + p.booked, 0)
  const capacity = team.length * WEEK_HOURS
  const averageRate = team.length
    ? team.reduce((sum, p) => sum + p.rate, 0) / team.length
    : 0

  return (
    <>
      <PageHeader
        title="Équipe"
        subtitle={`${plural(team.length, 'personne', 'personnes')} · ${org.legal}`}
      />

      <StatGrid
        stats={[
          {
            label: 'Masse salariale',
            value: money(payroll),
            unit: `${org.base}/mois`,
          },
          {
            label: 'Taux moyen facturé',
            value: money(averageRate),
            unit: `${org.base}/h`,
          },
          {
            label: 'Charge de la semaine',
            value: percent(capacity ? (booked / capacity) * 100 : 0),
            tone: 'primary',
            sub: `${booked} h réservées sur ${capacity} h`,
          },
          {
            label: 'Heures disponibles',
            value: String(Math.max(0, capacity - booked)),
            unit: 'h',
            sub: 'Cette semaine',
          },
        ]}
      />

      <div className={ui.people}>
        {team.map((person) => {
          const load = (person.booked / WEEK_HOURS) * 100
          return (
            <article key={person.name} className={ui.personCard}>
              <header className={ui.personHead}>
                <Avatar initials={person.initials} />
                <div className={ui.personIdentity}>
                  <h2 className={ui.personName}>{person.name}</h2>
                  <p className={ui.personRole}>{person.role}</p>
                </div>
                <Badge tone={load > 100 ? 'danger' : load >= 75 ? 'info' : 'neutral'}>
                  {percent(load)}
                </Badge>
              </header>

              <div className={ui.personLoad}>
                <Progress
                  value={Math.min(100, load)}
                  color={load > 100 ? 'var(--oc-danger)' : 'var(--oc-blue-primary)'}
                />
                <p className={ui.personLoadText}>
                  {person.booked} h réservées sur {WEEK_HOURS} h
                </p>
              </div>

              <dl className={ui.personFacts}>
                <div>
                  <dt className={ui.cardRowKey}>Taux facturé</dt>
                  <dd className={ui.cardRowValue}>
                    {money(person.rate)} {org.base}/h
                  </dd>
                </div>
                <div>
                  <dt className={ui.cardRowKey}>Salaire</dt>
                  <dd className={ui.cardRowValue}>
                    {money(person.salary)} {org.base}/mois
                  </dd>
                </div>
              </dl>

              <div className={ui.personProjects}>
                <p className={ui.cardRowKey}>Projets en cours</p>
                {person.projects.length === 0 ? (
                  <p className={ui.muted} style={{ fontSize: 'var(--oc-size-label)' }}>
                    Aucun projet réservé cette semaine.
                  </p>
                ) : (
                  <ul className={ui.personProjectList}>
                    {person.projects.map((project) => (
                      <li key={project.name}>
                        <span>{project.name}</span>
                        <span className={ui.muted}>{project.hours} h</span>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </article>
          )
        })}
      </div>

      <div style={{ height: 'var(--oc-space-3)' }} />

      <Card title="Récapitulatif" flush>
        <div className={ui.tableWrap}>
          <table className={ui.table}>
            <thead>
              <tr>
                <th>Personne</th>
                <th>Rôle</th>
                <th className={ui.numeric}>Taux</th>
                <th className={ui.numeric}>Salaire</th>
                <th className={ui.numeric}>Réservé</th>
                <th className={ui.numeric}>Charge</th>
                <th>Projets</th>
              </tr>
            </thead>
            <tbody>
              {team.map((person) => (
                <tr key={person.name}>
                  <td style={{ fontWeight: 500 }}>{person.name}</td>
                  <td className={ui.muted}>{person.role}</td>
                  <td className={ui.numeric}>{money(person.rate)}</td>
                  <td className={ui.numeric}>{money(person.salary)}</td>
                  <td className={ui.numeric}>{person.booked} h</td>
                  <td className={ui.numeric}>{percent((person.booked / WEEK_HOURS) * 100)}</td>
                  <td className={ui.muted}>
                    {person.projects.map((p) => p.name).join(', ') || '—'}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </>
  )
}
