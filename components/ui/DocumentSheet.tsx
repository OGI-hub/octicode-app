import type { Client, LineItem, Org } from '@/lib/data/types'
import { frDate, money } from '@/lib/format'
import d from './Document.module.css'

interface Props {
  kind: 'Devis' | 'Facture'
  num: string
  org: Org
  client: Pick<Client, 'name' | 'contact' | 'email' | 'phone'>
  items: LineItem[]
  issued: string
  dueLabel: string
  due: string
}

/**
 * Rendu d'un document commercial.
 *
 * Le logo est inséré comme image depuis /brand : le brief §4 interdit de le
 * recomposer en texte, donc on ne fabrique jamais le nom de marque en typo.
 */
export function DocumentSheet({ kind, num, org, client, items, issued, dueLabel, due }: Props) {
  const subtotal = items.reduce((sum, i) => sum + i.qty * i.price, 0)
  const discount = items.reduce((sum, i) => sum + i.disc, 0)
  const total = subtotal - discount

  return (
    <article className={d.sheet}>
      <header className={d.head}>
        <div className={d.brand}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/brand/octicode-icon-blue.svg" alt={`Logo ${org.name}`} className={d.logo} />
          <div>
            <div className={d.brandName}>{org.name}</div>
            <div className={d.brandLegal}>{org.legal}</div>
          </div>
        </div>
        <div className={d.docMeta}>
          <div className={d.docKind}>{kind}</div>
          <div className={d.docNum}>{num}</div>
        </div>
      </header>

      <div className={d.parties}>
        <div>
          <div className={d.partyLabel}>Émis par</div>
          <div className={d.partyName}>{org.legal}</div>
          <div className={d.partyLine}>{org.address}</div>
          <div className={d.partyLine}>
            {org.regLabel} {org.ice}
          </div>
          <div className={d.partyLine}>TVA {org.vat}</div>
          <div className={d.partyLine}>{org.email}</div>
        </div>
        <div>
          <div className={d.partyLabel}>Destinataire</div>
          <div className={d.partyName}>{client.name}</div>
          <div className={d.partyLine}>{client.contact}</div>
          <div className={d.partyLine}>{client.email}</div>
          <div className={d.partyLine}>{client.phone}</div>
        </div>
        <div>
          <div className={d.partyLabel}>Dates</div>
          <div className={d.partyLine}>Émis le {frDate(issued)}</div>
          <div className={d.partyLine}>
            {dueLabel} {frDate(due)}
          </div>
          <div className={d.partyLine}>Devise {org.base}</div>
        </div>
      </div>

      <table className={d.items}>
        <thead>
          <tr>
            <th>Prestation</th>
            <th className={d.right}>Qté</th>
            <th className={d.right}>Prix unitaire</th>
            <th className={d.right}>Remise</th>
            <th className={d.right}>Total</th>
          </tr>
        </thead>
        <tbody>
          {items.map((item) => (
            <tr key={item.desc}>
              <td>
                <div className={d.itemDesc}>{item.desc}</div>
                <div className={d.itemNote}>{item.note}</div>
              </td>
              <td className={d.right}>{item.qty}</td>
              <td className={d.right}>{money(item.price)}</td>
              <td className={d.right}>{item.disc ? `− ${money(item.disc)}` : '—'}</td>
              <td className={d.right} style={{ fontWeight: 500 }}>
                {money(item.total)}
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      <div className={d.totals}>
        <div className={d.totalsBox}>
          <div className={d.totalRow}>
            <span>Sous-total</span>
            <span>
              {money(subtotal)} {org.base}
            </span>
          </div>
          <div className={d.totalRow}>
            <span>Remise</span>
            <span>
              {discount ? `− ${money(discount)}` : money(0)} {org.base}
            </span>
          </div>
          <div className={d.totalRow}>
            <span>TVA (0 %)</span>
            <span>
              {money(0)} {org.base}
            </span>
          </div>
          <div className={d.totalGrand}>
            <span>Total</span>
            <span>
              {money(total)} {org.base}
            </span>
          </div>
        </div>
      </div>

      <footer className={d.footer}>
        <div>
          <div className={d.footerTerm}>Coordonnées bancaires</div>
          <div className={d.footerValue}>{org.bank}</div>
        </div>
        <div>
          <div className={d.footerTerm}>Contact</div>
          <div className={d.footerValue}>{org.contact}</div>
          <div className={d.footerValue}>{org.phone}</div>
        </div>
        <div>
          <div className={d.footerTerm}>Identification</div>
          <div className={d.footerValue}>
            {org.regLabel} {org.ice}
          </div>
          <div className={d.footerValue}>TVA {org.vat}</div>
        </div>
      </footer>
    </article>
  )
}
