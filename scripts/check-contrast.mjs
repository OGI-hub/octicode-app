// Contrôle de contraste WCAG AA sur le texte réellement rendu (brief §9).
import { chromium } from 'playwright'

const PAGES = ['/dashboard', '/insights', '/pipeline', '/pipeline/casa-motors-dealer-portal', '/marketing', '/goals', '/clients', '/clients/abc-company', '/quotes', '/quotes/QUO-2026-024', '/quotes/new', '/invoices', '/invoices/INV-2026-0024', '/invoices/INV-2026-0024/plan', '/payments', '/calendar', '/projects', '/projects/web-app', '/allocation', '/team', '/budgets', '/reports', '/settings']

const browser = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium' })
const page = await browser.newPage({ viewport: { width: 1440, height: 900 } })

const script = () => {
  const lum = ([r, g, b]) => {
    const f = (c) => { c /= 255; return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4 }
    return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b)
  }
  const parse = (s) => (s.match(/[\d.]+/g) || []).slice(0, 3).map(Number)
  const bgOf = (el) => {
    let n = el
    while (n) {
      const bg = getComputedStyle(n).backgroundColor
      if (bg && !bg.includes('rgba(0, 0, 0, 0)') && !bg.includes('transparent')) return parse(bg)
      n = n.parentElement
    }
    return [255, 255, 255]
  }
  const out = []
  for (const el of document.querySelectorAll('body *')) {
    const text = [...el.childNodes].filter((n) => n.nodeType === 3).map((n) => n.textContent.trim()).join('')
    if (!text) continue
    const cs = getComputedStyle(el)
    if (cs.visibility === 'hidden' || cs.display === 'none') continue
    const size = parseFloat(cs.fontSize), weight = Number(cs.fontWeight) || 400
    const fg = parse(cs.color), bg = bgOf(el)
    const L1 = lum(fg), L2 = lum(bg)
    const ratio = (Math.max(L1, L2) + 0.05) / (Math.min(L1, L2) + 0.05)
    const large = size >= 24 || (size >= 18.66 && weight >= 700)
    const need = large ? 3 : 4.5
    if (ratio < need) {
      out.push({ text: text.slice(0, 40), size, weight, color: cs.color, ratio: +ratio.toFixed(2), need })
    }
  }
  return out
}

let total = 0
for (const path of PAGES) {
  await page.goto('http://localhost:3000' + path, { waitUntil: 'networkidle' })
  const fails = await page.evaluate(script)
  if (fails.length) {
    total += fails.length
    console.log(`\n${path} — ${fails.length} échec(s)`)
    const seen = new Set()
    for (const f of fails) {
      const key = f.color + f.size
      if (seen.has(key)) continue
      seen.add(key)
      console.log(`  ${f.ratio} (min ${f.need}) ${f.size}px ${f.color} — "${f.text}"`)
    }
  }
}
console.log(total ? `\nTotal : ${total} éléments sous le seuil.` : '\nContraste AA respecté partout.')
await browser.close()
