import type { BadgeTone } from './index'
import type { ClientStatus, InvoiceStatus, PlanInstalment, QuoteStatus } from '@/lib/data/types'

/**
 * Correspondance statut → ton de badge.
 *
 * Centralisée ici pour qu'un « Overdue » ait la même couleur dans la liste des
 * factures, la fiche client et l'échéancier. Le brief §2 demande que le rouge
 * reste rare : il est réservé au retard de paiement avéré.
 */

export function invoiceTone(status: InvoiceStatus): BadgeTone {
  switch (status) {
    case 'Paid':
      return 'success'
    case 'Overdue':
      return 'danger'
    case 'Partial':
      return 'warning'
    case 'Sent':
      return 'info'
    default:
      return 'neutral'
  }
}

export function quoteTone(status: QuoteStatus): BadgeTone {
  switch (status) {
    case 'Accepted':
      return 'success'
    case 'Declined':
      return 'danger'
    case 'Expired':
      return 'warning'
    case 'Sent':
      return 'info'
    default:
      return 'neutral'
  }
}

export function clientTone(status: ClientStatus): BadgeTone {
  switch (status) {
    case 'Paid':
      return 'success'
    case 'Overdue':
      return 'danger'
    case 'Due Soon':
      return 'warning'
    default:
      return 'info'
  }
}

export function planTone(status: PlanInstalment['status']): BadgeTone {
  switch (status) {
    case 'Paid':
      return 'success'
    case 'Overdue':
      return 'danger'
    case 'Partial':
      return 'warning'
    default:
      return 'neutral'
  }
}

/** Libellés français, les fixtures venant du prototype anglais. */
export const INVOICE_LABEL: Record<InvoiceStatus, string> = {
  Paid: 'Payée',
  Partial: 'Partielle',
  Overdue: 'En retard',
  Sent: 'Envoyée',
  Draft: 'Brouillon',
}

export const QUOTE_LABEL: Record<QuoteStatus, string> = {
  Accepted: 'Accepté',
  Sent: 'Envoyé',
  Draft: 'Brouillon',
  Declined: 'Refusé',
  Expired: 'Expiré',
}

export const CLIENT_LABEL: Record<ClientStatus, string> = {
  Current: 'À jour',
  'Due Soon': 'Échéance proche',
  Overdue: 'En retard',
  Paid: 'Soldé',
}

export const PLAN_LABEL: Record<PlanInstalment['status'], string> = {
  Paid: 'Payée',
  Partial: 'Partielle',
  Scheduled: 'Planifiée',
  Overdue: 'En retard',
}

export const METHOD_LABEL: Record<string, string> = {
  'Bank Transfer': 'Virement',
  Cheque: 'Chèque',
  Cash: 'Espèces',
  Card: 'Carte',
  Stripe: 'Stripe',
}
