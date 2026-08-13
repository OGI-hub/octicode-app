import type { Metadata, Viewport } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: {
    default: 'OctiCode',
    template: '%s · OctiCode',
  },
  description: 'Devis, facturation et encaissement pour les entités OctiCode.',
  icons: {
    icon: [
      { url: '/brand/octicode-icon-blue.svg', type: 'image/svg+xml' },
      { url: '/brand/icon-32.png', sizes: '32x32', type: 'image/png' },
    ],
    apple: '/brand/icon-180.png',
  },
}

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  themeColor: '#0d47a1',
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="fr">
      <head>
        {/*
          General Sans n'est pas distribué par Google Fonts, donc `next/font/google`
          ne s'applique pas. Deux options, dans cet ordre :

          1. Par défaut, la feuille Fontshare ci-dessous — identique au prototype,
             fonctionne sans installation.
          2. `npm run fonts` télécharge les woff2 dans public/fonts ; il suffit
             alors de retirer ces deux balises et de décommenter le bloc
             @font-face dans styles/tokens.css pour se passer du CDN.
        */}
        <link rel="preconnect" href="https://api.fontshare.com" crossOrigin="anonymous" />
        <link
          href="https://api.fontshare.com/v2/css?f[]=general-sans@300,400,500,600&display=swap"
          rel="stylesheet"
        />
      </head>
      <body>{children}</body>
    </html>
  )
}
