/**
 * Modèle de domaine OctiCode.
 *
 * Ces types sont la frontière entre l'application et ses sources de données.
 * Les écrans ne connaissent qu'eux — jamais un JSON, jamais une feuille Excel,
 * jamais une carte Trello. Voir lib/data/source/ pour les points de branchement.
 */

export type OrgId = 'octicode' | 'octigrowth' | 'octistart' | 'octisight'
export type CurrencyCode = 'MAD' | 'EUR' | 'USD' | 'GBP'

/** Une entité juridique. Chaque entité facture dans sa propre devise de base. */
export interface Org {
  id: OrgId
  name: string
  plan: string
  initials: string
  tint: string
  base: CurrencyCode
  legal: string
  address: string
  /** « ICE » au Maroc, « Company no. » au Royaume-Uni. */
  regLabel: string
  ice: string
  contact: string
  vat: string
  email: string
  phone: string
  bank: string
}

export interface Client {
  orgId: OrgId
  id: string
  name: string
  contact: string
  email: string
  phone: string
  initials: string
  /** Montants exprimés dans la devise de base de l'organisation. */
  invoiced: number
  paid: number
  outstanding: number
  overdue: number
  nextDue: string
  status: ClientStatus
}

export type ClientStatus = 'Current' | 'Due Soon' | 'Overdue' | 'Paid'

export interface Invoice {
  orgId: OrgId
  num: string
  client: string
  total: number
  paid: number
  balance: number
  due: string
  status: InvoiceStatus
}

export type InvoiceStatus = 'Paid' | 'Partial' | 'Overdue' | 'Sent' | 'Draft'

export interface Quote {
  orgId: OrgId
  num: string
  client: string
  date: string
  expiry: string
  amount: number
  status: QuoteStatus
  by: string
}

export type QuoteStatus = 'Accepted' | 'Sent' | 'Draft' | 'Declined' | 'Expired'

export interface Payment {
  orgId: OrgId
  date: string
  client: string
  invoice: string
  amount: number
  method: PaymentMethod
  ref: string
  by: string
}

export type PaymentMethod = 'Bank Transfer' | 'Cheque' | 'Cash' | 'Card' | 'Stripe'

/** Ligne d'un devis ou d'une facture. */
export interface LineItem {
  desc: string
  note: string
  qty: number
  price: number
  tax: string
  disc: number
  total: number
}

/** Échéancier : structure d'un plan de paiement adossé à une facture. */
export interface PlanStruct {
  project: string
  /** Part payée à la signature, en fraction (0.25 = 25 %). */
  upfrontPct: number
  /** Nombre d'instalments après l'acompte. */
  n: number
  /** Index du mois de départ dans `planMonths`. */
  start: number
}

export interface PlanInstalment {
  label: string
  amount: number
  month: string
  covered: number
  status: 'Paid' | 'Partial' | 'Scheduled' | 'Overdue'
}

/** Indicateurs de tête de dashboard, par organisation. */
export interface OrgKpi {
  /** Total facturé. */ inv: number
  /** Encaissé. */ col: number
  /** En attente. */ out: number
  /** Échéant sous 30 jours. */ due: number
  /** En retard. */ od: number
  /** Devis en attente. */ quo: number
  /** Taux d'encaissement, en pourcentage. */ rate: number
}

export interface CalendarEntry {
  day: number
  client: string
  amount: string
  status: 'Overdue' | 'Due Soon' | 'Upcoming'
}

/* ---------------------------------------------------------------- pipeline */

/**
 * Une opportunité, du premier contact à la signature.
 *
 * Le prototype séparait « leads » et « deals » en deux objets. Ils sont
 * fusionnés ici : à deux fondateurs, un prospect qui se qualifie ne change pas
 * de nature, il avance dans le même tunnel.
 */
export interface Opportunity {
  id: string
  /** Interlocuteur pour un lead, intitulé de l'affaire pour un deal. */
  title: string
  client: string
  initials: string
  value: number
  stage: Stage
  owner: string
  source?: string
  /** Devis rattaché, si l'affaire a été chiffrée. */
  quote?: string
  /** Mois de clôture attendu, format « 30 Sep ». */
  close?: string
  /** Index du mois de création, 0 = janvier. */
  created: number
  /** Probabilité de succès, en pourcentage. */
  probability: number
}

export type Stage =
  | 'New'
  | 'Contacted'
  | 'Qualified'
  /** Lead devenu opportunité chiffrable — l'équivalent de « Qualifié » côté deals. */
  | 'Converted'
  | 'Discovery'
  | 'Proposal'
  | 'Negotiation'
  | 'Won'
  | 'Lost'

/* ---------------------------------------------------------------- livraison */

export interface Project {
  id: string
  name: string
  client: string
  /** Facture portant l'échéancier du projet. */
  plan: string
  revenue: number
  cost: number
  status: ProjectStatus
}

export type ProjectStatus = 'In progress' | 'Delivered' | 'On hold' | 'Planning'

/** Ligne de coût d'un projet : temps passé, quote-part de salaire, ou externe. */
export interface CostLine {
  who: string
  role: string
  kind: 'Hourly' | 'Allocation' | 'External'
  amount: number
  hours?: number
  rate?: number
  /** Pourcentage du salaire mensuel imputé au projet. */
  pctOf?: number
  salary?: number
  basis?: string
}

export interface Person {
  name: string
  role: string
  initials: string
  /** Taux horaire facturé au client. */
  rate: number
  /** Salaire mensuel. */
  salary: number
  /** Heures réservées cette semaine. */
  booked: number
  /** Taux de charge hebdomadaire, en pourcentage. */
  utilisation: number[]
  projects: { name: string; hours: number }[]
}

export interface StaffingNeed {
  project: string
  client: string
  role: string
  hours: number
  from: string
}

/* ---------------------------------------------------------------- pilotage */

export interface Channel {
  channel: string
  type: 'Paid' | 'Owned' | 'Earned'
  spend: number
  leads: number
  deals: number
  revenue: number
}

export interface Budget {
  annual: number
  lines: { category: string; budget: number; actual: number }[]
}

export interface Goals {
  annual: number
  quarters: number[]
  actual: number[]
  owners: { name: string; target: number; actual: number }[]
}
