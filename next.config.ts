import type { NextConfig } from 'next'

const config: NextConfig = {
  reactStrictMode: true,
  // typedRoutes désactivé : il rejette les href construits par template
  // (`/invoices/${num}`), qui sont la norme ici. La validité des liens est
  // vérifiée en parcourant l'application, cf. scripts/check-routes.mjs.
}

export default config
