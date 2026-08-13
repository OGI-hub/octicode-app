/**
 * Sélecteur de source de données.
 *
 * Aujourd'hui : `fixtures` — des JSON extraits du prototype HTML.
 * Demain :
 *   - `excel`  → factures, paiements, échéanciers (voir ./excel/README.md)
 *   - `trello` → pipeline, projets            (voir ./trello/README.md)
 *
 * Tout le reste de l'application passe par lib/data/*.ts, qui appelle ce module.
 * Changer de source ne doit toucher que ce fichier et le dossier correspondant.
 */

import clients from './fixtures/clients.json'
import invoices from './fixtures/invoices.json'
import quotes from './fixtures/quotes.json'
import payments from './fixtures/payments.json'
import orgs from './fixtures/orgs.json'
import kpis from './fixtures/kpis.json'
import plans from './fixtures/plans.json'
import lineItems from './fixtures/lineItems.json'
import calendar from './fixtures/calendar.json'
import fx from './fixtures/fx.json'
import leads from './fixtures/leads.json'
import deals from './fixtures/deals.json'

export type SourceName = 'fixtures' | 'excel' | 'trello'

/** Source active. Passe à `excel` / `trello` quand les connecteurs existent. */
export const ACTIVE_SOURCE: SourceName =
  (process.env.NEXT_PUBLIC_DATA_SOURCE as SourceName | undefined) ?? 'fixtures'

export const raw = {
  orgs,
  clients,
  invoices,
  quotes,
  payments,
  kpis,
  plans,
  lineItems,
  calendar,
  fx,
  leads,
  deals,
}
