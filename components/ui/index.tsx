import Link from 'next/link'
import type { ReactNode } from 'react'
import s from './ui.module.css'

/* ------------------------------------------------------------------ page */

export function PageHeader({
  title,
  subtitle,
  actions,
}: {
  title: string
  subtitle?: string
  actions?: ReactNode
}) {
  return (
    <div className={s.pageHeader}>
      <div className={s.pageHeaderText}>
        <h1 className={s.pageTitle}>{title}</h1>
        {subtitle ? <p className={s.pageSubtitle}>{subtitle}</p> : null}
      </div>
      {actions ? <div className={s.pageActions}>{actions}</div> : null}
    </div>
  )
}

export function Breadcrumb({ items }: { items: { label: string; href?: string }[] }) {
  return (
    <nav className={s.breadcrumb} aria-label="Fil d'Ariane">
      {items.map((item, i) => (
        <span key={`${item.label}-${i}`}>
          {i > 0 ? <span aria-hidden="true">{' › '}</span> : null}
          {item.href ? <Link href={item.href}>{item.label}</Link> : <span>{item.label}</span>}
        </span>
      ))}
    </nav>
  )
}

/* --------------------------------------------------------------- boutons */

type ButtonVariant = 'primary' | 'secondary' | 'outline' | 'ghost' | 'destructive'

const variantClass: Record<ButtonVariant, string> = {
  primary: s.primary!,
  secondary: s.secondary!,
  outline: s.outline!,
  ghost: s.ghost!,
  destructive: s.destructive!,
}

export function ButtonLink({
  href,
  variant = 'primary',
  children,
}: {
  href: string
  variant?: ButtonVariant
  children: ReactNode
}) {
  return (
    <Link href={href} className={`${s.button} ${variantClass[variant]}`}>
      {children}
    </Link>
  )
}

/* ----------------------------------------------------------------- carte */

export function Card({
  title,
  subtitle,
  action,
  flush,
  children,
}: {
  title?: string
  subtitle?: string
  action?: ReactNode
  flush?: boolean
  children: ReactNode
}) {
  return (
    <section className={s.card}>
      {title ? (
        <header className={s.cardHeader}>
          <h2 className={s.cardTitle}>{title}</h2>
          {action}
          {subtitle ? <p className={s.cardSubtitle}>{subtitle}</p> : null}
        </header>
      ) : null}
      <div className={flush ? s.cardFlush : s.cardBody}>{children}</div>
    </section>
  )
}

/* ------------------------------------------------------------ statistiques */

export interface StatProps {
  label: string
  value: string
  unit?: string
  sub?: string
  tone?: 'default' | 'primary' | 'danger' | 'warning'
}

const statTone: Record<NonNullable<StatProps['tone']>, string> = {
  default: 'var(--oc-text)',
  primary: 'var(--oc-blue-primary)',
  danger: 'var(--oc-danger)',
  warning: 'var(--oc-warning)',
}

export function StatGrid({ stats }: { stats: StatProps[] }) {
  return (
    <div className={s.statGrid}>
      {stats.map((stat) => (
        <div key={stat.label} className={s.stat}>
          <div className={s.statLabel}>{stat.label}</div>
          <div className={s.statValue} style={{ color: statTone[stat.tone ?? 'default'] }}>
            {stat.value}
            {stat.unit ? <span className={s.statUnit}>{stat.unit}</span> : null}
          </div>
          {stat.sub ? <div className={s.statSub}>{stat.sub}</div> : null}
        </div>
      ))}
    </div>
  )
}

/* --------------------------------------------------------------- badges */

export type BadgeTone = 'neutral' | 'info' | 'success' | 'warning' | 'danger'

const badgeTone: Record<BadgeTone, string> = {
  neutral: s.badgeNeutral!,
  info: s.badgeInfo!,
  success: s.badgeSuccess!,
  warning: s.badgeWarning!,
  danger: s.badgeDanger!,
}

/* La forme du point double l'information portée par la couleur. */
const badgeShape: Record<BadgeTone, string> = {
  neutral: s.dotRound!,
  info: s.dotRound!,
  success: s.dotRound!,
  warning: s.dotDiamond!,
  danger: s.dotSquare!,
}

export function Badge({ tone, children }: { tone: BadgeTone; children: ReactNode }) {
  return (
    <span className={`${s.badge} ${badgeTone[tone]}`}>
      <span
        className={`${s.badgeDot} ${badgeShape[tone]}`}
        style={{ background: 'currentColor' }}
        aria-hidden="true"
      />
      {children}
    </span>
  )
}

/* --------------------------------------------------------------- divers */

export function Avatar({ initials }: { initials: string }) {
  return <span className={s.avatarSm}>{initials}</span>
}

export function Progress({ value, color }: { value: number; color?: string }) {
  const pct = Math.max(0, Math.min(100, value))
  return (
    <div
      className={s.progressTrack}
      role="progressbar"
      aria-valuenow={Math.round(pct)}
      aria-valuemin={0}
      aria-valuemax={100}
    >
      <div
        className={s.progressFill}
        style={{ width: `${pct}%`, background: color ?? 'var(--oc-blue-primary)' }}
      />
    </div>
  )
}

export function EmptyState({ title, children }: { title: string; children?: ReactNode }) {
  return (
    <div className={s.empty}>
      <p className={s.emptyTitle}>{title}</p>
      {children}
    </div>
  )
}

export function DefList({ items }: { items: { term: string; value: ReactNode }[] }) {
  return (
    <dl className={s.defList}>
      {items.map((item) => (
        <div key={item.term}>
          <dt className={s.defTerm}>{item.term}</dt>
          <dd className={s.defValue} style={{ margin: 0 }}>
            {item.value}
          </dd>
        </div>
      ))}
    </dl>
  )
}

export function Tabs({ items }: { items: { label: string; href: string; active?: boolean }[] }) {
  return (
    <nav className={s.tabs}>
      {items.map((item) => (
        <Link
          key={item.href}
          href={item.href}
          className={`${s.tab} ${item.active ? s.tabActive : ''}`}
          aria-current={item.active ? 'page' : undefined}
        >
          {item.label}
        </Link>
      ))}
    </nav>
  )
}

export { s as ui }
