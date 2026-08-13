import type { Metadata } from 'next'
import { Badge, Card, DefList, PageHeader, ui } from '@/components/ui'
import { ACTIVE_SOURCE } from '@/lib/data/source'
import { getOrgs } from '@/lib/data/orgs'
import { getActiveOrg } from '@/lib/org/active'
import { readableOn } from '@/lib/color'

export const metadata: Metadata = { title: 'Réglages' }

export default async function SettingsPage() {
  const org = await getActiveOrg()
  const orgs = getOrgs()

  return (
    <>
      <PageHeader title="Réglages" subtitle="Entité active, sources de données et marque" />

      <Card title="Entité active" subtitle="Ces mentions figurent sur les devis et les factures">
        <DefList
          items={[
            { term: 'Raison sociale', value: org.legal },
            { term: 'Activité', value: org.plan },
            { term: 'Adresse', value: org.address },
            { term: `Identifiant (${org.regLabel})`, value: org.ice },
            { term: 'TVA', value: org.vat },
            { term: 'Devise de facturation', value: org.base },
            { term: 'Contact', value: org.contact },
            { term: 'Téléphone', value: org.phone },
            { term: 'E-mail de facturation', value: org.email },
            { term: 'Banque', value: org.bank },
          ]}
        />
      </Card>

      <div style={{ height: 'var(--oc-space-3)' }} />

      <Card title="Entités" subtitle="Bascule depuis le sélecteur en haut de la barre latérale" flush>
        <div className={ui.tableWrap}>
          <table className={ui.table}>
            <thead>
              <tr>
                <th>Entité</th>
                <th>Raison sociale</th>
                <th>Pays</th>
                <th>Devise</th>
                <th>État</th>
              </tr>
            </thead>
            <tbody>
              {orgs.map((o) => (
                <tr key={o.id}>
                  <td>
                    <span style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                      <span
                        className={ui.avatarSm}
                        style={{ background: o.tint, color: readableOn(o.tint) }}
                      >
                        {o.initials}
                      </span>
                      <span style={{ fontWeight: 500 }}>{o.name}</span>
                    </span>
                  </td>
                  <td className={ui.muted}>{o.legal}</td>
                  <td className={ui.muted}>
                    {o.base === 'GBP' ? 'Royaume-Uni' : 'Maroc'}
                  </td>
                  <td>{o.base}</td>
                  <td>
                    {o.id === org.id ? (
                      <Badge tone="success">Active</Badge>
                    ) : (
                      <span className={ui.muted}>—</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      <div style={{ height: 'var(--oc-space-3)' }} />

      <div className={ui.grid2}>
        <Card title="Sources de données">
          <p style={{ marginBottom: 'var(--oc-space-3)' }}>
            Source active : <Badge tone="info">{ACTIVE_SOURCE}</Badge>
          </p>
          <p className={ui.muted} style={{ marginBottom: 'var(--oc-space-3)' }}>
            Les données affichées viennent de fixtures extraites du prototype. Les connecteurs
            Excel et Trello ne sont pas encore branchés — leurs points d&apos;entrée et le mapping
            attendu sont documentés dans le dépôt.
          </p>
          <DefList
            items={[
              { term: 'Finance et facturation', value: 'Excel — non branché' },
              { term: 'Pipeline et projets', value: 'Trello — non branché' },
              { term: 'Reste', value: 'Source non identifiée' },
              { term: 'Bascule', value: 'lib/data/source/index.ts' },
            ]}
          />
        </Card>

        <Card title="Marque">
          <p className={ui.muted} style={{ marginBottom: 'var(--oc-space-3)' }}>
            L&apos;icône provient du fichier fourni, vectorisée. Le logotype complet manque encore :
            le nom est composé en General Sans en attendant l&apos;asset officiel, ce que le brief
            §4 réserve normalement au logo d&apos;origine.
          </p>
          <DefList
            items={[
              { term: 'Police d’interface', value: 'General Sans' },
              { term: 'Bleu primaire', value: '#0D47A1' },
              { term: 'Bleu secondaire', value: '#2196F3' },
              { term: 'Bleu accent', value: '#3F51B5' },
              { term: 'Icône', value: 'SVG, bleu et blanc' },
              { term: 'Logotype', value: 'Manquant' },
            ]}
          />
        </Card>
      </div>
    </>
  )
}
