'use client'

import { useRouter } from 'next/navigation'
import { useMemo, useState } from 'react'
import type { Org } from '@/lib/data/types'
import type { Founder } from '@/lib/founders'
import { ProfileMenu } from './ProfileMenu'
import styles from './Shell.module.css'

export interface SearchEntry {
  kind: string
  label: string
  meta: string
  href: string
}

interface Props {
  org: Org
  founder: Founder
  entries: SearchEntry[]
  onOpenMenu: () => void
}

export function Topbar({ org, founder, entries, onOpenMenu }: Props) {
  const router = useRouter()
  const [query, setQuery] = useState('')
  const [focused, setFocused] = useState(false)

  const results = useMemo(() => {
    const q = query.trim().toLowerCase()
    if (q.length < 2) return []
    return entries.filter((e) => e.label.toLowerCase().includes(q)).slice(0, 8)
  }, [entries, query])

  const showPanel = focused && query.trim().length >= 2

  return (
    <header className={styles.topbar}>
      <button
        type="button"
        className={styles.burger}
        onClick={onOpenMenu}
        aria-label="Ouvrir la navigation"
      >
        <svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true">
          <path
            d="M4 6h16M4 12h16M4 18h16"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
          />
        </svg>
      </button>

      <div className={styles.search}>
        <svg
          width="16"
          height="16"
          viewBox="0 0 24 24"
          fill="none"
          className={styles.searchIcon}
          aria-hidden="true"
        >
          <circle cx="11" cy="11" r="6.4" stroke="currentColor" strokeWidth="1.8" />
          <path d="M15.8 15.8L20 20" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
        </svg>
        <input
          className={styles.searchInput}
          type="search"
          value={query}
          placeholder="Rechercher un client, un devis, une facture…"
          aria-label="Rechercher"
          onChange={(e) => setQuery(e.target.value)}
          onFocus={() => setFocused(true)}
          // Le délai laisse le clic sur un résultat aboutir avant que le
          // panneau ne se ferme au blur.
          onBlur={() => window.setTimeout(() => setFocused(false), 140)}
        />

        {showPanel ? (
          <div className={styles.results}>
            {results.length === 0 ? (
              <p className={styles.empty}>Aucun résultat pour « {query} ».</p>
            ) : (
              results.map((r) => (
                <button
                  key={`${r.kind}-${r.label}-${r.href}`}
                  type="button"
                  className={styles.result}
                  onClick={() => {
                    setQuery('')
                    setFocused(false)
                    router.push(r.href)
                  }}
                >
                  <span className={styles.resultKind}>{r.kind}</span>
                  <span className={styles.resultLabel}>{r.label}</span>
                  <span className={styles.resultMeta}>{r.meta}</span>
                </button>
              ))
            )}
          </div>
        ) : null}
      </div>

      <div className={styles.spacer} />

      <span className={styles.currency}>Devise · {org.base}</span>

      <ProfileMenu active={founder} />
    </header>
  )
}
