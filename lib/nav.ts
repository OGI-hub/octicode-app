/**
 * Navigation principale.
 *
 * Les groupes reprennent ceux du prototype — Grow, Bill, Run — parce qu'ils
 * disent quelque chose de juste sur le métier : trouver le travail, le
 * facturer, le livrer. Les entrées marquées `soon` sont les paliers 2 et 3 :
 * elles restent visibles pour que la structure soit lisible dès la revue,
 * mais elles ne sont pas cliquables tant que l'écran n'existe pas.
 */

export interface NavItem {
  href: string
  label: string
  /** Tracé SVG 24×24. */
  d: string
  soon?: boolean
  count?: 'clients' | 'quotes' | 'invoices' | 'payments'
}

export interface NavGroup {
  label: string
  items: NavItem[]
}

export const NAV_GROUPS: NavGroup[] = [
  {
    label: '',
    items: [
      { href: '/dashboard', label: 'Tableau de bord', d: 'M4 4h7v7H4zM13 4h7v4h-7zM13 11h7v9h-7zM4 14h7v6H4z' },
      { href: '/insights', label: 'Analyses', d: 'M12 2.6a7 7 0 00-4 12.7V18h8v-2.7a7 7 0 00-4-12.7zM9.6 19.6h4.8v1.8H9.6z' },
    ],
  },
  {
    label: 'Développer',
    items: [
      { href: '/pipeline', label: 'Pipeline', d: 'M3 4.5h18l-7 8.4v6.6l-4 2v-8.6L3 4.5z' },
      { href: '/marketing', label: 'Marketing', d: 'M3.6 9.4h3.8l7.4-4.6v14.4l-7.4-4.6H3.6V9.4zm13.2-.6a4 4 0 010 6.4V8.8z' },
      { href: '/goals', label: 'Objectifs', d: 'M12 3.2a8.8 8.8 0 100 17.6 8.8 8.8 0 000-17.6zm0 3.4a5.4 5.4 0 110 10.8 5.4 5.4 0 010-10.8zm0 3.4a2 2 0 100 4 2 2 0 000-4z' },
    ],
  },
  {
    label: 'Facturer',
    items: [
      { href: '/clients', label: 'Clients', count: 'clients', d: 'M9 11.5a3.6 3.6 0 100-7.2 3.6 3.6 0 000 7.2zm7.2-.6a3 3 0 100-6 3 3 0 000 6zM2 20.5c0-3.4 3.2-5.6 7-5.6s7 2.2 7 5.6H2zm15.6 0c0-2.2-.9-4.1-2.4-5.3 3.4.2 5.8 2.4 5.8 5.3h-3.4z' },
      { href: '/quotes', label: 'Devis', count: 'quotes', d: 'M6 2h7l5 5v15H6V2zm7.4 1.4v3.9h3.9l-3.9-3.9zM8.6 12h7v1.6h-7zM8.6 16h4.6v1.6H8.6z' },
      { href: '/invoices', label: 'Factures', count: 'invoices', d: 'M5 2.6h14v18.8l-3-1.9-2 1.9-2-1.9-2 1.9-2-1.9-3 1.9V2.6zm3 4.2h8v1.6H8V6.8zm0 4h8v1.6H8v-1.6zm0 4h5v1.6H8v-1.6z' },
      { href: '/payments', label: 'Paiements', count: 'payments', d: 'M2 5.6h20v4H2v-4zm0 6h20v7H2v-7zm2 3.4h6v1.6H4V15z' },
      { href: '/calendar', label: 'Calendrier', d: 'M5 3.6h2V2h1.6v1.6h6.8V2H17v1.6h2v17.8H5V3.6zm0 5v11.2h14V8.6H5zm2.8 2h3.2v3.2H7.8V10.6z' },
    ],
  },
  {
    label: 'Livrer',
    items: [
      { href: '/projects', label: 'Projets', d: 'M4 3.6h8.4l2 2.4H20v14.4H4V3.6zm1.8 6.4v8.4h12.4V10H5.8z' },
      { href: '/allocation', label: 'Affectation', d: 'M3.6 4.6h5v5h-5v-5zm6.8 0h5v5h-5v-5zm6.8 0h3.2v5h-3.2v-5zM3.6 11.4h5v5h-5v-5zm6.8 0h5v5h-5v-5zm6.8 0h3.2v5h-3.2v-5z' },
      { href: '/budgets', label: 'Budgets', d: 'M3.6 6.4h16.8v11.2H3.6V6.4zm1.8 1.8v7.6h13.2V8.2H5.4zm4.2 3.8a2.4 2.4 0 104.8 0 2.4 2.4 0 00-4.8 0z' },
      { href: '/reports', label: 'Rapports', d: 'M4 20.4V3.6h1.8v15h14.6v1.8H4zm3-3.4v-6.2h2.6V17H7zm4.7 0V6.8h2.6V17h-2.6zm4.7 0v-4.2H19V17h-2.6z' },
    ],
  },
]

export const NAV_FOOT: NavItem[] = [
  { href: '/team', label: 'Équipe', d: 'M12 12.4a4.2 4.2 0 100-8.4 4.2 4.2 0 000 8.4zM3.6 20.8c0-3.9 3.8-6.4 8.4-6.4s8.4 2.5 8.4 6.4H3.6z' },
  { href: '/settings', label: 'Réglages', d: 'M12 8.6a3.4 3.4 0 100 6.8 3.4 3.4 0 000-6.8zm9.4 4.6-1.9 1.1.4 2.2-1.9 1.1-1.8-1.4-2.1.9-.7 2.1h-2.2l-.7-2.1-2.1-.9-1.8 1.4-1.9-1.1.4-2.2-1.9-1.1v-2.2l1.9-1.1-.4-2.2 1.9-1.1 1.8 1.4 2.1-.9.7-2.1h2.2l.7 2.1 2.1.9 1.8-1.4 1.9 1.1-.4 2.2 1.9 1.1v2.2z' },
]
