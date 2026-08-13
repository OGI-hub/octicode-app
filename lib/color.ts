/**
 * Choix d'une couleur de texte lisible sur un fond donné.
 *
 * Les quatre entités ont chacune leur teinte. Trois sont assez sombres pour
 * porter du texte blanc, mais le bleu secondaire d'OctiStart (#2196F3) tombe à
 * 3.1:1 avec du blanc — sous le seuil AA. Plutôt que de coder une exception,
 * on tranche par le calcul : c'est le seul moyen que l'ajout d'une cinquième
 * entité ne réintroduise pas le problème.
 */

/* #052038 : le seul palier assez sombre pour dépasser 4.5:1 sur le bleu
   secondaire #2196F3 (5.29:1), tout en restant un bleu et non un noir. */
const DARK = '#052038'
const LIGHT = '#ffffff'

function channel(value: number): number {
  const c = value / 255
  return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4
}

function luminance(hex: string): number {
  const h = hex.replace('#', '')
  const [r, g, b] = [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16) || 0) as [
    number,
    number,
    number,
  ]
  return 0.2126 * channel(r) + 0.7152 * channel(g) + 0.0722 * channel(b)
}

function ratio(a: string, b: string): number {
  const [la, lb] = [luminance(a), luminance(b)]
  return (Math.max(la, lb) + 0.05) / (Math.min(la, lb) + 0.05)
}

/** Texte blanc ou bleu très sombre, selon celui qui contraste le mieux. */
export function readableOn(background: string): string {
  return ratio(background, LIGHT) >= ratio(background, DARK) ? LIGHT : DARK
}
