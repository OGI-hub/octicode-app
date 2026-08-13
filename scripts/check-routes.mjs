const BASE = 'http://localhost:3000'
const seen = new Set(), queue = ['/dashboard'], bad = []
while (queue.length) {
  const path = queue.shift()
  if (seen.has(path)) continue
  seen.add(path)
  const res = await fetch(BASE + path)
  if (!res.ok) { bad.push([path, res.status]); continue }
  const html = await res.text()
  for (const m of html.matchAll(/href="(\/[^"#?]*)"/g)) {
    const href = m[1]
    if (href.startsWith('/_next') || href.startsWith('/brand') || href.startsWith('/fonts')) continue
    if (!seen.has(href)) queue.push(href)
  }
}
console.log(`${seen.size} routes visitées`)
console.log([...seen].sort().join('\n'))
console.log(bad.length ? `\nCASSÉES:\n${bad.map(b => b.join(' → ')).join('\n')}` : '\nAucun lien cassé.')
