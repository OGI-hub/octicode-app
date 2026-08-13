import type { Budget, Channel, Goals, OrgId } from './types'

import marketingRaw from './source/fixtures/marketing.json'
import budgetsRaw from './source/fixtures/budgets.json'
import goalsRaw from './source/fixtures/goals.json'

/**
 * Pilotage : marketing, budgets, objectifs.
 *
 * Ces trois écrans sont volontairement resserrés par rapport au prototype.
 * On garde ce qui aide à décider — le retour sur dépense, l'écart au budget,
 * l'écart à l'objectif — et on écarte la ventilation fine, qui suppose
 * quelqu'un pour l'entretenir.
 */

const marketing = marketingRaw as unknown as {
  channels: Record<string, Channel[]>
  tints: Record<string, string>
}
const budgets = budgetsRaw as unknown as Record<string, { annual: number; lines: [string, number, number][] }>
const goals = goalsRaw as unknown as Record<
  string,
  { annual: number; quarters: number[]; actual: number[]; owners: [string, number, number][] }
>

export function getChannels(orgId: OrgId): Channel[] {
  return (marketing.channels[orgId] ?? []).map((c) => ({ ...c, type: c.type as Channel['type'] }))
}

export function channelTint(channel: string): string {
  return marketing.tints[channel] ?? 'var(--oc-blue-accent)'
}

export function getBudget(orgId: OrgId): Budget {
  const b = budgets[orgId]
  if (!b) return { annual: 0, lines: [] }
  return {
    annual: b.annual,
    lines: b.lines.map(([category, budget, actual]) => ({ category, budget, actual })),
  }
}

export function getGoals(orgId: OrgId): Goals {
  const g = goals[orgId]
  if (!g) return { annual: 0, quarters: [], actual: [], owners: [] }
  return {
    annual: g.annual,
    quarters: g.quarters,
    actual: g.actual,
    owners: g.owners.map(([name, target, actual]) => ({ name, target, actual })),
  }
}

/**
 * Fraction de l'année écoulée au 13 août 2026.
 *
 * Sert à projeter une dépense en fin d'année : dépenser 60 % du budget quand
 * 62 % de l'année est passée n'est pas un dérapage, dépenser 60 % à mi-année
 * en est un. Sans ce repère, le chiffre brut ne dit rien.
 */
export const YEAR_FRACTION = 225 / 365

export const CATEGORY_LABEL: Record<string, string> = {
  Payroll: 'Masse salariale',
  Marketing: 'Marketing',
  Subcontractors: 'Sous-traitance',
  'Software & tools': 'Logiciels et outils',
  'Office & travel': 'Bureau et déplacements',
}

export const CHANNEL_LABEL: Record<string, string> = {
  'Google Ads': 'Google Ads',
  'Meta Ads': 'Meta Ads',
  'LinkedIn Ads': 'LinkedIn Ads',
  'Organic search': 'Référencement naturel',
  Referral: 'Recommandation',
  Email: 'E-mail',
  Events: 'Événements',
}

export const CHANNEL_TYPE_LABEL: Record<Channel['type'], string> = {
  Paid: 'Payant',
  Owned: 'Propriétaire',
  Earned: 'Acquis',
}
