# OctiCode — application de gestion

Reconstruction en Next.js du prototype `Billing App.dc.html`, conforme au brief
UI/UX de marque OctiCode.

**État : les trois paliers sont construits.** Les 17 écrans du périmètre sont
fonctionnels, responsives et navigables. Ce qui reste ouvert est listé plus bas.

## Démarrer

```bash
npm install
npm run dev          # http://localhost:3000
```

Autres commandes :

```bash
npm run build           # build de production
npm run typecheck       # tsc --noEmit, mode strict
npm run fonts           # télécharge General Sans dans public/fonts (optionnel)
npm run check:routes    # parcourt tous les liens, signale les 404 (serveur lancé)
npm run check:contrast  # contrôle WCAG AA du texte rendu (serveur lancé)
```

## Les écrans

**Socle et facturation** — Tableau de bord, Clients + fiche, Devis + document +
création + conversion en facture, Factures + document + échéancier en onglet,
Paiements, Calendrier d'encaissement.

**Qui fait quoi** — Pipeline (leads et deals fusionnés en un seul tunnel, vue
kanban + tableau) + fiche affaire, Projets (rentabilité, facturé vs encaissé) +
fiche projet avec le coût ligne à ligne, Affectation (heatmap de charge sur
8 semaines, postes non pourvus, réservations de chacun), Équipe (rôle, taux,
salaire, charge et projets de chaque personne).

**L'équipe = les deux fondateurs**, comme demandé : Kamal Berhamat (CEO) et
Yaaqoub Semlali (CTO). Ce sont eux qui apparaissent partout — responsables
d'affaires, auteurs de devis, paiements enregistrés, objectifs, coûts projet,
contacts légaux des documents. Les noms fictifs du prototype ont été purgés
des fixtures. Le référentiel est `lib/founders.ts` ; les « postes non
pourvus » de l'écran Affectation représentent les rôles à couvrir par
recrutement ou freelance.

**Pilotage** — Analyses (constats croisés qui renvoient vers l'écran d'action),
Objectifs (trimestres, prévision = signé + pipeline pondéré, répartition par
responsable), Marketing (retour sur dépense par canal), Budgets (consommation
vs fraction d'année écoulée), Rapports (synthèse chiffrée), Réglages.

**Menu profil** — en haut à droite : bascule Kamal ↔ Yaaqoub
(qui enregistre les actions), accès Réglages et Équipe. Pas d'authentification :
c'est un choix de perspective, pas une session.

## Ce qui reste ouvert

- **Aucune écriture.** Les formulaires calculent mais n'enregistrent pas — il
  n'y a pas encore de source de données inscriptible.
- **Pas d'authentification.**
- **Logo** : seule l'icône était disponible (JPEG 200 px), vectorisée en SVG.
  Le logotype complet manque — voir « Assets de marque ».
- **Données commerciales partagées entre entités** : le prototype n'avait qu'un
  jeu de leads/deals/projets, réutilisé pour les 4 entités avec un facteur
  d'échelle. Reproduit tel quel ; les vraies données par entité viendront des
  connecteurs.

## Architecture

```
app/(app)/           un dossier par écran, rendu côté serveur
components/
  shell/             barre latérale, topbar, menu profil, tiroir mobile
  ui/                boutons, cartes, tableaux, badges, documents, formulaires
lib/
  data/
    types.ts         modèle de domaine — la frontière avec les sources
    billing.ts       clients, devis, factures, paiements, échéanciers
    pipeline.ts      opportunités (leads + deals normalisés)
    delivery.ts      projets, coûts, capacité de l'équipe
    steering.ts      marketing, budgets, objectifs
    orgs.ts          entités juridiques et calendrier
    source/          ← le point de bascule vers les vraies données
  org/               organisation active, fondateur actif (cookies)
  founders.ts        les deux fondateurs
  color.ts           choix de couleur de texte lisible (calculé, pas codé en dur)
  format.ts          montants, dates françaises, pourcentages
styles/tokens.css    tokens de design issus du brief
```

### Le point important : `lib/data/source/`

Les écrans appellent `getInvoices(orgId)` ou `getPipeline(orgId)`, jamais un
JSON. Aujourd'hui ces fonctions lisent des fixtures extraites du prototype.
Pour brancher les vraies données, seul ce dossier change :

- `source/excel/README.md` — finance et facturation : tableau de mapping des
  colonnes à remplir, et les deux pièges identifiés (devise par entité,
  rapprochement client par nom).
- `source/trello/README.md` — pipeline et projets : correspondance
  tableau/liste/carte, et le point à vérifier avant d'écrire le connecteur
  (Trello n'a pas de champ montant natif).

Bascule via `ACTIVE_SOURCE` dans `source/index.ts`, ou la variable
d'environnement `NEXT_PUBLIC_DATA_SOURCE`.

### Multi-entités et devises

Les quatre entités (OctiCode, OctiGrowth, OctiStart, OctiSight) sont gérées.
`orgId` est porté par chaque enregistrement, et **la devise suit l'entité** :
MAD pour OctiCode et OctiGrowth, GBP pour OctiStart et OctiSight. Les mentions
légales des documents (ICE ou Company no., TVA, IBAN) proviennent de l'entité
active. L'entité et le fondateur actifs sont mémorisés en cookies, lisibles
côté serveur.

## Choix techniques

**CSS Modules plutôt que Tailwind.** Le prototype utilise des valeurs précises
(`font: 400 11.5px`, sidebar 238 px, `rgba(0,0,0,.10)`). Tailwind aurait imposé
d'arrondir à son échelle ou d'écrire des valeurs arbitraires partout. Les tokens
en variables CSS (`styles/tokens.css`) sont par ailleurs le livrable demandé au
§11 du brief, directement transposable en variables Figma.

**Pas de gestionnaire d'état.** L'URL porte la route, les Server Components
lisent les données, `useState` ne sert qu'aux menus et au tiroir mobile.

**Graphiques faits main.** Barres, heatmap de charge, colonnes de trimestres :
des `div` stylées, comme dans le prototype. Pas de bibliothèque de graphiques.

**Polices via Fontshare.** General Sans n'est pas sur Google Fonts. Par défaut
l'application charge la feuille Fontshare (comme le prototype). `npm run fonts`
télécharge les woff2 dans `public/fonts` ; retirer ensuite les deux `<link>` de
`app/layout.tsx` et décommenter le bloc `@font-face` en bas de
`styles/tokens.css` pour supprimer la dépendance réseau.

## Accessibilité

- **Contraste WCAG AA vérifié par script sur les 23 pages** (`npm run
  check:contrast`) : zéro texte sous 4.5:1. Les gris du prototype (#6E6E6E,
  #767676) ont été assombris pour passer sur le canvas gris et le bleu pâle
  des éléments sélectionnés ; la couleur de texte des badges d'entité est
  calculée (`lib/color.ts`) et non codée en dur.
- Aucun statut porté par la couleur seule : badges avec point de forme
  distincte, cellules de heatmap avec valeur écrite, légendes nommées.
- Focus visible, libellés persistants sur les formulaires, cibles tactiles
  44 px, tableaux remplacés par des cartes sous 768 px.

## Assets de marque

`public/brand/` contient l'icône OctiCode vectorisée à partir du JPEG 200 px
fourni, en bleu et en blanc (`currentColor`), plus les PNG et le favicon.

Deux limites à connaître :

1. La source était un JPEG basse définition. Le tracé est fidèle à ~98 % et
   propre aux tailles d'interface, mais **pour l'impression ou un usage grand
   format, il faut le fichier vectoriel d'origine**.
2. Seule l'icône était disponible. Le brief §4 demande le **logo complet**
   (icône + logotype) sur les écrans d'authentification, la barre latérale et
   les documents. En attendant, le nom est composé en General Sans à côté de
   l'icône — ce que le brief interdit pour le logotype officiel. À remplacer
   dès que l'asset existe.

## Vérifications passées

- `npm run build` et `npm run typecheck` sans erreur, mode strict avec
  `noUncheckedIndexedAccess`.
- Parcours automatisé de toutes les routes atteignables : aucun lien mort.
- Contraste AA : aucun échec sur les 23 pages.
- Captures d'écran aux breakpoints du brief (1440, 768, 390) sur les 13 écrans
  principaux.
- Menu profil testé en navigateur : ouverture, bascule entre les deux fondateurs,
  fermeture au clic extérieur et à Échap.

## Un défaut de données à connaître

Un paiement du 15 juillet référence la facture `INV-2026-0018`, absente du
référentiel. C'est un défaut du jeu de données du prototype — et exactement ce
que produira un import Excel. L'application ne le masque pas : la référence est
marquée « introuvable » au lieu d'un lien mort, et l'écran Paiements porte un
bandeau d'avertissement. Le montant reste compté dans le total encaissé ; c'est
le rapprochement qui est signalé comme incertain.

## Prochaines étapes

Brancher Excel (le mapping de colonnes est le seul manquant), vérifier côté
Trello si la valeur des affaires existe en champ personnalisé, obtenir le
logotype complet, et décider où écrivent les formulaires (fichier local,
base, ou directement les sources).
