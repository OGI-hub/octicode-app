/**
 * Les deux fondateurs.
 *
 * L'application n'a pas d'authentification : cette liste tient lieu de
 * référentiel d'utilisateurs. Elle sert à savoir qui enregistre un paiement,
 * qui porte un objectif, et à basculer d'un point de vue à l'autre.
 *
 * `shortName` fait le lien avec les données : les responsables y sont
 * identifiés par « Kamal B. » plutôt que par leur nom complet.
 */

export interface Founder {
  id: string
  name: string
  shortName: string
  initials: string
  role: string
  email: string
}

export const FOUNDERS: Founder[] = [
  {
    id: 'kamal',
    name: 'Kamal Berhamat',
    shortName: 'Kamal B.',
    initials: 'KB',
    role: 'CEO · Cofondateur',
    email: 'kamal@octicode.com',
  },
  {
    id: 'yaaqoub',
    name: 'Yaaqoub Semlali',
    shortName: 'Yaaqoub S.',
    initials: 'YS',
    role: 'CTO · Cofondateur',
    email: 'yaaqoub@octicode.com',
  },
]

export const DEFAULT_FOUNDER = FOUNDERS[0]!

export function getFounder(id: string | undefined): Founder {
  return FOUNDERS.find((f) => f.id === id) ?? DEFAULT_FOUNDER
}
