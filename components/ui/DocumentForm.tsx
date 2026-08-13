'use client'

import { useMemo, useState } from 'react'
import type { Client, LineItem, Org } from '@/lib/data/types'
import { money } from '@/lib/format'
import s from './form.module.css'

interface Props {
  kind: 'Devis' | 'Facture'
  org: Org
  clients: Client[]
  template: LineItem[]
  nextNumber: string
}

/**
 * Création d'un devis ou d'une facture.
 *
 * Formulaire non persistant : cette version n'écrit nulle part, faute de
 * source de données inscriptible. Les totaux se recalculent en direct, ce qui
 * est le point que la revue doit permettre de juger.
 */
export function DocumentForm({ kind, org, clients, template, nextNumber }: Props) {
  const [clientId, setClientId] = useState(clients[0]?.id ?? '')
  const [issued, setIssued] = useState('2026-08-13')
  const [due, setDue] = useState('2026-09-12')
  const [items, setItems] = useState<LineItem[]>(template)

  const totals = useMemo(() => {
    const subtotal = items.reduce((sum, i) => sum + i.qty * i.price, 0)
    const discount = items.reduce((sum, i) => sum + i.disc, 0)
    return { subtotal, discount, total: subtotal - discount }
  }, [items])

  function update(index: number, patch: Partial<LineItem>) {
    setItems((prev) =>
      prev.map((item, i) => {
        if (i !== index) return item
        const next = { ...item, ...patch }
        return { ...next, total: next.qty * next.price - next.disc }
      }),
    )
  }

  function addLine() {
    setItems((prev) => [
      ...prev,
      { desc: '', note: '', qty: 1, price: 0, tax: '0%', disc: 0, total: 0 },
    ])
  }

  function removeLine(index: number) {
    setItems((prev) => prev.filter((_, i) => i !== index))
  }

  return (
    <form className={s.form} onSubmit={(e) => e.preventDefault()}>
      <div className={s.panel}>
        <div className={s.panelHead}>
          <h2 className={s.panelTitle}>Informations</h2>
          <span className={s.docNumber}>{nextNumber}</span>
        </div>

        <div className={s.fieldGrid}>
          <div className={s.field}>
            {/* Le brief §9 demande des libellés persistants plutôt que des
                placeholders, qui disparaissent dès qu'on saisit. */}
            <label className={s.label} htmlFor="client">
              Client
            </label>
            <select
              id="client"
              className={s.input}
              value={clientId}
              onChange={(e) => setClientId(e.target.value)}
            >
              {clients.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>

          <div className={s.field}>
            <label className={s.label} htmlFor="issued">
              Date d&apos;émission
            </label>
            <input
              id="issued"
              type="date"
              className={s.input}
              value={issued}
              onChange={(e) => setIssued(e.target.value)}
            />
          </div>

          <div className={s.field}>
            <label className={s.label} htmlFor="due">
              {kind === 'Devis' ? "Date d'expiration" : "Date d'échéance"}
            </label>
            <input
              id="due"
              type="date"
              className={s.input}
              value={due}
              onChange={(e) => setDue(e.target.value)}
            />
          </div>

          <div className={s.field}>
            <label className={s.label} htmlFor="currency">
              Devise
            </label>
            <input id="currency" className={s.input} value={org.base} readOnly />
            <p className={s.helper}>Fixée par l&apos;entité facturante ({org.legal}).</p>
          </div>
        </div>
      </div>

      <div className={s.panel}>
        <div className={s.panelHead}>
          <h2 className={s.panelTitle}>Lignes</h2>
          <button type="button" className={s.addButton} onClick={addLine}>
            + Ajouter une ligne
          </button>
        </div>

        <div className={s.lines}>
          {items.map((item, index) => (
            <div key={index} className={s.line}>
              <div className={s.lineMain}>
                <label className={s.srOnly} htmlFor={`desc-${index}`}>
                  Prestation, ligne {index + 1}
                </label>
                <input
                  id={`desc-${index}`}
                  className={s.input}
                  value={item.desc}
                  placeholder="Prestation"
                  onChange={(e) => update(index, { desc: e.target.value })}
                />
                <label className={s.srOnly} htmlFor={`note-${index}`}>
                  Détail, ligne {index + 1}
                </label>
                <input
                  id={`note-${index}`}
                  className={`${s.input} ${s.inputSubtle}`}
                  value={item.note}
                  placeholder="Détail"
                  onChange={(e) => update(index, { note: e.target.value })}
                />
              </div>

              <div className={s.lineNumbers}>
                <div className={s.lineField}>
                  <label className={s.lineLabel} htmlFor={`qty-${index}`}>
                    Qté
                  </label>
                  <input
                    id={`qty-${index}`}
                    type="number"
                    min={0}
                    className={s.input}
                    value={item.qty}
                    onChange={(e) => update(index, { qty: Number(e.target.value) })}
                  />
                </div>
                <div className={s.lineField}>
                  <label className={s.lineLabel} htmlFor={`price-${index}`}>
                    Prix unitaire
                  </label>
                  <input
                    id={`price-${index}`}
                    type="number"
                    min={0}
                    className={s.input}
                    value={item.price}
                    onChange={(e) => update(index, { price: Number(e.target.value) })}
                  />
                </div>
                <div className={s.lineField}>
                  <label className={s.lineLabel} htmlFor={`disc-${index}`}>
                    Remise
                  </label>
                  <input
                    id={`disc-${index}`}
                    type="number"
                    min={0}
                    className={s.input}
                    value={item.disc}
                    onChange={(e) => update(index, { disc: Number(e.target.value) })}
                  />
                </div>
                <div className={s.lineTotal}>
                  <span className={s.lineLabel}>Total</span>
                  <span className={s.lineTotalValue}>{money(item.total)}</span>
                </div>
                <button
                  type="button"
                  className={s.removeButton}
                  onClick={() => removeLine(index)}
                  aria-label={`Supprimer la ligne ${index + 1}`}
                >
                  ×
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className={s.summary}>
        <div className={s.summaryRow}>
          <span>Sous-total</span>
          <span>
            {money(totals.subtotal)} {org.base}
          </span>
        </div>
        <div className={s.summaryRow}>
          <span>Remise</span>
          <span>
            {totals.discount ? `− ${money(totals.discount)}` : money(0)} {org.base}
          </span>
        </div>
        <div className={s.summaryRow}>
          <span>TVA (0 %)</span>
          <span>
            {money(0)} {org.base}
          </span>
        </div>
        <div className={s.summaryTotal}>
          <span>Total</span>
          <span>
            {money(totals.total)} {org.base}
          </span>
        </div>
      </div>

      <div className={s.actions}>
        <p className={s.notice}>
          Cette version ne sauvegarde pas encore : il n&apos;y a pas de source de données
          inscriptible. Voir <code>lib/data/source/</code>.
        </p>
        <div className={s.actionButtons}>
          <button type="button" className={`${s.button} ${s.outline}`} disabled>
            Enregistrer en brouillon
          </button>
          <button type="button" className={`${s.button} ${s.primary}`} disabled>
            Envoyer au client
          </button>
        </div>
      </div>
    </form>
  )
}
