import type { Metadata } from 'next'
import Link from 'next/link'
import { Card, PageHeader, Progress, StatGrid, ui } from '@/components/ui'
import { getInvoices, getKpi, getQuotes } from '@/lib/data/billing'
import { getPipeline, isOpen, weighted } from '@/lib/data/pipeline'
import { getProjects, freeHours, getTeam, marginOf, overloaded } from '@/lib/data/delivery'
import { getBudget, getGoals, YEAR_FRACTION } from '@/lib/data/steering'
import { getActiveOrg } from '@/lib/org/active'
import { money, percent } from '@/lib/format'

export const metadata: Metadata = { title: 'Analyses' }

/**
 * Analyses.
 *
 * Cet écran ne montre pas de données nouvelles : il croise celles des autres
 * pour formuler des constats. À deux fondateurs, l'utile n'est pas un graphique
 * de plus, c'est une phrase qui dit où regarder — chacune renvoie vers l'écran
 * qui permet d'agir.
 */
export default async function InsightsPage() {
  const org = await getActiveOrg()
  const kpi = getKpi(org.id)
  const invoices = getInvoices(org.id)
  const quotes = getQuotes(org.id)
  const pipeline = getPipeline(org.id)
  const projects = getProjects(org.id)
  const team = getTeam()
  const budget = getBudget(org.id)
  const goals = getGoals(org.id)

  const open = pipeline.filter(isOpen)
  const forecast = goals.actual.reduce((s, v) => s + v, 0) + open.reduce((s, o) => s + weighted(o), 0)
  const budgetActual = budget.lines.reduce((s, l) => s + l.actual, 0)
  const overdue = invoices.filter((i) => i.status === 'Overdue')
  const thinMargin = projects.filter((p) => marginOf(p) < 35)
  const over = overloaded(team)
  const staleQuotes = quotes.filter((q) => q.status === 'Sent')

  const findings = [
    overdue.length > 0 && {
      tone: 'danger' as const,
      title: `${money(overdue.reduce((s, i) => s + i.balance, 0))} ${org.base} en retard de paiement`,
      body: `${overdue.length} facture${overdue.length > 1 ? 's ont' : ' a'} dépassé son échéance. C'est de la trésorerie déjà gagnée qui dort.`,
      href: '/invoices',
      cta: 'Voir les factures',
    },
    over.length > 0 && {
      tone: 'warning' as const,
      title: `${over.map((p) => p.name.split(' ')[0]).join(' et ')} en surcharge`,
      body: `Au-delà de 100 % sur au moins une semaine, alors qu'il reste ${freeHours(team)} heures libres ailleurs dans l'équipe.`,
      href: '/allocation',
      cta: 'Voir l’affectation',
    },
    thinMargin.length > 0 && {
      tone: 'warning' as const,
      title: `${thinMargin.length} projet${thinMargin.length > 1 ? 's' : ''} sous 35 % de marge`,
      body: `${thinMargin.map((p) => p.name).join(', ')}. Le coût de production ronge le prix signé.`,
      href: '/projects',
      cta: 'Voir les projets',
    },
    forecast < goals.annual && {
      tone: 'warning' as const,
      title: `${money(goals.annual - forecast)} ${org.base} manquants sur l'objectif annuel`,
      body: `La prévision, pipeline pondéré compris, couvre ${percent((forecast / goals.annual) * 100)} de l'objectif 2026.`,
      href: '/goals',
      cta: 'Voir les objectifs',
    },
    budgetActual / budget.annual > YEAR_FRACTION && {
      tone: 'warning' as const,
      title: 'Le budget se consomme plus vite que l’année ne passe',
      body: `${percent((budgetActual / budget.annual) * 100)} du budget dépensé pour ${percent(YEAR_FRACTION * 100)} de l'année écoulée.`,
      href: '/budgets',
      cta: 'Voir les budgets',
    },
    staleQuotes.length > 0 && {
      tone: 'info' as const,
      title: `${money(staleQuotes.reduce((s, q) => s + q.amount, 0))} ${org.base} de devis sans réponse`,
      body: `${staleQuotes.length} devis envoyé${staleQuotes.length > 1 ? 's' : ''} attend${staleQuotes.length > 1 ? 'ent' : ''} une décision du client.`,
      href: '/quotes',
      cta: 'Voir les devis',
    },
  ].filter(Boolean) as {
    tone: 'danger' | 'warning' | 'info'
    title: string
    body: string
    href: string
    cta: string
  }[]

  const toneClass = {
    danger: ui.findingDanger,
    warning: ui.findingWarning,
    info: ui.findingInfo,
  }

  return (
    <>
      <PageHeader
        title="Analyses"
        subtitle={`Ce qui mérite votre attention cette semaine · ${org.name}`}
      />

      <StatGrid
        stats={[
          {
            label: 'Taux d’encaissement',
            value: percent(kpi.rate),
            tone: 'primary',
            sub: `${money(kpi.col)} sur ${money(kpi.inv)} ${org.base}`,
          },
          {
            label: 'Couverture de l’objectif',
            value: percent(goals.annual ? (forecast / goals.annual) * 100 : 0),
            sub: 'Signé plus pipeline pondéré',
          },
          {
            label: 'Marge moyenne',
            value: percent(
              projects.length
                ? projects.reduce((s, p) => s + marginOf(p), 0) / projects.length
                : 0,
            ),
            sub: `Sur ${projects.length} projets`,
          },
          {
            label: 'Points d’attention',
            value: String(findings.length),
            tone: findings.length > 3 ? 'warning' : 'default',
            sub: findings.length ? 'Détaillés ci-dessous' : 'Rien à signaler',
          },
        ]}
      />

      {findings.length === 0 ? (
        <Card>
          <div className={ui.empty}>
            <p className={ui.emptyTitle}>Rien à signaler</p>
            <p>Encaissement, charge, marges, objectifs et budgets sont tous dans le vert.</p>
          </div>
        </Card>
      ) : (
        <div className={ui.findings}>
          {findings.map((f) => (
            <article key={f.title} className={`${ui.finding} ${toneClass[f.tone]}`}>
              <h2 className={ui.findingTitle}>{f.title}</h2>
              <p className={ui.findingBody}>{f.body}</p>
              <Link href={f.href} className={ui.rowLink}>
                {f.cta} →
              </Link>
            </article>
          ))}
        </div>
      )}

      <div style={{ height: 'var(--oc-space-3)' }} />

      <div className={ui.grid2}>
        <Card title="Encaissement">
          <div style={{ marginBottom: 'var(--oc-space-4)' }}>
            <Progress value={kpi.rate} />
          </div>
          <div className={ui.stack}>
            <div className={ui.lineBetween}>
              <span className={ui.muted}>Facturé</span>
              <span>
                {money(kpi.inv)} {org.base}
              </span>
            </div>
            <div className={ui.lineBetween}>
              <span className={ui.muted}>Encaissé</span>
              <span style={{ fontWeight: 600 }}>
                {money(kpi.col)} {org.base}
              </span>
            </div>
            <div className={ui.lineBetween}>
              <span className={ui.muted}>En retard</span>
              <span style={{ color: kpi.od ? 'var(--oc-danger)' : undefined }}>
                {money(kpi.od)} {org.base}
              </span>
            </div>
          </div>
        </Card>

        <Card title="Objectif annuel">
          <div style={{ marginBottom: 'var(--oc-space-4)' }}>
            <Progress
              value={goals.annual ? (forecast / goals.annual) * 100 : 0}
              color={forecast >= goals.annual ? 'var(--oc-blue-primary)' : 'var(--oc-warning)'}
            />
          </div>
          <div className={ui.stack}>
            <div className={ui.lineBetween}>
              <span className={ui.muted}>Objectif</span>
              <span>
                {money(goals.annual)} {org.base}
              </span>
            </div>
            <div className={ui.lineBetween}>
              <span className={ui.muted}>Prévision</span>
              <span style={{ fontWeight: 600 }}>
                {money(forecast)} {org.base}
              </span>
            </div>
            <div className={ui.lineBetween}>
              <span className={ui.muted}>Écart</span>
              <span>
                {money(Math.max(0, goals.annual - forecast))} {org.base}
              </span>
            </div>
          </div>
        </Card>
      </div>
    </>
  )
}
