'use client'

import Link from 'next/link'
import { useEffect, useRef, useState, useTransition } from 'react'
import { switchFounder } from '@/lib/org/actions'
import { FOUNDERS, type Founder } from '@/lib/founders'
import styles from './Shell.module.css'

/**
 * Menu utilisateur.
 *
 * Il n'y a pas d'authentification, donc pas de déconnexion : ce menu sert à
 * choisir au nom de quel fondateur on travaille, et à rejoindre les réglages.
 */
export function ProfileMenu({ active }: { active: Founder }) {
  const [open, setOpen] = useState(false)
  const [, startTransition] = useTransition()
  const ref = useRef<HTMLDivElement>(null)

  // Fermeture au clic extérieur et à Échap — sans ça, le menu reste ouvert
  // quand on clique ailleurs, ce qui donne l'impression qu'il est bloqué.
  useEffect(() => {
    if (!open) return
    const onPointerDown = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false)
    }
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false)
    }
    document.addEventListener('mousedown', onPointerDown)
    document.addEventListener('keydown', onKeyDown)
    return () => {
      document.removeEventListener('mousedown', onPointerDown)
      document.removeEventListener('keydown', onKeyDown)
    }
  }, [open])

  function pick(id: string) {
    setOpen(false)
    startTransition(() => {
      void switchFounder(id)
    })
  }

  return (
    <div className={styles.profileWrap} ref={ref}>
      <button
        type="button"
        className={styles.profile}
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        aria-haspopup="menu"
      >
        <span className={styles.avatar}>{active.initials}</span>
        <span className={styles.profileText}>
          <span className={styles.profileName}>{active.name}</span>
          <span className={styles.profileRole}>{active.role.split(' · ')[0]}</span>
        </span>
        <svg
          width="14"
          height="14"
          viewBox="0 0 24 24"
          fill="none"
          className={styles.profileChevron}
          aria-hidden="true"
        >
          <path d="M8 10l4 4 4-4" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
        </svg>
      </button>

      {open ? (
        <div className={styles.profileMenu} role="menu">
          <p className={styles.profileMenuLabel}>Travailler en tant que</p>
          {FOUNDERS.map((f) => (
            <button
              key={f.id}
              type="button"
              role="menuitemradio"
              aria-checked={f.id === active.id}
              className={`${styles.profileOption} ${f.id === active.id ? styles.profileOptionActive : ''}`}
              onClick={() => pick(f.id)}
            >
              <span className={styles.profileOptionAvatar}>{f.initials}</span>
              <span className={styles.profileOptionText}>
                <span className={styles.profileOptionName}>{f.name}</span>
                <span className={styles.profileOptionRole}>{f.role}</span>
              </span>
              {f.id === active.id ? (
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                  <path
                    d="M5 12.5l4.5 4.5L19 7.5"
                    stroke="currentColor"
                    strokeWidth="2.2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              ) : null}
            </button>
          ))}

          <div className={styles.profileDivider} />

          <Link href="/settings" className={styles.profileLink} onClick={() => setOpen(false)}>
            Réglages
          </Link>
          <Link href="/team" className={styles.profileLink} onClick={() => setOpen(false)}>
            Équipe
          </Link>
          <p className={styles.profileNote}>
            Pas d&apos;authentification dans cette version : ce choix ne fait que définir au nom de
            qui les actions sont enregistrées.
          </p>
        </div>
      ) : null}
    </div>
  )
}
