import type { Metadata } from 'next'
import { Card, PageHeader, StatGrid, ui } from '@/components/ui'
import { getCalendar } from '@/lib/data/orgs'
import { getActiveOrg } from '@/lib/org/active'
import { plural } from '@/lib/format'
import c from './calendar.module.css'

export const metadata: Metadata = { title: 'Calendrier' }

const WEEKDAYS = ['Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam', 'Dim']
const DAYS_IN_MONTH = 31
/** 1er août 2026 tombe un samedi → décalage de 5 dans une semaine commençant lundi. */
const FIRST_WEEKDAY_OFFSET = 5
const TODAY = 13

const toneClass: Record<string, string> = {
  Overdue: c.eventOverdue!,
  'Due Soon': c.eventSoon!,
  Upcoming: c.eventScheduled!,
}

const toneLabel: Record<string, string> = {
  Overdue: 'En retard',
  'Due Soon': 'Échéance proche',
  Upcoming: 'À venir',
}

export default async function CalendarPage() {
  const org = await getActiveOrg()
  const entries = getCalendar()

  const byDay = new Map<number, typeof entries>()
  for (const entry of entries) {
    const list = byDay.get(entry.day) ?? []
    list.push(entry)
    byDay.set(entry.day, list)
  }

  const overdue = entries.filter((e) => e.status === 'Overdue')
  const soon = entries.filter((e) => e.status === 'Due Soon')

  const cells: (number | null)[] = [
    ...Array.from({ length: FIRST_WEEKDAY_OFFSET }, () => null),
    ...Array.from({ length: DAYS_IN_MONTH }, (_, i) => i + 1),
  ]
  while (cells.length % 7 !== 0) cells.push(null)

  const daysWithEvents = [...byDay.keys()].sort((a, b) => a - b)

  return (
    <>
      <PageHeader title="Calendrier" subtitle={`Échéances d'encaissement · août 2026 · ${org.name}`} />

      <StatGrid
        stats={[
          {
            label: 'Échéances du mois',
            value: String(entries.length),
            sub: `Réparties sur ${plural(daysWithEvents.length, 'journée', 'journées')}`,
          },
          {
            label: 'En retard',
            value: String(overdue.length),
            tone: overdue.length ? 'danger' : 'default',
            sub: overdue.length ? 'À relancer en priorité' : 'Rien à relancer',
          },
          {
            label: 'Échéance proche',
            value: String(soon.length),
            tone: soon.length ? 'warning' : 'default',
            sub: 'Dans les prochains jours',
          },
          { label: 'Aujourd’hui', value: `${TODAY} août 2026` },
        ]}
      />

      <Card title="Août 2026" flush>
        <div className={c.grid}>
          {WEEKDAYS.map((day) => (
            <div key={day} className={c.weekday}>
              {day}
            </div>
          ))}

          {cells.map((day, i) => (
            <div key={i} className={`${c.day} ${day === null ? c.dayOutside : ''}`}>
              {day !== null ? (
                <>
                  <span className={c.dayNumber}>
                    {day === TODAY ? <span className={c.dayToday}>{day}</span> : day}
                  </span>
                  {(byDay.get(day) ?? []).map((entry, j) => (
                    <div key={j} className={`${c.event} ${toneClass[entry.status] ?? ''}`}>
                      <span className={c.eventClient}>{entry.client}</span>
                      <span>
                        {entry.amount} {org.base}
                      </span>
                    </div>
                  ))}
                </>
              ) : null}
            </div>
          ))}
        </div>

        <div className={c.agenda}>
          {daysWithEvents.map((day) => (
            <div key={day} className={c.agendaDay}>
              <div className={c.agendaDate}>
                <div className={c.agendaDayNum}>{day}</div>
                <div className={c.agendaDayLabel}>Août</div>
              </div>
              <div className={c.agendaEvents}>
                {(byDay.get(day) ?? []).map((entry, j) => (
                  <div key={j} className={`${c.event} ${toneClass[entry.status] ?? ''}`}>
                    <span className={c.eventClient}>{entry.client}</span>
                    <span>
                      {entry.amount} {org.base} · {toneLabel[entry.status]}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>

        <div className={c.legend}>
          {(['Overdue', 'Due Soon', 'Upcoming'] as const).map((status) => (
            <span key={status} className={c.legendItem}>
              <span
                className={`${c.legendSwatch} ${toneClass[status]}`}
                style={{ borderLeftColor: 'currentColor' }}
                aria-hidden="true"
              />
              {toneLabel[status]}
            </span>
          ))}
          <span className={ui.muted} style={{ marginLeft: 'auto' }}>
            Montants en {org.base}
          </span>
        </div>
      </Card>
    </>
  )
}
