import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { Badge, Breadcrumb, ButtonLink, Card, DefList, PageHeader, Progress, StatGrid, ui } from '@/components/ui'
import { OPEN_STAGES, STAGE_LABEL, STAGE_ORDER, getOpportunity, weighted } from '@/lib/data/pipeline'
import { getQuote } from '@/lib/data/billing'
import { getActiveOrg } from '@/lib/org/active'
import { frDate, money, percent } from '@/lib/format'

type Params = { params: Promise<{ dealId: string }> }

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { dealId } = await params
  const org = await getActiveOrg()
  return { title: getOpportunity(org.id, dealId)?.title ?? 'Affaire' }
}

export default async function DealPage({ params }: Params) {
  const { dealId } = await params
  const org = await getActiveOrg()
  const deal = getOpportunity(org.id, dealId)
  if (!deal) notFound()

  const quote = deal.quote ? getQuote(org.id, deal.quote) : undefined
  const closed = deal.stage === 'Won' || deal.stage === 'Lost'
  const stageIndex = STAGE_ORDER.indexOf(deal.stage)
  const openStages = OPEN_STAGES

  return (
    <>
      <Breadcrumb items={[{ label: 'Pipeline', href: '/pipeline' }, { label: deal.title }]} />

      <PageHeader
        title={deal.title}
        subtitle={`${deal.client} · suivi par ${deal.owner}${deal.close ? ` · clôture attendue ${frDate(deal.close)}` : ''}`}
        actions={
          quote ? (
            <ButtonLink href={`/quotes/${quote.num}`} variant="outline">
              Voir le devis
            </ButtonLink>
          ) : (
            <ButtonLink href="/quotes/new">Établir un devis</ButtonLink>
          )
        }
      />

      <StatGrid
        stats={[
          { label: 'Valeur', value: money(deal.value), unit: org.base },
          {
            label: 'Valeur pondérée',
            value: money(weighted(deal)),
            unit: org.base,
            tone: 'primary',
            sub: `${percent(deal.probability)} de probabilité`,
          },
          {
            label: 'Étape',
            value: STAGE_LABEL[deal.stage],
            tone: deal.stage === 'Won' ? 'primary' : deal.stage === 'Lost' ? 'danger' : 'default',
          },
          {
            label: 'Devis rattaché',
            value: quote ? quote.num : 'Aucun',
            sub: quote ? `${money(quote.amount)} ${org.base}` : 'À chiffrer',
          },
        ]}
      />

      <Card title="Avancement">
        {closed ? (
          <p className={ui.muted}>
            Affaire {deal.stage === 'Won' ? 'signée' : 'perdue'} — le tunnel n&apos;est plus actif.
          </p>
        ) : (
          <>
            <div style={{ marginBottom: 'var(--oc-space-4)' }}>
              <Progress value={((stageIndex + 1) / openStages.length) * 100} />
            </div>
            <ol className={ui.steps}>
              {openStages.map((stage, i) => (
                <li
                  key={stage}
                  className={`${ui.step} ${i <= stageIndex ? ui.stepDone : ''} ${i === stageIndex ? ui.stepCurrent : ''}`}
                >
                  <span className={ui.stepDot} aria-hidden="true" />
                  <span>{STAGE_LABEL[stage]}</span>
                </li>
              ))}
            </ol>
          </>
        )}
      </Card>

      <div style={{ height: 'var(--oc-space-3)' }} />

      <div className={ui.grid2}>
        <Card title="Détail">
          <DefList
            items={[
              { term: 'Client', value: deal.client },
              { term: 'Responsable', value: deal.owner },
              { term: 'Origine', value: deal.source ?? 'Non renseignée' },
              { term: 'Clôture attendue', value: deal.close ? frDate(deal.close) : '—' },
              { term: 'Entité facturante', value: org.legal },
              { term: 'Devise', value: org.base },
            ]}
          />
        </Card>

        <Card title="Prochaine action">
          <p style={{ marginBottom: 'var(--oc-space-3)' }}>
            {deal.stage === 'Won'
              ? 'Convertir le devis accepté en facture et poser l’échéancier.'
              : deal.stage === 'Lost'
                ? 'Rien à faire. Noter le motif de perte aiderait les affaires suivantes.'
                : quote
                  ? 'Relancer le client sur le devis envoyé.'
                  : 'Chiffrer l’affaire et envoyer un devis.'}
          </p>
          {deal.stage === 'Won' && quote ? (
            <Link href={`/quotes/${quote.num}/convert`} className={ui.rowLink}>
              Convertir en facture
            </Link>
          ) : null}
        </Card>
      </div>
    </>
  )
}
