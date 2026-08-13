/**
 * Télécharge les woff2 General Sans depuis Fontshare vers public/fonts.
 *
 * À lancer une fois : `npm run fonts`.
 * Ensuite, retirer les deux <link> Fontshare de app/layout.tsx et décommenter
 * le bloc @font-face en bas de styles/tokens.css — l'application n'aura plus
 * de dépendance réseau au chargement.
 */
import { mkdir, writeFile } from 'node:fs/promises'

const CSS = 'https://api.fontshare.com/v2/css?f[]=general-sans@300,400,500,600&display=swap'
const OUT = new URL('../public/fonts/', import.meta.url)

const css = await fetch(CSS, { headers: { 'User-Agent': 'Mozilla/5.0' } }).then((r) => r.text())
const urls = [...css.matchAll(/url\((https:[^)]+\.woff2)\)/g)].map((m) => m[1])

if (urls.length === 0) {
  console.error('Aucun woff2 trouvé. Fontshare a peut-être changé son format de réponse.')
  process.exit(1)
}

await mkdir(OUT, { recursive: true })
for (const url of urls) {
  const name = url.split('/').pop()
  const buf = Buffer.from(await fetch(url).then((r) => r.arrayBuffer()))
  await writeFile(new URL(name, OUT), buf)
  console.log(`${name}  ${(buf.length / 1024).toFixed(0)} Ko`)
}
console.log(`\n${urls.length} fichiers dans public/fonts.`)
