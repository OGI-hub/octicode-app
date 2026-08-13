'use client'

import { useState } from 'react'
import type { Org } from '@/lib/data/types'
import type { Founder } from '@/lib/founders'
import { Sidebar } from './Sidebar'
import { Topbar, type SearchEntry } from './Topbar'
import styles from './Shell.module.css'

interface Props {
  org: Org
  founder: Founder
  orgs: Org[]
  counts: Record<string, number>
  searchEntries: SearchEntry[]
  children: React.ReactNode
}

/**
 * Ossature de l'application. Seul l'état d'ouverture du tiroir mobile vit ici ;
 * tout le reste est rendu côté serveur et descendu en props.
 */
export function AppShell({ org, founder, orgs, counts, searchEntries, children }: Props) {
  const [drawerOpen, setDrawerOpen] = useState(false)

  return (
    <div className={styles.shell}>
      <Sidebar
        org={org}
        orgs={orgs}
        counts={counts}
        open={drawerOpen}
        onNavigate={() => setDrawerOpen(false)}
      />

      {drawerOpen ? (
        <button
          type="button"
          className={styles.scrim}
          aria-label="Fermer la navigation"
          onClick={() => setDrawerOpen(false)}
        />
      ) : null}

      <div className={styles.main}>
        <Topbar
          org={org}
          founder={founder}
          entries={searchEntries}
          onOpenMenu={() => setDrawerOpen(true)}
        />
        <main className={styles.content}>{children}</main>
      </div>
    </div>
  )
}
