import { raw } from './source'
import { initials as ini } from '@/lib/format'
import type { CostLine, OrgId, Person, Project, StaffingNeed } from './types'

/**
 * Livraison : projets, coûts, capacité de l'équipe.
 *
 * C'est le bloc qui répond à « qui fait quoi » — la demande explicite du
 * staff. Chaque personne y a un rôle, une charge et une liste de projets.
 */

import projectsRaw from './source/fixtures/projects.json'
import costLinesRaw from './source/fixtures/costLines.json'
import capacityRaw from './source/fixtures/capacity.json'

interface RawProject {
  id: string
  name: string
  client: string
  plan: string
  revenue: number
  cost: number
  status: string
}

interface RawCapacity {
  people: { name: string; role: string; rate: number; salary: number }[]
  bookings: Record<string, [string, number][]>
  needsStaff: StaffingNeed[]
  weekHours: number
  weekVar: number[]
  weeks: string[]
}

const projects = projectsRaw as RawProject[]
const costLines = costLinesRaw as unknown as Record<string, CostLine[]>
const capacity = capacityRaw as unknown as RawCapacity

const SCALE: Record<OrgId, number> = {
  octicode: 1,
  octigrowth: 0.45,
  octistart: 0.22,
  octisight: 0.36,
}

export const WEEKS = capacity.weeks
export const WEEK_HOURS = capacity.weekHours

export function getProjects(orgId: OrgId): Project[] {
  const scale = SCALE[orgId]
  return projects.map((p) => ({
    ...p,
    revenue: Math.round(p.revenue * scale),
    cost: Math.round(p.cost * scale),
    status: p.status as Project['status'],
  }))
}

export function getProject(orgId: OrgId, id: string): Project | undefined {
  return getProjects(orgId).find((p) => p.id === id)
}

export function getCostLines(orgId: OrgId, projectId: string): CostLine[] {
  const scale = SCALE[orgId]
  return (costLines[projectId] ?? []).map((l) => ({
    ...l,
    amount: Math.round(l.amount * scale),
  }))
}

/** Marge d'un projet, en pourcentage du chiffre d'affaires. */
export function marginOf(project: Project): number {
  return project.revenue ? ((project.revenue - project.cost) / project.revenue) * 100 : 0
}

/**
 * Charge de l'équipe.
 *
 * Le taux de charge part des heures réellement réservées sur des projets,
 * rapportées à une semaine de 40 heures, puis suit une variation
 * hebdomadaire — un pic autour de W35, un creux en fin de période.
 */
export function getTeam(): Person[] {
  return capacity.people.map((p) => {
    const bookings = (capacity.bookings[p.name] ?? []).map(([name, hours]) => ({ name, hours }))
    const booked = bookings.reduce((sum, b) => sum + b.hours, 0)
    const base = (booked / capacity.weekHours) * 100
    return {
      ...p,
      initials: ini(p.name),
      booked,
      projects: bookings,
      utilisation: capacity.weekVar.map((v) => Math.round(base * v)),
    }
  })
}

export function getStaffingNeeds(): StaffingNeed[] {
  return capacity.needsStaff
}

/** Heures non réservées cette semaine, tous membres confondus. */
export function freeHours(team: Person[]): number {
  return team.reduce((sum, p) => sum + Math.max(0, capacity.weekHours - p.booked), 0)
}

/** Membres dépassant 100 % de charge sur au moins une semaine. */
export function overloaded(team: Person[]): Person[] {
  return team.filter((p) => p.utilisation.some((u) => u > 100))
}
