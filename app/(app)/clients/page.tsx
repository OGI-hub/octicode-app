import type { Metadata } from 'next'
import Link from 'next/link'
import { Avatar, Badge, ButtonLink, Card, PageHeader, StatGrid, ui } from '@/components/ui'
import { CLIENT_LABEL, clientTone } from '@/components/ui/status'
import { getClients } from '@/lib/data/billing'
import { getActiveOrg } from '@/lib/org/active'
import { frDate, money, plural } from '@/lib/format'

export const metadata: Metadata = { title: 'Clients' }

export default async function ClientsPage() {
  const org = await getActiveOrg()
  const clients = getClients(org.id)

  const invoiced = clients.reduce((sum, c) => sum + c.invoiced, 0)
  const outstanding = clients.reduce((sum, c) => sum + c.outstanding, 0)
  const overdue = clients.reduce((sum, c) => sum + c.overdue, 0)
  const atRisk = clients.filter((c) => c.overdue > 0)

  return (
    <>
      <PageHeader
        title="Clients"
        subtitle={`${plural(clients.length, 'client actif', 'clients actifs')} chez ${org.name}`}
        actions={<ButtonLink href="/quotes/new">Nouveau devis</ButtonLink>}
      />

      <StatGrid
        stats={[
          { label: 'Total facturé', value: money(invoiced), unit: org.base },
          { label: 'En attente', value: money(outstanding), unit: org.base },
          {
            label: 'En retard',
            value: money(overdue),
            unit: org.base,
            tone: overdue > 0 ? 'danger' : 'default',
            sub: atRisk.length
              ? `${plural(atRisk.length, 'client concerné', 'clients concernés')}`
              : 'Aucun client en retard',
          },
          {
            label: 'Encours moyen',
            value: clients.length ? money(outstanding / clients.length) : '—',
            unit: org.base,
            sub: 'Par client',
          },
        ]}
      />

      <Card title="Portefeuille" flush>
        <div className={ui.tableWrap}>
          <table className={ui.table}>
            <thead>
              <tr>
                <th>Client</th>
                <th>Contact</th>
                <th>Statut</th>
                <th className={ui.numeric}>Facturé</th>
                <th className={ui.numeric}>Encaissé</th>
                <th className={ui.numeric}>En attente</th>
                <th className={ui.numeric}>En retard</th>
                <th>Prochaine échéance</th>
              </tr>
            </thead>
            <tbody>
              {clients.map((client) => (
                <tr key={client.id}>
                  <td>
                    <span style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                      <Avatar initials={client.initials} />
                      <Link href={`/clients/${client.id}`} className={ui.rowLink}>
                        {client.name}
                      </Link>
                    </span>
                  </td>
                  <td className={ui.muted}>{client.contact}</td>
                  <td>
                    <Badge tone={clientTone(client.status)}>{CLIENT_LABEL[client.status]}</Badge>
                  </td>
                  <td className={ui.numeric}>{money(client.invoiced)}</td>
                  <td className={ui.numeric}>{money(client.paid)}</td>
                  <td className={ui.numeric}>{money(client.outstanding)}</td>
                  <td
                    className={ui.numeric}
                    style={{ color: client.overdue ? 'var(--oc-danger)' : 'var(--oc-text-faint)' }}
                  >
                    {client.overdue ? money(client.overdue) : '—'}
                  </td>
                  <td className={ui.nowrap}>{frDate(client.nextDue)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className={ui.cardList}>
          {clients.map((client) => (
            <div key={client.id} className={ui.cardRow}>
              <div className={ui.cardRowTop}>
                <Avatar initials={client.initials} />
                <Link href={`/clients/${client.id}`} className={ui.cardRowTitle}>
                  {client.name}
                </Link>
                <Badge tone={clientTone(client.status)}>{CLIENT_LABEL[client.status]}</Badge>
              </div>
              <div className={ui.cardRowFields}>
                <div className={ui.cardRowField}>
                  <span className={ui.cardRowKey}>En attente</span>
                  <span className={ui.cardRowValue}>
                    {money(client.outstanding)} {org.base}
                  </span>
                </div>
                <div className={ui.cardRowField}>
                  <span className={ui.cardRowKey}>En retard</span>
                  <span className={ui.cardRowValue}>
                    {client.overdue ? money(client.overdue) : '—'}
                  </span>
                </div>
                <div className={ui.cardRowField}>
                  <span className={ui.cardRowKey}>Contact</span>
                  <span className={ui.cardRowValue}>{client.contact}</span>
                </div>
                <div className={ui.cardRowField}>
                  <span className={ui.cardRowKey}>Prochaine échéance</span>
                  <span className={ui.cardRowValue}>{frDate(client.nextDue)}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </Card>
    </>
  )
}
