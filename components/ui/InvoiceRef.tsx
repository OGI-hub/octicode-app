import Link from 'next/link'
import { invoiceExists } from '@/lib/data/billing'
import type { OrgId } from '@/lib/data/types'
import s from './ui.module.css'

/**
 * Référence à une facture, rendue en lien seulement si la facture existe.
 *
 * Sinon on affiche le numéro accompagné d'une mention explicite : mieux vaut
 * signaler une donnée incohérente que produire un lien qui mène à une 404.
 */
export function InvoiceRef({
  orgId,
  num,
  className,
}: {
  orgId: OrgId
  num: string
  className?: string
}) {
  if (invoiceExists(orgId, num)) {
    return (
      <Link href={`/invoices/${num}`} className={className ?? s.rowLink}>
        {num}
      </Link>
    )
  }

  return (
    <span className={className} title="Facture introuvable dans le référentiel">
      {num}{' '}
      <span className={s.orphanTag} aria-label="facture introuvable">
        introuvable
      </span>
    </span>
  )
}
