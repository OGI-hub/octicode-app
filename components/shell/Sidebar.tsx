'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useState, useTransition } from 'react'
import { switchOrg } from '@/lib/org/actions'
import { NAV_FOOT, NAV_GROUPS, type NavItem } from '@/lib/nav'
import type { Org } from '@/lib/data/types'
import { readableOn } from '@/lib/color'
import styles from './Shell.module.css'

interface Props {
  org: Org
  orgs: Org[]
  counts: Record<string, number>
  open: boolean
  onNavigate: () => void
}

export function Sidebar({ org, orgs, counts, open, onNavigate }: Props) {
  const pathname = usePathname()
  const [menuOpen, setMenuOpen] = useState(false)
  const [, startTransition] = useTransition()

  function pick(id: string) {
    setMenuOpen(false)
    startTransition(() => {
      void switchOrg(id)
    })
  }

  function renderItem(item: NavItem) {
    const active = pathname === item.href || pathname.startsWith(`${item.href}/`)
    const icon = (
      <svg width="17" height="17" viewBox="0 0 24 24" className={styles.navIcon} aria-hidden="true">
        <path d={item.d} fill="currentColor" />
      </svg>
    )

    // Les écrans des paliers 2 et 3 restent listés mais inertes : afficher la
    // structure complète évite de laisser croire que l'application s'arrête là.
    if (item.soon) {
      return (
        <span
          key={item.href}
          className={`${styles.navItem} ${styles.navItemSoon}`}
          aria-disabled="true"
        >
          {icon}
          <span className={styles.navLabel}>{item.label}</span>
          <span className={styles.soonTag}>à venir</span>
        </span>
      )
    }

    return (
      <Link
        key={item.href}
        href={item.href}
        onClick={onNavigate}
        aria-current={active ? 'page' : undefined}
        className={`${styles.navItem} ${active ? styles.navItemActive : ''}`}
      >
        {icon}
        <span className={styles.navLabel}>{item.label}</span>
        {item.count ? <span className={styles.navCount}>{counts[item.count]}</span> : null}
      </Link>
    )
  }

  return (
    <aside className={`${styles.sidebar} ${open ? styles.sidebarOpen : ''}`}>
      {/* Brief §4 : le logo complet figure dans la barre latérale. On utilise
          l'asset officiel, jamais une recomposition typographique. */}
      <Link href="/dashboard" className={styles.brand} onClick={onNavigate}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/brand/octicode-icon-blue.svg" alt="OctiCode" className={styles.brandMark} />
        <span className={styles.brandWord}>OctiCode</span>
      </Link>

      <div className={styles.orgArea}>
        <button
          type="button"
          className={styles.orgButton}
          onClick={() => setMenuOpen((v) => !v)}
          aria-expanded={menuOpen}
          aria-haspopup="menu"
        >
          <span className={styles.orgBadge} style={{ background: org.tint, color: readableOn(org.tint) }}>
            {org.initials}
          </span>
          <span className={styles.orgText}>
            <span className={styles.orgName}>{org.name}</span>
            <span className={styles.orgPlan}>{org.plan}</span>
          </span>
          <svg
            width="14"
            height="14"
            viewBox="0 0 24 24"
            fill="none"
            className={styles.orgChevron}
            aria-hidden="true"
            style={{ flex: 'none', color: 'var(--oc-text-subtle)' }}
          >
            <path d="M8 10l4 4 4-4" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
          </svg>
        </button>

        {menuOpen ? (
          <div className={styles.orgMenu} role="menu">
            {orgs.map((o) => (
              <button
                key={o.id}
                type="button"
                role="menuitem"
                className={`${styles.orgOption} ${o.id === org.id ? styles.orgOptionActive : ''}`}
                onClick={() => pick(o.id)}
              >
                <span
                  className={styles.orgOptionBadge}
                  style={{ background: o.tint, color: readableOn(o.tint) }}
                >
                  {o.initials}
                </span>
                <span className={styles.orgOptionName}>{o.name}</span>
                <span className={styles.orgOptionMeta}>{o.base}</span>
              </button>
            ))}
          </div>
        ) : null}
      </div>

      <nav className={styles.nav} aria-label="Navigation principale">
        {NAV_GROUPS.map((group, i) => (
          <div key={group.label || `g${i}`} className={styles.navGroup}>
            {group.label ? <div className={styles.navGroupLabel}>{group.label}</div> : null}
            {group.items.map(renderItem)}
          </div>
        ))}
      </nav>

      <div className={styles.navFoot}>{NAV_FOOT.map(renderItem)}</div>
    </aside>
  )
}
