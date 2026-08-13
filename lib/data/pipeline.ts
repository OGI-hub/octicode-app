import { raw } from './source'
import { getOrg } from './orgs'
import { initials as ini } from '@/lib/format'
import type { Opportunity, OrgId, Stage } from './types'

/**
 * Pipeline commercial.
 *
 * Les fixtures du prototype gardaient deux listes distinctes, « leads » et
 * « deals », avec des champs différents. On les normalise ici en un seul type
 * `Opportunity` : c'est la couche de données qui absorbe cette hétérogénéité,
 * pas les écrans. Le jour où Trello alimente le pipeline, une carte produira
 * directement une Opportunity et cette normalisation disparaîtra.
 */

interface RawLead {
  name: string
  company: string
  value: number
  source: string
  owner: string
  stage: string
  created: number
  initials: string
}

interface RawDeal {
  client: string
  title: string
  value: number
  prob: number
  close: string
  owner: string
  stage: string
  quote: string
  created: number
  closeMon: number
  initials: string
}

const leads = raw.leads as unknown as RawLead[]
const deals = raw.deals as unknown as RawDeal[]

/** Probabilité par défaut d'une étape, quand l'affaire n'en porte pas. */
const STAGE_PROBABILITY: Record<Stage, number> = {
  New: 10,
  Contacted: 20,
  Qualified: 35,
  Converted: 40,
  Discovery: 45,
  Proposal: 65,
  Negotiation: 80,
  Won: 100,
  Lost: 0,
}

export const STAGE_ORDER: Stage[] = [
  'New',
  'Contacted',
  'Qualified',
  'Converted',
  'Discovery',
  'Proposal',
  'Negotiation',
  'Won',
  'Lost',
]

export const STAGE_LABEL: Record<Stage, string> = {
  New: 'Nouveau',
  Contacted: 'Contacté',
  Qualified: 'Qualifié',
  Converted: 'Converti',
  Discovery: 'Découverte',
  Proposal: 'Proposition',
  Negotiation: 'Négociation',
  Won: 'Gagné',
  Lost: 'Perdu',
}

/** Les étapes encore ouvertes — celles qui composent le pipeline actif. */
export const OPEN_STAGES: Stage[] = [
  'New',
  'Contacted',
  'Qualified',
  'Converted',
  'Discovery',
  'Proposal',
  'Negotiation',
]

function slug(value: string): string {
  return value
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
}

/**
 * Le prototype n'avait qu'un jeu de données commercial, réutilisé pour les
 * quatre entités via un facteur d'échelle. On le reproduit : les montants
 * suivent la taille de l'entité, les noms restent les mêmes.
 */
const SCALE: Record<OrgId, number> = {
  octicode: 1,
  octigrowth: 0.45,
  octistart: 0.22,
  octisight: 0.36,
}

export function getPipeline(orgId: OrgId): Opportunity[] {
  const scale = SCALE[orgId]
  const seen = new Set<string>()

  const uniqueId = (base: string) => {
    let id = base
    let n = 2
    while (seen.has(id)) id = `${base}-${n++}`
    seen.add(id)
    return id
  }

  const fromLeads: Opportunity[] = leads.map((l) => {
    const stage = l.stage as Stage
    return {
      id: uniqueId(slug(`${l.company}-${l.name}`)),
      title: l.name,
      client: l.company,
      initials: l.initials || ini(l.company),
      value: Math.round(l.value * scale),
      stage,
      owner: l.owner,
      source: l.source,
      created: l.created,
      probability: STAGE_PROBABILITY[stage] ?? 10,
    }
  })

  const fromDeals: Opportunity[] = deals.map((d) => {
    const stage = d.stage as Stage
    return {
      id: uniqueId(slug(`${d.client}-${d.title}`)),
      title: d.title,
      client: d.client,
      initials: d.initials || ini(d.client),
      value: Math.round(d.value * scale),
      stage,
      owner: d.owner,
      quote: d.quote || undefined,
      close: d.close,
      created: d.created,
      probability: d.prob || STAGE_PROBABILITY[stage] || 0,
    }
  })

  return [...fromDeals, ...fromLeads]
}

export function getOpportunity(orgId: OrgId, id: string): Opportunity | undefined {
  return getPipeline(orgId).find((o) => o.id === id)
}

export function isOpen(o: Opportunity): boolean {
  return o.stage !== 'Won' && o.stage !== 'Lost'
}

/** Valeur pondérée par la probabilité — la prévision, pas l'espoir. */
export function weighted(o: Opportunity): number {
  return (o.value * o.probability) / 100
}

/** Devise de l'entité, exposée ici pour éviter un second import dans les écrans. */
export function currencyOf(orgId: OrgId): string {
  return getOrg(orgId).base
}
