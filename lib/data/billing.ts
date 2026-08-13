/**
 * Accès aux données de facturation.
 *
 * Les écrans appellent ces fonctions, jamais un JSON. Le jour où la source
 * devient un classeur Excel, seul lib/data/source/ change.
 */

import { raw } from './source'
import type {
  Client,
  Invoice,
  LineItem,
  OrgId,
  OrgKpi,
  Payment,
  PlanInstalment,
  PlanStruct,
  Quote,
} from './types'

const clients = raw.clients as Client[]
const invoices = raw.invoices as Invoice[]
const quotes = raw.quotes as Quote[]
const payments = raw.payments as Payment[]
const kpis = raw.kpis as Record<OrgId, OrgKpi>
const plans = raw.plans as { months: string[]; structs: Record<string, PlanStruct> }

export function getClients(orgId: OrgId): Client[] {
  return clients.filter((c) => c.orgId === orgId)
}

export function getClient(orgId: OrgId, id: string): Client | undefined {
  return clients.find((c) => c.orgId === orgId && c.id === id)
}

export function getInvoices(orgId: OrgId): Invoice[] {
  return invoices.filter((i) => i.orgId === orgId)
}

export function getInvoice(orgId: OrgId, num: string): Invoice | undefined {
  return invoices.find((i) => i.orgId === orgId && i.num === num)
}

export function getInvoicesForClient(orgId: OrgId, clientName: string): Invoice[] {
  return invoices.filter((i) => i.orgId === orgId && i.client === clientName)
}

export function getQuotes(orgId: OrgId): Quote[] {
  return quotes.filter((q) => q.orgId === orgId)
}

export function getQuote(orgId: OrgId, num: string): Quote | undefined {
  return quotes.find((q) => q.orgId === orgId && q.num === num)
}

export function getQuotesForClient(orgId: OrgId, clientName: string): Quote[] {
  return quotes.filter((q) => q.orgId === orgId && q.client === clientName)
}

export function getPayments(orgId: OrgId): Payment[] {
  return payments.filter((p) => p.orgId === orgId)
}

export function getPaymentsForClient(orgId: OrgId, clientName: string): Payment[] {
  return payments.filter((p) => p.orgId === orgId && p.client === clientName)
}

/**
 * Une facture existe-t-elle vraiment ?
 *
 * Les paiements peuvent référencer un numéro absent du référentiel — le jeu de
 * données du prototype en contient déjà un (INV-2026-0018), et un import Excel
 * en produira davantage. On vérifie avant de fabriquer un lien : un lien mort
 * dans une application de facturation fait douter de tout le reste.
 */
export function invoiceExists(orgId: OrgId, num: string): boolean {
  return invoices.some((i) => i.orgId === orgId && i.num === num)
}

/** Paiements dont la facture de rattachement est introuvable. */
export function getOrphanPayments(orgId: OrgId): Payment[] {
  return getPayments(orgId).filter((p) => !invoiceExists(orgId, p.invoice))
}

export function getPaymentsForInvoice(orgId: OrgId, num: string): Payment[] {
  return payments.filter((p) => p.orgId === orgId && p.invoice === num)
}

export function getKpi(orgId: OrgId): OrgKpi {
  return kpis[orgId]
}

export function getLineItems(): LineItem[] {
  return raw.lineItems as LineItem[]
}

export const planMonths = plans.months

/**
 * Déroule l'échéancier d'une facture : acompte à la signature puis N instalments
 * mensuels. Les paiements déjà reçus sont imputés dans l'ordre chronologique,
 * ce qui donne le statut de chaque échéance.
 */
export function getPlan(orgId: OrgId, num: string): PlanInstalment[] | null {
  const invoice = getInvoice(orgId, num)
  const struct = plans.structs[num]
  if (!invoice || !struct) return null

  const upfront = Math.round(invoice.total * struct.upfrontPct)
  const each = Math.round((invoice.total - upfront) / struct.n)

  const rows: { label: string; amount: number }[] = [{ label: 'Acompte', amount: upfront }]
  for (let i = 0; i < struct.n; i++) {
    const last = i === struct.n - 1
    rows.push({
      label: `Échéance ${i + 1}`,
      amount: last ? invoice.total - upfront - each * (struct.n - 1) : each,
    })
  }

  // `remaining` s'épuise au fil des échéances : c'est ce qui distingue une
  // échéance soldée d'une échéance partiellement couverte.
  let remaining = invoice.paid
  return rows.map((row, i) => {
    const covered = Math.max(0, Math.min(row.amount, remaining))
    remaining -= covered
    const month = plans.months[Math.min(struct.start + i, plans.months.length - 1)] ?? ''
    const status: PlanInstalment['status'] =
      covered >= row.amount ? 'Paid' : covered > 0 ? 'Partial' : i === 0 ? 'Overdue' : 'Scheduled'
    return { label: row.label, amount: row.amount, month, covered, status }
  })
}

/** Factures adossées à un échéancier, pour la vue d'ensemble. */
export function getInvoicesWithPlan(orgId: OrgId): Invoice[] {
  return getInvoices(orgId).filter((i) => plans.structs[i.num])
}
