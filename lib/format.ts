import type { CurrencyCode } from './data/types'

/**
 * Formatage monétaire. Le prototype affiche des groupes de milliers sans
 * symbole, la devise étant portée par le libellé de colonne — on garde ce
 * parti pris, il évite de faire déborder les tableaux.
 */
const nf = new Intl.NumberFormat('en-US', { maximumFractionDigits: 0 })

export function money(n: number): string {
  return nf.format(Math.round(n))
}

export function moneyWith(n: number, currency: CurrencyCode): string {
  return `${nf.format(Math.round(n))} ${currency}`
}

/**
 * Pourcentage à la française : espace insécable étroite avant le signe, comme
 * l'impose la typographie française. Le caractère U+202F évite qu'un retour à
 * la ligne sépare le nombre de son signe.
 */
export function percent(n: number): string {
  return `${Math.round(n)}\u202f%`
}

/** « 45,000 » → « 45k » pour les tuiles étroites. */
export function compact(n: number): string {
  if (Math.abs(n) >= 1_000_000) return `${(n / 1_000_000).toFixed(1)}M`
  if (Math.abs(n) >= 1_000) return `${Math.round(n / 1_000)}k`
  return String(Math.round(n))
}

export function initials(name: string): string {
  return name
    .split(/\s+/)
    .map((w) => w[0] ?? '')
    .join('')
    .slice(0, 2)
    .toUpperCase()
}

export function plural(n: number, one: string, many: string): string {
  return `${n} ${n === 1 ? one : many}`
}

/**
 * Dates.
 *
 * Les fixtures viennent du prototype anglais : « 15 Aug », « 12 Aug 2026 ».
 * L'interface étant en français, on traduit le mois à l'affichage plutôt que
 * de réécrire les données — le jour où la source devient Excel, ce sont de
 * vraies dates qui arriveront et cette fonction disparaîtra.
 */
const MONTHS_FR: Record<string, string> = {
  Jan: 'janv.',
  Feb: 'févr.',
  Mar: 'mars',
  Apr: 'avr.',
  May: 'mai',
  Jun: 'juin',
  Jul: 'juil.',
  Aug: 'août',
  Sep: 'sept.',
  Oct: 'oct.',
  Nov: 'nov.',
  Dec: 'déc.',
}

export function frDate(value: string): string {
  return value.replace(/\b(Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)\b/g, (m) =>
    MONTHS_FR[m] ?? m,
  )
}
